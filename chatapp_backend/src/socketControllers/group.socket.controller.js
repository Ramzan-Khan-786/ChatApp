import {
  addGroupMembersService,
  createGroupService,
  deleteGroupService,
  leaveGroupService,
  removeGroupMemberService,
  setGroupAdminService,
  updateGroupService,
} from '../services/chat.service.js';
import { getIO } from '../config/socket.js';
import SocketResponse from '../utils/SocketResponse.js';
import { SOCKET_EVENTS } from '../constants/socketEvents.js';
import { SOCKET_ROOMS } from '../constants/socketRooms.js';

const notifyGroupMembers = (group, event, payload) => {
  const io = getIO();
  group.participants?.forEach((memberId) => {
    const id = memberId?.toString?.() ?? memberId;
    if (id) {
      io.to(SOCKET_ROOMS.user(id)).emit(event, payload);
    }
  });
};

export const createGroupController = async (socket, payload, ack) => {
  const group = await createGroupService(socket.user._id, payload);
  notifyGroupMembers(group, SOCKET_EVENTS.GROUP.CREATED, new SocketResponse(201, 'Group created', group));
  socket.emit(SOCKET_EVENTS.GROUP.CREATED, new SocketResponse(201, 'Group created', group));
  ack?.(new SocketResponse(201, 'Group created', group));
};

export const updateGroupController = async (socket, payload, ack) => {
  const group = await updateGroupService(socket.user._id, payload.groupId, payload);
  notifyGroupMembers(group, SOCKET_EVENTS.GROUP.UPDATED, new SocketResponse(200, 'Group updated', group));
  ack?.(new SocketResponse(200, 'Group updated', group));
};

export const deleteGroupController = async (socket, payload, ack) => {
  const result = await deleteGroupService(socket.user._id, payload.groupId);
  getIO().to(SOCKET_ROOMS.chat(payload.groupId)).emit(SOCKET_EVENTS.GROUP.DELETED, { groupId: payload.groupId });
  ack?.(new SocketResponse(200, 'Group deleted', result));
};

export const addGroupMembersController = async (socket, payload, ack) => {
  const group = await addGroupMembersService(socket.user._id, payload.groupId, payload.memberIds ?? []);
  notifyGroupMembers(group, SOCKET_EVENTS.GROUP.MEMBER_ADDED, new SocketResponse(200, 'Member added', group));
  ack?.(new SocketResponse(200, 'Member added', group));
};

export const removeGroupMemberController = async (socket, payload, ack) => {
  const group = await removeGroupMemberService(socket.user._id, payload.groupId, payload.memberId);
  notifyGroupMembers(group, SOCKET_EVENTS.GROUP.MEMBER_REMOVED, new SocketResponse(200, 'Member removed', group));
  ack?.(new SocketResponse(200, 'Member removed', group));
};

export const setGroupAdminController = async (socket, payload, ack) => {
  const group = await setGroupAdminService(socket.user._id, payload.groupId, payload.memberId, payload.promote !== false);
  notifyGroupMembers(group, SOCKET_EVENTS.GROUP.ADMIN_SET, new SocketResponse(200, 'Group admin updated', group));
  ack?.(new SocketResponse(200, 'Group admin updated', group));
};

export const leaveGroupController = async (socket, payload, ack) => {
  const result = await leaveGroupService(socket.user._id, payload.groupId);
  getIO().to(SOCKET_ROOMS.chat(payload.groupId)).emit(SOCKET_EVENTS.GROUP.LEFT, { groupId: payload.groupId, userId: socket.user._id });
  ack?.(new SocketResponse(200, 'Left group', result));
};
