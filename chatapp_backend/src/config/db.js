import mongoose from 'mongoose';
import env from './env.js';

const connectDB = async () => {
  if (!env.MONGODB_URI) {
    throw new Error('MONGODB_URI is not configured');
  }

  const connection = await mongoose.connect(env.MONGODB_URI, {
    serverSelectionTimeoutMS: 10000,
    maxPoolSize: 10,
  });

  console.log(JSON.stringify({ level: 'info', component: 'mongodb', host: connection.connection.host }));
  return connection;
};

export default connectDB;
