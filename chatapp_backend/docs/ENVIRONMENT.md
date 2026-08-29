# Environment

`NODE_ENV` controls production validation and cookie security. `PORT` defaults to 8000. `MONGODB_URI` and `JWT_SECRET` are required in production. `JWT_EXPIRES_IN` defaults to `7d`. `CLIENT_URL` is the primary client URL; `ALLOWED_ORIGINS` is a comma-separated exact-origin allowlist. `REDIS_URI` is optional except for OTP. `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, and `SMTP_PASS` enable OTP mail. `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` enable profile image storage.

See `.env.example` for names and safe placeholders. Do not place secrets in frontend `VITE_*` variables.
