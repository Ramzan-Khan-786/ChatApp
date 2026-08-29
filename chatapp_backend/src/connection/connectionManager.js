import { registerSocketModules } from '../sockets/index.js';
import { SOCKET_ROOMS } from '../constants/socketRooms.js';
import User from '../models/User.model.js';
import Chat from '../models/Chat.model.js';
import { SOCKET_EVENTS } from '../constants/socketEvents.js';
import logger from '../utils/logger.js';

const activeSockets = new Map();
const logConnection = (socket) => {
  logger.info('socket_connected', { socketId: socket.id, userId: socket.user._id.toString() });
};
const joinUserRoom = (socket) => {
  const room = SOCKET_ROOMS.user(socket.user._id);

  socket.join(room);
};
const initializePresence = async (io, socket) => {
  const userId = socket.user._id.toString();
  const sockets = activeSockets.get(userId) || new Set();
  sockets.add(socket.id);
  activeSockets.set(userId, sockets);
  await User.updateOne({ _id: userId }, { $set: { status: 'online' } });
  const chats = await Chat.find({ participants: userId }).select('participants').lean();
  for (const chat of chats) {
    io.to(SOCKET_ROOMS.chat(chat._id)).emit(SOCKET_EVENTS.PRESENCE.ONLINE, { userId });
  }
};

const registerDisconnect = (io, socket) => {
  socket.on('disconnect', async () => {
    const userId = socket.user._id.toString();
    const sockets = activeSockets.get(userId);
    sockets?.delete(socket.id);
    if (sockets?.size) return;
    activeSockets.delete(userId);
    const lastSeen = new Date();
    await User.updateOne({ _id: userId }, { $set: { status: 'offline', lastSeen } });
    const chats = await Chat.find({ participants: userId }).select('_id').lean();
    for (const chat of chats) io.to(SOCKET_ROOMS.chat(chat._id)).emit(SOCKET_EVENTS.PRESENCE.OFFLINE, { userId, lastSeen });
    logger.info('socket_disconnected', { socketId: socket.id, userId });
  });
};

export const connectionManager = (io) => {
  io.on('connection', (socket) => {
    logConnection(socket);
    joinUserRoom(socket);
    void initializePresence(io, socket);
    registerSocketModules(socket);
    registerDisconnect(io, socket);
  });
};
