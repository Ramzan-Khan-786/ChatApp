import mongoose from 'mongoose';
import logger from '../utils/logger.js';
import ApiError from '../utils/ApiError.js';

export const notFound = (req, res) => {
  res.status(404).json({ success: false, message: 'Route not found', code: 'ROUTE_NOT_FOUND', data: null });
};

export const errorHandler = (error, req, res, next) => {
  if (res.headersSent) return next(error);
  const statusCode = error instanceof ApiError
    ? error.statusCode
    : error instanceof mongoose.Error.ValidationError
      ? 400
      : error?.code === 11000 ? 409 : 500;
  const message = statusCode === 500 ? 'Internal server error' : error.message;
  const code = error.code || (statusCode === 500 ? 'INTERNAL_SERVER_ERROR' : 'REQUEST_ERROR');
  logger.error('http_error', { requestId: req.requestId, method: req.method, path: req.originalUrl, statusCode, error });
  res.status(statusCode).json({ success: false, message, code, data: null });
};
