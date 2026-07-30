import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import User from '../models/User.model.js'

export const socketAuthMiddleware = async (socket, next) => {
  try {
    const token =
      socket.handshake.auth?.token ||
      socket.handshake.headers.authorization?.replace('Bearer ', '');
    if (!token) {
      return next(new Error('Unauthorized'));
    }

    const decoded = jwt.verify(token, env.JWT_SECRET);

    const user = await User.findById(decoded.userId).select(
      '_id name email username profilePicture'
    );

    if (!user) {
      return next(new Error('User not found'));
    }

    socket.user = user;

    next();
  } catch (err) {
    next(new Error(err.message));
  }
};
