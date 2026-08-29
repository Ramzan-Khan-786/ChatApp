# Backend architecture

Express mounts versioned routes, validators reject external input, controllers translate HTTP to service calls, and services own business rules and Mongoose access. Socket handlers follow the same service layer rather than duplicating persistence logic. `config` owns database, Redis, Cloudinary, mail, environment, and Socket.IO setup; `middlewares` owns authentication, request IDs, rate limits, and errors.

The server connects to MongoDB once, starts Redis opportunistically, mounts HTTP and Socket.IO on one HTTP server, and closes those resources on SIGTERM/SIGINT. Errors are normalized centrally and logs are JSON with secret/message fields redacted.

The current V1 intentionally has no repository layer, group-chat controller, or encryption library because those are not present in the existing stack. Add those boundaries only when the corresponding feature is implemented and tested.
