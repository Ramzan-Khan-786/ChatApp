import { createChat as createChatRequest, createGroup as createGroupRequest } from '../api/chatApi';
import { SOCKET_EVENTS } from '../constants/socketEvents';

export const startConversation = async ({ receiverId, socket, emitWithAck }) => {
  if (socket?.connected) {
    try {
      return await emitWithAck(SOCKET_EVENTS.CHAT.CREATE, {
        receiverId,
      });
    } catch {
      // Fall back to REST when socket ack is not available.
    }
  }

  return createChatRequest(receiverId);
};

export const startGroupConversation = async ({ name, memberIds, socket, emitWithAck }) => {
  const payload = {
    name: String(name || '').trim(),
    memberIds: Array.isArray(memberIds) ? memberIds.filter(Boolean) : [],
  };

  if (!payload.name || payload.memberIds.length === 0) {
    throw new Error('Group name and members are required');
  }

  if (socket?.connected) {
    try {
      return await emitWithAck(SOCKET_EVENTS.GROUP.CREATE, payload);
    } catch {
      // Fall back to REST when socket ack is not available.
    }
  }

  return createGroupRequest(payload);
};
