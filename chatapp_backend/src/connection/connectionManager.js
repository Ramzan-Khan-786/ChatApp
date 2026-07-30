import { registerSocketModules } from '../sockets/index.js';
import { SOCKET_ROOMS } from '../constants/socketRooms.js';
const logConnection = (socket) => {
  console.log(
    `[CONNECTED] ${socket.user.username} (${socket.user._id}) -> ${socket.id}`
  );
};
const joinUserRoom = (socket) => {
  const room = SOCKET_ROOMS.user(socket.user._id);

  socket.join(room);
};
const initializePresence = (socket) => {};

const registerDisconnect = (socket) => {
  socket.on('disconnect', () => {
    console.log(`${socket.user.username} disconnected`);
  });
};

export const connectionManager = (io) => {
  io.on('connection', (socket) => {
    logConnection(socket);
    joinUserRoom(socket);
    initializePresence(socket);
    registerSocketModules(socket);
    registerDisconnect(socket);
  });
};
