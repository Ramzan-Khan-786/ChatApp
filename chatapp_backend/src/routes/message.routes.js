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
  markDeliveredController,
  markReadController,
  reactController,
  removeReactionController,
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

router.post('/:messageId/delivered', authMiddleware, validateDeleteMessage, markDeliveredController);
router.post('/:messageId/read', authMiddleware, validateDeleteMessage, markReadController);
router.post('/:messageId/reactions', authMiddleware, validateDeleteMessage, reactController);
router.delete('/:messageId/reactions', authMiddleware, validateDeleteMessage, removeReactionController);

export default router;
