import ApiError from '../utils/ApiError.js';
import validateObjectId from '../utils/validateObjectId.js';

export const validateSendMessage = (req, res, next) => {
  const { chatId, content, attachments, clientMessageId } = req.body;

  validateObjectId(chatId, 'Chat Id');

  const hasContent = typeof content === 'string' && content.trim().length > 0;

  const hasAttachments = Array.isArray(attachments) && attachments.length > 0;

  if (!hasAttachments && !hasContent) {
    throw new ApiError(400, 'Either content or attachments is required');
  }
  if (hasContent && content.trim().length > 4000) throw new ApiError(400, 'Message cannot exceed 4000 characters');
  if (attachments && (!Array.isArray(attachments) || attachments.length > 10 || attachments.some((attachment) => !attachment || typeof attachment.url !== 'string' || !/^https:\/\//i.test(attachment.url) || typeof attachment.publicId !== 'string'))) throw new ApiError(400, 'Invalid attachment metadata');
  if (clientMessageId !== undefined && (typeof clientMessageId !== 'string' || clientMessageId.length > 100)) throw new ApiError(400, 'Invalid client message ID');

  next();
};

export const validateFetchMessage = (req, res, next) => {
  const { chatId } = req.params;

  validateObjectId(chatId, 'Chat Id');

  const limit = Number(req.query.limit || 30);
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw new ApiError(400, 'limit must be between 1 and 100');
  if (req.query.cursor !== undefined && (typeof req.query.cursor !== 'string' || req.query.cursor.length > 500)) throw new ApiError(400, 'Invalid cursor');
  req.query.limit = limit;

  next();
};

export const validateEditMessage = (req, res, next) => {
  const { messageId } = req.params;
  const  content  = req.body.content;

  
  const hasContent = typeof content === 'string' && content.trim().length > 0;

  if (!hasContent) {
    throw new ApiError(400, 'content is required');
  }

  validateObjectId(messageId, 'Message Id');
  next();
};

export const validateDeleteMessage = (req, res, next) => {
  const { messageId } = req.params;

  validateObjectId(messageId, 'Message Id');

  next();
};
