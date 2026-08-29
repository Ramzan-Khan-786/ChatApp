import express from 'express';
import authMiddleware from '../middlewares/auth.middleware.js';
import {
  validateCreateChat,
  validateChatId,
} from '../validators/chat.validator.js';
import {
  validateAddGroupMembers,
  validateCreateGroup,
  validateGroupId,
  validateGroupMemberAction,
  validateUpdateGroup,
} from '../validators/group.validator.js';
import {
  createChatController,
  getChatsController,
  getChatController,
  deleteChatController,
} from '../controllers/chat.controller.js';
import {
  createGroupController,
  getGroupsController,
  getGroupController,
  updateGroupController,
  deleteGroupController,
  addGroupMembersController,
  removeGroupMemberController,
  setGroupAdminController,
  leaveGroupController,
} from '../controllers/group.controller.js';

const router = express.Router();

router.post('/', authMiddleware, validateCreateChat, createChatController);
router.post('/group', authMiddleware, validateCreateGroup, createGroupController);

router.get('/', authMiddleware, getChatsController);
router.get('/group', authMiddleware, getGroupsController);

router.get('/group/:groupId', authMiddleware, validateGroupId, getGroupController);
router.get('/:chatId', authMiddleware, validateChatId, getChatController);

router.patch('/group/:groupId', authMiddleware, validateGroupId, validateUpdateGroup, updateGroupController);
router.patch('/group/:groupId/admins/:memberId', authMiddleware, validateGroupMemberAction, setGroupAdminController);

router.delete('/group/:groupId', authMiddleware, validateGroupId, deleteGroupController);
router.delete('/group/:groupId/members/:memberId', authMiddleware, validateGroupMemberAction, removeGroupMemberController);
router.delete('/:chatId', authMiddleware, validateChatId, deleteChatController);

router.post('/group/:groupId/members', authMiddleware, validateGroupId, validateAddGroupMembers, addGroupMembersController);
router.post('/group/:groupId/leave', authMiddleware, validateGroupId, leaveGroupController);

export default router;
