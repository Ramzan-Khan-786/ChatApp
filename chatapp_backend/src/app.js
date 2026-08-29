import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import chatRoutes from './routes/chat.routes.js';
import groupRoutes from './routes/group.routes.js';
import messageRoutes from './routes/message.routes.js';
import uploadRoutes from './routes/upload.routes.js';
import env from './config/env.js';
import { requestContext } from './middlewares/request.middleware.js';
import { errorHandler, notFound } from './middlewares/error.middleware.js';
import { rateLimit } from './middlewares/rateLimit.middleware.js';
const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(requestContext);
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || env.ALLOWED_ORIGINS.length === 0 || env.ALLOWED_ORIGINS.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origin is not allowed'));
    },
    credentials: true,
  })
);

app.get('/health', (req, res) => res.json({ success: true, status: 'ok', data: { service: 'chatapp-backend' } }));
app.get('/live', (req, res) => res.json({ success: true, status: 'ok', data: null }));

app.use('/api/v1/auth', rateLimit({ windowMs: 60_000, max: 30 }), authRoutes);
app.use('/api/v1/user', rateLimit({ windowMs: 60_000, max: 180 }), userRoutes);
app.use('/api/v1/chat', rateLimit({ windowMs: 60_000, max: 120 }), chatRoutes);
app.use('/api/v1/group', rateLimit({ windowMs: 60_000, max: 120 }), groupRoutes);
app.use('/api/v1/message', rateLimit({ windowMs: 60_000, max: 180 }), messageRoutes);
app.use('/api/v1/uploads', rateLimit({ windowMs: 60_000, max: 30 }), uploadRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
