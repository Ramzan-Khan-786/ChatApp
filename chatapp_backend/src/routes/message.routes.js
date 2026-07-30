import express from 'express';
import authMiddleware from '../middlewares/auth.middleware.js';
import {
  validateSendMessage,
  validateFetchMessage,
  validateEditMessage,
  validateDeleteMessage,
} from '../validators/message.validator.js';
import {
  sendMessageController,
  fetchMessageController,
  editMessageController,
  deleteMessageController,
} from '../controllers/message.controller.js';

const router = express.Router();

router.post('/', authMiddleware, validateSendMessage, sendMessageController); 

router.get(
  '/:chatId',
  authMiddleware,
  validateFetchMessage,
  fetchMessageController
);

router.patch(
  '/:messageId',
  authMiddleware,
  validateEditMessage,
  editMessageController
);

router.delete(
  '/:messageId',
  authMiddleware,
  validateDeleteMessage,
  deleteMessageController
);

export default router;
