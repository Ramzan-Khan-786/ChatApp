import Chat from '../models/Chat.model.js';
import Message from '../models/Message.model.js';
import User from '../models/User.model.js';
import ApiError from '../utils/ApiError.js';

const getAuthorizedChat = async (userId, chatId) => {
  const chat = await Chat.findOne({ _id: chatId, participants: userId, deletedFor: { $ne: userId } });
  if (!chat) throw new ApiError(404, 'Chat not found');
  return chat;
};

const ensureNotBlocked = async (userId, participants) => {
  const users = await User.find({ _id: { $in: participants } }).select('blockedUsers').lean();
  const blocked = users.some((user) => user.blockedUsers?.some((id) =>
    id.toString() === userId.toString() || participants.some((participant) => participant.toString() === id.toString())
  ));
  if (blocked) throw new ApiError(403, 'Messaging is unavailable because of a block');
};

const getAuthorizedMessage = async (userId, messageId, field) => {
  const message = await Message.findById(messageId);
  if (!message) throw new ApiError(404, 'Message not found');
  if (message.sender.toString() !== userId.toString()) throw new ApiError(403, 'Unauthorized');
  if (message.isDeleted) throw new ApiError(400, `Cannot ${field} a deleted message`);
  return message;
};

const encodeCursor = (message) => Buffer.from(JSON.stringify({ createdAt: message.createdAt, id: message._id })).toString('base64url');
const decodeCursor = (cursor) => {
  if (!cursor) return null;
  try {
    const value = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8'));
    if (!value.createdAt || !value.id) throw new Error('invalid');
    return value;
  } catch {
    throw new ApiError(400, 'Invalid pagination cursor');
  }
};

export const sendMessageService = async (userId, chatId, content, attachments, clientMessageId) => {
  const chat = await getAuthorizedChat(userId, chatId);
  await ensureNotBlocked(userId, chat.participants);
  if (clientMessageId) {
    const existing = await Message.findOne({ chat: chatId, clientMessageId }).populate('sender', 'name username profilePicture');
    if (existing) return existing;
  }
  const message = await Message.create({
    sender: userId,
    chat: chatId,
    content: typeof content === 'string' ? content.trim() : undefined,
    attachments: Array.isArray(attachments) ? attachments : [],
    clientMessageId,
  });
  await message.populate('sender', 'name username profilePicture');
  chat.lastMessage = message._id;
  chat.lastActivity = message.createdAt;
  await chat.save();
  return message;
};

export const fetchMessageService = async (userId, chatId, { limit = 30, cursor } = {}) => {
  await getAuthorizedChat(userId, chatId);
  const parsedCursor = decodeCursor(cursor);
  const query = { chat: chatId, isDeleted: false };
  if (parsedCursor) {
    query.$or = [
      { createdAt: { $lt: new Date(parsedCursor.createdAt) } },
      { createdAt: new Date(parsedCursor.createdAt), _id: { $lt: parsedCursor.id } },
    ];
  }
  const messages = await Message.find(query)
    .populate('sender', 'name username profilePicture')
    .sort({ createdAt: -1, _id: -1 })
    .limit(Math.min(limit, 100))
    .lean();
  const ordered = messages.reverse();
  return {
    messages: ordered,
    pagination: {
      hasMore: messages.length === Math.min(limit, 100),
      nextCursor: messages.length === Math.min(limit, 100) ? encodeCursor(messages[messages.length - 1]) : null,
    },
  };
};

const getReceiptMessage = async (userId, messageId, requireRecipient = true) => {
  const message = await Message.findById(messageId);
  if (!message) throw new ApiError(404, 'Message not found');
  const chat = await getAuthorizedChat(userId, message.chat);
  if (requireRecipient && message.sender.toString() === userId.toString()) throw new ApiError(400, 'Sender cannot acknowledge their own message');
  return { message, chat };
};

export const markMessageDelivered = async (userId, messageId) => {
  const { message } = await getReceiptMessage(userId, messageId);
  if (message.status === 'read') return message;
  message.status = 'delivered';
  message.deliveredAt = message.deliveredAt || new Date();
  await message.save();
  return message;
};

export const markMessageRead = async (userId, messageId) => {
  const { message } = await getReceiptMessage(userId, messageId);
  message.status = 'read';
  message.deliveredAt = message.deliveredAt || new Date();
  message.readAt = new Date();
  await message.save();
  return message;
};

export const reactToMessage = async (userId, messageId, emoji) => {
  const { message } = await getReceiptMessage(userId, messageId, false);
  const current = message.reactions.find((reaction) => reaction.user.toString() === userId.toString());
  if (current) current.emoji = emoji;
  else message.reactions.push({ user: userId, emoji });
  await message.save();
  return message;
};

export const removeMessageReaction = async (userId, messageId) => {
  const { message } = await getReceiptMessage(userId, messageId, false);
  message.reactions = message.reactions.filter((reaction) => reaction.user.toString() !== userId.toString());
  await message.save();
  return message;
};

export const editMessageService = async (userId, messageId, content) => {
  const message = await getAuthorizedMessage(userId, messageId, 'edit');
  const nextContent = content.trim();
  if (message.content === nextContent) throw new ApiError(400, 'New content must be different.');
  message.content = nextContent;
  message.edited = true;
  message.editedAt = new Date();
  await message.save();
  return message;
};

export const deleteMessageService = async (userId, messageId) => {
  const message = await getAuthorizedMessage(userId, messageId, 'delete');
  message.isDeleted = true;
  message.content = '';
  message.attachments = [];
  await message.save();
  const chat = await Chat.findById(message.chat);
  if (chat?.lastMessage?.toString() === message._id.toString()) {
    const latestMessage = await Message.findOne({ chat: chat._id, isDeleted: false }).sort({ createdAt: -1 });
    chat.lastMessage = latestMessage?._id || null;
    await chat.save();
  }
  return message;
};
