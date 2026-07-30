import ApiError from '../utils/ApiError.js';
import validateObjectId from '../utils/validateObjectId.js';

export const validateCreateChat = (req, res, next) => {
  validateObjectId(req.body.receiverId, 'Receiver Id');
  next();
};

export const validateChatId = (req, res, next) => {
  validateObjectId(req.params.chatId, 'Chat Id');
  next();
};
