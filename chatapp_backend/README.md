# ChatApp Backend V1

Node.js ES modules service using Express 5, MongoDB/Mongoose, Socket.IO, JWT, Redis, Cloudinary, Multer, Nodemailer, and Zod. Routes, controllers, services, models, validation, socket controllers, and configuration are separated so REST and sockets reuse the same service layer. Profile and chat attachment uploads are signature-checked before Cloudinary storage.

## Commands

`npm run dev` starts `src/server.js`; `npm start` starts production mode; `npm run check` parses the entrypoint. Configure `.env` from `.env.example`. MongoDB and `JWT_SECRET` are required in production. Redis is optional, but OTP delivery needs it and SMTP.

## Runtime contract

HTTP APIs use `/api/v1`. `GET /health` is a shallow liveness check and `GET /live` is an alias. Authentication accepts an HttpOnly cookie or Bearer token. Direct chat access is membership-checked. Messages use cursor pagination, `clientMessageId` deduplication, soft deletion, and explicit sent/delivered/read semantics.

## Docs

See [API](docs/API.md), [architecture](docs/ARCHITECTURE.md), [socket design](docs/SOCKET_ARCHITECTURE.md), [database](docs/DATABASE.md), [security](docs/SECURITY.md), [deployment](docs/DEPLOYMENT.md), [environment](docs/ENVIRONMENT.md), [testing](docs/TESTING.md), and [E2EE limitations](docs/E2EE.md).
