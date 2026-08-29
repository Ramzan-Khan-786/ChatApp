# Scaling

One backend process can run the current V1 with MongoDB and optional Redis. Redis currently supports OTP state. Presence is process-local and rate limiting is in-memory, so multiple backend instances behind a load balancer are **not yet supported for consistent presence/limits**.

Before horizontal deployment, install and configure the Socket.IO Redis adapter, move presence counters and rate-limit buckets to Redis, use TLS for Redis/MongoDB, and verify load-balancer WebSocket upgrade behavior. Sticky sessions may be used as an operational fallback, but shared adapter state remains the scalable design.
