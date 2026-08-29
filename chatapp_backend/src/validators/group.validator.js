import ApiError from '../utils/ApiError.js';
import validateObjectId from '../utils/validateObjectId.js';

const normalizeMemberIds = (value) => {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter((id) => typeof id === 'string' && id.trim());
};

export const validateCreateGroup = (req, res, next) => {
  const payload = req.body ?? {};
  const name = typeof payload.name === 'string' ? payload.name.trim() : '';

  if (!name) {
    throw new ApiError(400, 'Group name is required');
  }

  const memberIds = normalizeMemberIds(payload.memberIds);
  if (memberIds.length > 0) {
    memberIds.forEach((memberId) => validateObjectId(memberId, 'Member Id'));
  }

  if (payload.community) {
    validateObjectId(payload.community, 'Community Id');
  }

  next();
};

export const validateUpdateGroup = (req, res, next) => {
  if (req.body?.name !== undefined && (!req.body.name || !String(req.body.name).trim())) {
    throw new ApiError(400, 'Group name cannot be empty');
  }

  if (req.body?.description !== undefined && typeof req.body.description !== 'string') {
    throw new ApiError(400, 'Group description must be a string');
  }

  next();
};

export const validateAddGroupMembers = (req, res, next) => {
  const memberIds = normalizeMemberIds(req.body?.memberIds ?? req.body?.users ?? req.body?.members);
  if (memberIds.length === 0) {
    throw new ApiError(400, 'Select at least one member');
  }

  memberIds.forEach((memberId) => validateObjectId(memberId, 'Member Id'));
  next();
};

export const validateGroupId = (req, res, next) => {
  validateObjectId(req.params.groupId, 'Group Id');
  next();
};

export const validateGroupMemberAction = (req, res, next) => {
  validateObjectId(req.params.groupId, 'Group Id');
  validateObjectId(req.params.memberId, 'Member Id');
  next();
};
