import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import User from '../models/User.model.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

const authMiddleware = asyncHandler(async (req, res, next) => {
  let token;

  const authHeader = req.header('Authorization');

  if (req.cookies?.token) {
    token = req.cookies.token;
  } else if (authHeader?.startsWith('Bearer ')) {
    token = authHeader.replace('Bearer ', '');
  }

  if (!token) {
    throw new ApiError(401, 'Unauthorized request');
  }

  let decodedToken;

  try {
    decodedToken = jwt.verify(token, env.JWT_SECRET);
  } catch (error) {
    throw new ApiError(401, 'Invalid or expired token');
  }

  const user = await User.findById(decodedToken.userId).select(
    '_id name email username profilePicture'
  );

  if (!user) {
    throw new ApiError(401, 'User not found');
  }

  req.user = user;

  next();
});

export default authMiddleware;
  