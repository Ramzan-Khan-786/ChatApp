import registerChatEvents from './chat.socket.js';
import registerGroupEvents from './group.socket.js';
import registerMessageEvents from './message.socket.js';
import { SOCKET_EVENTS } from '../constants/socketEvents.js';
import socketEventHandler from '../utils/socketEventHandler.js';

export const registerSocketModules = (socket) => {
  registerChatEvents(socket);
  registerGroupEvents(socket);
  registerMessageEvents(socket);
  socket.on(SOCKET_EVENTS.SYSTEM.PING, socketEventHandler(socket, async (currentSocket, payload, ack) => {
    ack?.({ success: true, statusCode: 200, message: 'pong', data: { at: new Date().toISOString() } });
  }));
};
