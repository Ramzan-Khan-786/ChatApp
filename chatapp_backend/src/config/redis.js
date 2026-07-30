import { createClient } from 'redis';
import env from './env.js';

const redisClient = createClient({
  url: env.REDIS_URI,
});

redisClient.on('error', (err) => {
  console.log('Redis error: ', err);
});

await redisClient.connect();

export default redisClient;
