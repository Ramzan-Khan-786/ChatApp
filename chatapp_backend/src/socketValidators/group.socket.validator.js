import { z } from 'zod';
import mongoose from 'mongoose';

const id = z.string().refine((value) => mongoose.Types.ObjectId.isValid(value), 'Invalid ID');

export const createGroupSchema = z.object({
  name: z.string().trim().min(1).max(80),
  description: z.string().max(500).optional(),
  memberIds: z.array(id).min(1).optional(),
  community: id.optional(),
  type: z.enum(['group', 'community_channel']).optional(),
});

export const updateGroupSchema = z.object({
  groupId: id,
  name: z.string().trim().min(1).max(80).optional(),
  description: z.string().max(500).optional(),
});

export const deleteGroupSchema = z.object({
  groupId: id,
});

export const addGroupMembersSchema = z.object({
  groupId: id,
  memberIds: z.array(id).min(1),
});

export const removeGroupMemberSchema = z.object({
  groupId: id,
  memberId: id,
});

export const setGroupAdminSchema = z.object({
  groupId: id,
  memberId: id,
  promote: z.boolean().optional(),
});

export const leaveGroupSchema = z.object({
  groupId: id,
});
