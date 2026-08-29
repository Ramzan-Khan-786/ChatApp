import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import {
  createChatService,
  getAllChatService,
  getChatService,
  deleteChatService,
} from '../services/chat.service.js';
import { getIO } from '../config/socket.js';
import { SOCKET_EVENTS } from '../constants/socketEvents.js';
import { SOCKET_ROOMS } from '../constants/socketRooms.js';

const emitIfReady = (room, event, payload) => {
  try { getIO().to(room).emit(event, payload); } catch { /* REST tests may mount without sockets. */ }
};

export const createChatController = asyncHandler(async (req, res) => {
  const chat = await createChatService(req.user._id, req.body.receiverId);
  emitIfReady(SOCKET_ROOMS.user(req.body.receiverId), SOCKET_EVENTS.CHAT.CREATED, chat);

  return res
    .status(200)
    .json(new ApiResponse(200, 'Chat retrieved successfully', chat));
});

export const getChatsController = asyncHandler(async (req, res) => {
  const chats = await getAllChatService(req.user._id);

  return res
    .status(200)
    .json(new ApiResponse(200, 'All chats are found', chats));
});

export const getChatController = asyncHandler(async (req, res) => {
  const chat = await getChatService(req.user._id, req.params.chatId);

  return res
    .status(200)
    .json(new ApiResponse(200, 'Chat found successfully', chat));
});

export const deleteChatController = asyncHandler(async (req, res) => {
  const deletedChat = await deleteChatService(req.user._id, req.params.chatId);
  emitIfReady(SOCKET_ROOMS.chat(req.params.chatId), SOCKET_EVENTS.CHAT.DELETED, { chatId: req.params.chatId });

  return res
    .status(200)
    .json(new ApiResponse(200, 'Chat deleted Successfully', deletedChat));
});
