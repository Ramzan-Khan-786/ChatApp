# Security

Passwords are bcrypt-hashed; JWTs are signed with `JWT_SECRET`, and cookies are HttpOnly, SameSite Strict, and Secure in production. Auth middleware accepts cookie or Bearer tokens and reloads a safe user projection. Every private chat/message/room operation checks membership; only a message sender may edit/delete it. Blocks are enforced for chat creation and sending.

Input is bounded and validated with route validators/Zod, usernames/search regexes are escaped, uploads are memory-bounded to 5MB and limited to image MIME types, CORS uses `ALLOWED_ORIGINS`, and operation-specific in-memory rate limits protect auth/chat/message routes. Logs redact credentials, tokens, cookies, message content, and plaintext fields. The in-memory limiter is suitable for one process only; distributed production needs Redis-backed limiting.

V1 is **NOT PRODUCTION READY for E2EE**. TLS and JWT do not provide end-to-end encryption. See [E2EE.md](E2EE.md).
