import ApiError from '../utils/ApiError.js';

const socketEventHandler = (socket, handler) => {
  return async (...args) => {
    const ack = typeof args[args.length - 1] === 'function' ? args.pop() : null;

    try {
      await handler(socket, ...args, ack);
    } catch (error) {                           
      console.error(
        `[Socket Error] User: ${socket.user?._id} | Event: ${handler.name}`,
        error
      );

      if (ack) {
        ack({
          success: false,
          statusCode: error instanceof ApiError ? error.statusCode : 500,
          message:
            error instanceof ApiError ? error.message : 'Internal Server Error',
          data: null,
        });
      }

    }
  };
};

export default socketEventHandler;
