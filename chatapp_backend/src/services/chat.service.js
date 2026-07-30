import User from '../models/User.model.js';
import Chat from '../models/Chat.model.js';
import Message from '../models/Message.model.js';
import ApiError from '../utils/ApiError.js';

export const createChatService = async (userId, receiverId) => {
  if (userId === receiverId) {
    throw new ApiError(409, 'Sender and Receiver Should be different');
  }

  const receiver = await User.findById(receiverId);

  if (!receiver) {
    throw new ApiError(400, 'Receiver does not exists');
  }

  const existingChat = await Chat.findOne({
    participants: {
      $all: [userId, receiverId],
    },

    isGroup: false,
  })
    .where('participants')
    .size(2);

  if (existingChat) {
    existingChat.deletedFor.pull(userId);

    await existingChat.save();
    return existingChat;
  }
  const chat = await Chat.create({
    participants: [userId, receiverId],
    createdBy: userId,

    lastActivity: new Date(),

    isGroup: false,
  });

  return chat;
};

export const getAllChatService = async (userId) => {
  const chats = await Chat.find({
    participants: userId,

    deletedFor: {
      $ne: userId,
    },
  })
    .populate('participants', 'name username profilePicture')
    .populate('lastMessage', 'content sender createdAt')
    .populate('groupAdmin', 'name username profilePicture')
    .sort({
      lastActivity: -1,
    })
    .lean();

  const currentUserId = userId.toString();

  return chats
    .map((chat) => {
      if (chat.isGroup) {
        return {
          chatId: chat._id,
          groupName: chat.groupName,
          groupDescription: chat.groupDescription,
          groupAdmin: chat.groupAdmin,
          lastMessage: chat.lastMessage,
          lastActivity: chat.lastActivity,
          isGroup: true,
        };
      }
      const otherUser = chat.participants.find(
        (participant) => participant._id.toString() !== currentUserId
      );
      if (!otherUser) return null;

      return {
        chatId: chat._id,
        user: otherUser,
        lastMessage: chat.lastMessage,
        lastActivity: chat.lastActivity,
        isGroup: chat.isGroup,
      };
    })
    .filter(Boolean);
};

export const getChatService = async (userId, chatId) => {
  const chat = await Chat.findOne({
    _id: chatId,

    participants: userId,

    deletedFor: {
      $ne: userId,
    },
  })
    .populate('participants', 'name username profilePicture')

    .populate('lastMessage', 'content sender createdAt')

    .populate('groupAdmin', 'name username profilePicture');

  if (!chat) {
    throw new ApiError(404, 'Chat not found');
  }

  return chat;
};

export const deleteChatService = async (userId, chatId) => {
  const chat = await Chat.findOne({
    _id: chatId,

    participants: userId,
  });

  if (!chat) {
    throw new ApiError(404, 'Chat not found');
  }
  const currentUserId = userId.toString();
  const isAlreadyDeleted = chat.deletedFor.some(
    (id) => id.toString() === currentUserId
  );
  if (isAlreadyDeleted) {
    throw new ApiError(400, 'Already deleted.');
  }

  chat.deletedFor.push(userId);

  const deletedUsers = new Set(chat.deletedFor.map((id) => id.toString()));

  const everyoneDeleted = chat.participants.every((participant) =>
    deletedUsers.has(participant.toString())
  );

  if (everyoneDeleted) {
    await Chat.findByIdAndDelete(chat._id);
    await Message.deleteMany({
      chat: chat._id,
    });

    return { success: true };
  }

  await chat.save();
  return chat;
};
