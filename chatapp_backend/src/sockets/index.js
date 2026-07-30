import registerChatEvents from './chat.socket.js';
import registerMessageEvents from './message.socket.js';

export const registerSocketModules = (socket) => {
  registerChatEvents(socket);
  registerMessageEvents(socket);
  // registerUserSocket(socket);
  // registerPresenceSocket(socket);
};
