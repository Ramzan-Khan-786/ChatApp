import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import ApiError from '../utils/ApiError.js';
import { getIO } from '../config/socket.js';
import { SOCKET_EVENTS } from '../constants/socketEvents.js';
import { SOCKET_ROOMS } from '../constants/socketRooms.js';
import {
  sendMessageService,
  fetchMessageService,
  editMessageService,
  deleteMessageService,
  markMessageDelivered,
  markMessageRead,
  reactToMessage,
  removeMessageReaction,
} from '../services/message.service.js';

const emitIfReady = (room, event, payload) => {
  try { getIO().to(room).emit(event, payload); } catch { /* REST tests may mount without sockets. */ }
};

export const sendMessageController = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { chatId, content, attachments, clientMessageId } = req.body;

  const message = await sendMessageService(
    userId,
    chatId,
    content,
    attachments,
    clientMessageId
  );
  emitIfReady(SOCKET_ROOMS.chat(chatId), SOCKET_EVENTS.MESSAGE.CREATED, message);

  return res
    .status(201)
    .json(new ApiResponse(201, 'Message sent successfully', message));
});

export const fetchMessageController = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { chatId } = req.params;

  const fetchedMessage = await fetchMessageService(userId, chatId, req.query);

  return res
    .status(200)
    .json(new ApiResponse(200, 'Message fetched successfully', fetchedMessage));
});

export const editMessageController = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { messageId } = req.params;
  const { content } = req.body;

  const editedMessage = await editMessageService(userId, messageId, content);
  emitIfReady(SOCKET_ROOMS.chat(editedMessage.chat), SOCKET_EVENTS.MESSAGE.UPDATED, editedMessage);

  return res
    .status(200)
    .json(new ApiResponse(200, 'Message edited successfully', editedMessage));
});

export const deleteMessageController = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { messageId } = req.params;

  const deletedMessage = await deleteMessageService(userId, messageId);
  emitIfReady(SOCKET_ROOMS.chat(deletedMessage.chat), SOCKET_EVENTS.MESSAGE.DELETED, { messageId: deletedMessage._id });

  return res
    .status(200)
    .json(new ApiResponse(200, 'Message Deleted Successfully'));
});

export const markDeliveredController = asyncHandler(async (req, res) => {
  const message = await markMessageDelivered(req.user._id, req.params.messageId);
  emitIfReady(SOCKET_ROOMS.user(message.sender), SOCKET_EVENTS.MESSAGE.DELIVERED_RECEIPT, { messageId: message._id, status: message.status, deliveredAt: message.deliveredAt });
  return res.status(200).json(new ApiResponse(200, 'Message marked delivered', message));
});

export const markReadController = asyncHandler(async (req, res) => {
  const message = await markMessageRead(req.user._id, req.params.messageId);
  emitIfReady(SOCKET_ROOMS.user(message.sender), SOCKET_EVENTS.MESSAGE.READ_RECEIPT, { messageId: message._id, status: message.status, readAt: message.readAt });
  return res.status(200).json(new ApiResponse(200, 'Message marked read', message));
});

export const reactController = asyncHandler(async (req, res) => {
  if (typeof req.body.emoji !== 'string' || req.body.emoji.trim().length === 0 || req.body.emoji.length > 16) throw new ApiError(400, 'A valid emoji is required');
  const message = await reactToMessage(req.user._id, req.params.messageId, req.body.emoji.trim());
  emitIfReady(SOCKET_ROOMS.chat(message.chat), SOCKET_EVENTS.MESSAGE.REACTION_ADDED, message);
  return res.status(200).json(new ApiResponse(200, 'Reaction added', message));
});

export const removeReactionController = asyncHandler(async (req, res) => {
  const message = await removeMessageReaction(req.user._id, req.params.messageId);
  emitIfReady(SOCKET_ROOMS.chat(message.chat), SOCKET_EVENTS.MESSAGE.REACTION_REMOVED, message);
  return res.status(200).json(new ApiResponse(200, 'Reaction removed', message));
});
