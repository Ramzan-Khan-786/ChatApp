import connectDB from './config/db.js';
import http from 'http';
import app from './app.js';
import socketIO from './socketApp.js';
import env from './config/env.js';



const startServer = async () => {
  await connectDB();

  const server = http.createServer(app);

  const io = socketIO(server);

  server.listen(env.PORT, () => {
    console.log(`Server running on port ${env.PORT}`);
  });
};

startServer();
