import env from './env.js';
import { Server } from 'socket.io';
import { socketAuthMiddleware } from '../middlewares/socketAuth.middleware.js';
import SocketError from '../utils/SocketError.js';
let io;

export const initializeSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: env.CLIENT_URL,
      credentials: true,
    },
  });

  io.use(socketAuthMiddleware);


  return io;
};

export const getIO = () => {
  if (!io) {
    throw new SocketError(400, 'Socket.IO not initialized');
  }

  return io;
};
