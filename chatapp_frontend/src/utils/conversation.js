import { createChat as createChatRequest } from '../api/chatApi';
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
