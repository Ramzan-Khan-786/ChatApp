import express from 'express';
import authMiddleware from '../middlewares/auth.middleware.js';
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
import {
  validateCreateGroup,
  validateGroupId,
  validateGroupMemberAction,
  validateUpdateGroup,
  validateAddGroupMembers,
} from '../validators/group.validator.js';

const router = express.Router();

router.post('/', authMiddleware, validateCreateGroup, createGroupController);
router.get('/', authMiddleware, getGroupsController);
router.get('/:groupId', authMiddleware, validateGroupId, getGroupController);
router.patch('/:groupId', authMiddleware, validateGroupId, validateUpdateGroup, updateGroupController);
router.delete('/:groupId', authMiddleware, validateGroupId, deleteGroupController);
router.post('/:groupId/members', authMiddleware, validateGroupId, validateAddGroupMembers, addGroupMembersController);
router.delete('/:groupId/members/:memberId', authMiddleware, validateGroupMemberAction, removeGroupMemberController);
router.patch('/:groupId/admins/:memberId', authMiddleware, validateGroupMemberAction, setGroupAdminController);
router.post('/:groupId/leave', authMiddleware, validateGroupId, leaveGroupController);

export default router;
