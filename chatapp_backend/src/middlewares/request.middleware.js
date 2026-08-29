import crypto from 'crypto';
import logger from '../utils/logger.js';

export const requestContext = (req, res, next) => {
  const requestId = req.get('x-request-id') || crypto.randomUUID();
  req.requestId = requestId;
  res.setHeader('x-request-id', requestId);
  const startedAt = Date.now();
  res.on('finish', () => logger.info('http_request', {
    requestId,
    method: req.method,
    path: req.originalUrl,
    statusCode: res.statusCode,
    duration: Date.now() - startedAt,
  }));
  next();
};
