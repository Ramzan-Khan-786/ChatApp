# Backend deployment

Use Node.js 20+, a reachable MongoDB, and optionally Redis, SMTP, and Cloudinary. Copy `.env.example` to a secret-managed environment. Set `NODE_ENV=production`, a long random `JWT_SECRET`, `MONGODB_URI`, `CLIENT_URL`, and exact `ALLOWED_ORIGINS`; never commit `.env`.

Run `npm ci` then `npm start`. Put the service behind HTTPS/reverse proxy with WebSocket upgrade support. Probe `/health` or `/live`; these are liveness-only, so add dependency-aware readiness monitoring externally. Capture JSON logs without request bodies. Configure MongoDB backups/index creation and Cloudinary/SMTP credentials separately.

The current process-local Redis/rate-limit/presence design must be upgraded before multiple instances. For rollback, deploy the previous immutable artifact and preserve backward-compatible schema fields; do not drop indexes or collections as part of a routine rollback.
