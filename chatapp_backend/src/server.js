import connectDB from './config/db.js';
import http from 'http';
import app from './app.js';
import socketIO from './socketApp.js';
import env from './config/env.js';
import mongoose from 'mongoose';
import { connectRedis, closeRedis } from './config/redis.js';
import logger from './utils/logger.js';


export const startServer = async () => {
  await connectDB();
  await connectRedis();

  const server = http.createServer(app);

  const io = socketIO(server);

  server.listen(env.PORT, () => {
    logger.info('server_started', { port: env.PORT, environment: env.NODE_ENV });
  });

  const shutdown = async (signal) => {
    logger.info('server_shutdown', { signal });
    io.close();
    await new Promise((resolve) => server.close(resolve));
    await mongoose.disconnect();
    await closeRedis();
    process.exit(0);
  };

  process.once('SIGTERM', () => void shutdown('SIGTERM'));
  process.once('SIGINT', () => void shutdown('SIGINT'));
  return server;
};

if (process.argv[1] && process.argv[1].endsWith('server.js')) {
  startServer().catch((error) => {
    logger.error('server_start_failed', { error });
    process.exitCode = 1;
  });
}
