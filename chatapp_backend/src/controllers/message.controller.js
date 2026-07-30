import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import {
  sendMessageService,
  fetchMessageService,
  editMessageService,
  deleteMessageService,
} from '../services/message.service.js';

export const sendMessageController = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { chatId, content, attachments } = req.body;

  const message = await sendMessageService(
    userId,
    chatId,
    content,
    attachments
  );

  return res
    .status(201)
    .json(new ApiResponse(201, 'Message sent successfully', message));
});

export const fetchMessageController = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { chatId } = req.params;

  const fetchedMessage = await fetchMessageService(userId, chatId);

  return res
    .status(200)
    .json(new ApiResponse(200, 'Message fetched successfully', fetchedMessage));
});

export const editMessageController = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { messageId } = req.params;
  const { content } = req.body;

  const editedMessage = await editMessageService(userId, messageId, content);

  return res
    .status(200)
    .json(new ApiResponse(200, 'Message edited successfully', editedMessage));
});

export const deleteMessageController = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { messageId } = req.params;

  await deleteMessageService(userId, messageId);

  return res
    .status(200)
    .json(new ApiResponse(200, 'Message Deleted Successfully'));
});
