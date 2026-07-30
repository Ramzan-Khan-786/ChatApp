import ApiError from '../utils/ApiError.js';
import validateObjectId from '../utils/validateObjectId.js';

export const validateSendMessage = (payload) => {
  if (!payload) {
    throw new ApiError(400, 'Payload is required.');
  }

  const { chatId, content, attachments } = payload;

  if (!chatId) {
    throw new ApiError(400, 'Chat Id is required.');
  }

  validateObjectId(chatId, 'Chat Id');

  const hasContent = typeof content === 'string' && content.trim().length > 0;

  const hasAttachments = Array.isArray(attachments) && attachments.length > 0;

  if (!hasContent && !hasAttachments) {
    throw new ApiError(400, 'Either content or attachments is required.');
  }
};

export const validateFetchMessages = (payload) => {
  if (!payload) {
    throw new ApiError(400, 'Payload is required.');
  }

  const { chatId } = payload;

  if (!chatId) {
    throw new ApiError(400, 'Chat Id is required.');
  }

  validateObjectId(chatId, 'Chat Id');
};

export const validateEditMessage = (payload) => {
  if (!payload) {
    throw new ApiError(400, 'Payload is required.');
  }

  const { messageId, content } = payload;

  if (!messageId) {
    throw new ApiError(400, 'Message Id is required.');
  }

  validateObjectId(messageId, 'Message Id');

  if (typeof content !== 'string' || content.trim().length === 0) {
    throw new ApiError(400, 'Content is required.');
  }
};

export const validateDeleteMessage = (payload) => {
  if (!payload) {
    throw new ApiError(400, 'Payload is required.');
  }

  const { messageId } = payload;

  if (!messageId) {
    throw new ApiError(400, 'Message Id is required.');
  }

  validateObjectId(messageId, 'Message Id');
};

export const validateTypingEvent = (payload) => {
  if (!payload) {
    throw new ApiError(400, 'Payload is required.');
  }

  const { chatId } = payload;

  if (!chatId) {
    throw new ApiError(400, 'Chat Id is required.');
  }

  validateObjectId(chatId, 'Chat Id');
};

export const validateReadReceipt = (payload) => {
  if (!payload) {
    throw new ApiError(400, 'Payload is required.');
  }

  const { messageId } = payload;

  if (!messageId) {
    throw new ApiError(400, 'Message Id is required.');
  }

  validateObjectId(messageId, 'Message Id');
};

export const validateDeliveredReceipt = (payload) => {
  if (!payload) {
    throw new ApiError(400, 'Payload is required.');
  }

  const { messageId } = payload;

  if (!messageId) {
    throw new ApiError(400, 'Message Id is required.');
  }

  validateObjectId(messageId, 'Message Id');
};
