# ChatApp V1

ChatApp is a React/Vite client and Node/Express/MongoDB/Socket.IO service for authenticated private messaging. V1 includes account flows, user search and profiles, direct chats, cursor-paginated messages, edit/delete, typing, presence, delivery/read receipts, reactions, profile images, blocking, rate limits, structured errors, graceful shutdown, and group chat management via both REST and Socket.IO.

## Development

1. Copy each `.env.example` to `.env` and provide a MongoDB URI and JWT secret.
2. Start the backend with `npm install && npm run dev` in `chatapp_backend`.
3. Start the client with `npm install && npm run dev` in `chatapp_frontend`.
4. Health: `GET http://localhost:8000/health`.

The backend is mounted under `/api/v1`; Socket.IO uses the default `/socket.io` path. Redis is optional for local development and currently supports OTP state when configured. A Redis adapter is not installed in this V1, so multi-instance socket scaling requires that adapter and shared presence/rate-limit storage to be added before horizontal production deployment.

## Security boundary

JWT authentication, authorization checks, validation, strict CORS, bounded uploads, redacted structured logs, and soft message deletion are implemented. V1 is **NOT PRODUCTION READY for end-to-end encryption**: messages are currently plaintext at the application/database layer. See the E2EE documents for the audited-protocol integration boundary and limitations.

## Documentation

- [Backend README](chatapp_backend/README.md) · [API](chatapp_backend/docs/API.md) · [Architecture](chatapp_backend/docs/ARCHITECTURE.md) · [Socket architecture](chatapp_backend/docs/SOCKET_ARCHITECTURE.md)
- [Backend security](chatapp_backend/docs/SECURITY.md) · [Database](chatapp_backend/docs/DATABASE.md) · [Deployment](chatapp_backend/docs/DEPLOYMENT.md) · [E2EE](chatapp_backend/docs/E2EE.md)
- [Frontend README](chatapp_frontend/README.md) · [Frontend architecture](chatapp_frontend/docs/ARCHITECTURE.md) · [Socket integration](chatapp_frontend/docs/SOCKET_INTEGRATION.md) · [Frontend deployment](chatapp_frontend/docs/DEPLOYMENT.md)
