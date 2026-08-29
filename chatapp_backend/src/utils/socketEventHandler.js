import ApiError from '../utils/ApiError.js';
import logger from './logger.js';

const socketEventHandler = (socket, handler) => {
  return async (...args) => {
    const ack = typeof args[args.length - 1] === 'function' ? args.pop() : null;

    const now = Date.now();
    if (!socket._eventBucket || socket._eventBucket.expiresAt <= now) {
      socket._eventBucket = { count: 0, expiresAt: now + 60_000 };
    }
    socket._eventBucket.count += 1;
    if (socket._eventBucket.count > 240) {
      ack?.({ success: false, statusCode: 429, message: 'Too many socket events', code: 'RATE_LIMITED', data: null });
      return;
    }

    try {
      await handler(socket, ...args, ack);
    } catch (error) {                           
      logger.error('socket_error', { socketId: socket.id, userId: socket.user?._id?.toString(), event: handler.name, error });

      if (ack) {
        ack({
          success: false,
          statusCode: error instanceof ApiError || error?.name === 'ZodError' ? 400 : 500,
          message: error instanceof ApiError || error?.name === 'ZodError' ? error.message : 'Internal Server Error',
          data: null,
        });
      }

    }
  };
};

export default socketEventHandler;
