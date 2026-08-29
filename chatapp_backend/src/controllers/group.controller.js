import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import {
  createGroupService,
  getGroupsService,
  getGroupService,
  updateGroupService,
  deleteGroupService,
  addGroupMembersService,
  removeGroupMemberService,
  setGroupAdminService,
  leaveGroupService,
} from '../services/chat.service.js';

export const createGroupController = asyncHandler(async (req, res) => {
  const group = await createGroupService(req.user._id, req.body);
  return res.status(201).json(new ApiResponse(201, 'Group created successfully', group));
});

export const getGroupsController = asyncHandler(async (req, res) => {
  const groups = await getGroupsService(req.user._id);
  return res.status(200).json(new ApiResponse(200, 'Groups found', groups));
});

export const getGroupController = asyncHandler(async (req, res) => {
  const group = await getGroupService(req.user._id, req.params.groupId);
  return res.status(200).json(new ApiResponse(200, 'Group found successfully', group));
});

export const updateGroupController = asyncHandler(async (req, res) => {
  const group = await updateGroupService(req.user._id, req.params.groupId, req.body);
  return res.status(200).json(new ApiResponse(200, 'Group updated successfully', group));
});

export const deleteGroupController = asyncHandler(async (req, res) => {
  const result = await deleteGroupService(req.user._id, req.params.groupId);
  return res.status(200).json(new ApiResponse(200, 'Group deleted successfully', result));
});

export const addGroupMembersController = asyncHandler(async (req, res) => {
  const group = await addGroupMembersService(req.user._id, req.params.groupId, req.body.memberIds ?? req.body.users ?? req.body.members ?? []);
  return res.status(200).json(new ApiResponse(200, 'Members added to group', group));
});

export const removeGroupMemberController = asyncHandler(async (req, res) => {
  const group = await removeGroupMemberService(req.user._id, req.params.groupId, req.params.memberId);
  return res.status(200).json(new ApiResponse(200, 'Member removed from group', group));
});

export const setGroupAdminController = asyncHandler(async (req, res) => {
  const group = await setGroupAdminService(req.user._id, req.params.groupId, req.params.memberId, true);
  return res.status(200).json(new ApiResponse(200, 'Group admin updated', group));
});

export const leaveGroupController = asyncHandler(async (req, res) => {
  const result = await leaveGroupService(req.user._id, req.params.groupId);
  return res.status(200).json(new ApiResponse(200, 'Left group successfully', result));
});
