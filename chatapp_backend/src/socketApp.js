import { initializeSocket } from './config/socket.js';
import { connectionManager } from './connection/connectionManager.js';

const socketIO = (server) => {
  const io = initializeSocket(server);

  connectionManager(io);

  return io;
};

export default socketIO;
