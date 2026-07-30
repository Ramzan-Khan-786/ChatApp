import Chat from '../models/Chat.model.js';
import Message from '../models/Message.model.js';
import ApiError from '../utils/ApiError.js';

const getAuthorizedChat = async (userId, chatId) => {
  const chat = await Chat.findOne({
    _id: chatId,
    participants: userId,
  });
  if (!chat) {
    throw new ApiError(404, 'Chat not found');
  }
  return chat;
};

const getAuthorizedMessage = async (userId, messageId, field) => {
  const message = await Message.findById(messageId);

  if (!message) {
    throw new ApiError(404, 'Message not found');
  }

  if (message.sender.toString() !== userId.toString()) {
    throw new ApiError(403, 'Unauthorized');
  }

  if (message.isDeleted) {
    throw new ApiError(400, `Cannot ${field} a deleted message`);
  }

  return message;
};

export const sendMessageService = async (
  userId,
  chatId,
  content,
  attachments
) => {
  const chat = await getAuthorizedChat(userId, chatId);

  const message = await Message.create({
    sender: userId,
    chat: chatId,
    content,
    attachments,
  });
  await message.populate('sender', 'name username profilePicture');

  chat.lastMessage = message._id;

  chat.lastActivity = message.createdAt;

  await chat.save();

  return message;
};

export const fetchMessageService = async (userId, chatId) => {
  await getAuthorizedChat(userId, chatId);

  const fetchedMessage = await Message.find({
    chat: chatId,
    isDeleted: false,
  })
    .populate('sender', 'name username profilePicture')
    .sort({ createdAt: 1 });

  return fetchedMessage;
};

export const editMessageService = async (userId, messageId, content) => {
  const message = await getAuthorizedMessage(userId, messageId, 'edit');

  if (message.content === content) {
    throw new ApiError(400, 'New content must be different.');
  }

  message.content = content;
  message.edited = true;
  message.editedAt = new Date();

  await message.save();

  return message;
};

export const deleteMessageService = async (userId, messageId) => {
  const message = await getAuthorizedMessage(userId, messageId, 'delete');

  message.isDeleted = true;
  await message.save();
  const chat = await Chat.findById(message.chat);

  if (chat.lastMessage?.toString() === message._id.toString()) {
    const latestMessage = await Message.findOne({
      chat: chat._id,
      isDeleted: false,
    }).sort({ createdAt: -1 });

    chat.lastMessage = latestMessage?._id || null;

    await chat.save();
  }

  return message;
};
