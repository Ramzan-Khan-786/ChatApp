import express from 'express';
import authMiddleware from '../middlewares/auth.middleware.js';
import {
  validateCreateChat,
  validateChatId,
} from '../validators/chat.validator.js';
import {
  createChatController,
  getChatsController,
  getChatController,
  deleteChatController,
} from '../controllers/chat.controller.js';

const router = express.Router();

router.post('/', authMiddleware, validateCreateChat, createChatController);

router.get('/', authMiddleware, getChatsController);

router.get('/:chatId', authMiddleware, validateChatId, getChatController);

router.delete('/:chatId', authMiddleware, validateChatId, deleteChatController);

export default router;
