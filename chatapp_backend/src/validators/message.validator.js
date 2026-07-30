import ApiError from '../utils/ApiError.js';
import validateObjectId from '../utils/validateObjectId.js';

export const validateSendMessage = (req, res, next) => {
  const { chatId, content, attachments } = req.body;

  validateObjectId(chatId, 'Chat Id');

  const hasContent = typeof content === 'string' && content.trim().length > 0;

  const hasAttachments = Array.isArray(attachments) && attachments.length > 0;

  if (!hasAttachments && !hasContent) {
    throw new ApiError(400, 'Either content or attachments is required');
  }

  next();
};

export const validateFetchMessage = (req, res, next) => {
  const { chatId } = req.params;

  validateObjectId(chatId, 'Chat Id');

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
