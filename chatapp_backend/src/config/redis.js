import { createClient } from 'redis';
import env from './env.js';

const redisClient = createClient({
  url: env.REDIS_URI,
});

redisClient.on('error', (err) => {
  console.error(JSON.stringify({ level: 'error', component: 'redis', error: err.message }));
});

export const connectRedis = async () => {
  if (!env.REDIS_URI || redisClient.isReady) {
    return redisClient.isReady;
  }

  try {
    await redisClient.connect();
    return true;
  } catch (error) {
    console.error(JSON.stringify({ level: 'warn', component: 'redis', message: 'Redis unavailable; continuing without Redis', error: error.message }));
    return false;
  }
};

export const closeRedis = async () => {
  if (redisClient.isOpen) {
    await redisClient.quit();
  }
};

export default redisClient;
