# backend

backend/
│
├── src/
│   │
│   ├── config/
│   │   ├── db.js
│   │   ├── redis.js
│   │   ├── socket.js
│   │   ├── cloudinary.js
│   │   ├── mail.js
│   │   └── env.js
│   │
│   ├── constants/
│   │   ├── roles.js
│   │   ├── events.js
│   │   └── statusCodes.js
│   │
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── user.controller.js
│   │   ├── chat.controller.js
│   │   └── message.controller.js
│   │
│   ├── jobs/
│   │   ├── email.job.js
│   │   ├── cleanup.job.js
│   │   └── notification.job.js
│   │
│   ├── middlewares/
│   │   ├── auth.middleware.js
│   │   ├── multer.middleware.js
│   │   ├── socketAuth.middleware.js
│   │   ├── error.middleware.js
│   │   ├── rateLimit.middleware.js
│   │   └── upload.middleware.js
│   │
│   ├── models/
│   │   ├── User.model.js
│   │   ├── Chat.model.js
│   │   ├── Message.model.js
│   │   └── Group.model.js
│   │
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── user.routes.js
│   │   ├── chat.routes.js
│   │   ├── message.routes.js
│   │   └── group.routes.js
│   │
│   │
│   ├── services/
│   │   ├── cloudinary/
│   │   │   ├── delete.service.js
│   │   │   └── upload.service.js
│   │   │
│   │   ├── auth.service.js
│   │   ├── user.service.js
│   │   ├── otp.service.js
│   │   ├── message.service.js
│   │   └── socket.service.js
│   │
│   ├── sockets/
│   │   ├── chat.socket.js
│   │   ├── presence.socket.js
│   │   └── notification.socket.js
│   │
│   ├── utils/
│   │   ├── ApiError.js
│   │   ├── ApiResponse.js
│   │   ├── logger.js
│   │   ├── generateToken.js
│   │   └── asyncHandler.js
│   │   └── socketAsyncHandler.js
│   │   └── SocketError.js
│   │   └── socketEventHandler.js
│   │   └── SocketResponse.js
│   │   └── validateObjectId.js
│   │
│   ├── validators/
│   │   ├── auth.validator.js
│   │   ├── user.validator.js
│   │   └── message.validator.js
│   │   └── chat.validator.js
│   │
│   │
│   ├── docs/
│   │   └── swagger.js
│   │
│   ├── tests/
│   │   ├── unit/
│   │   ├── integration/
│   │   └── e2e/
│   │
│   ├── app.js
│   └── server.js
│
├── uploads/
├── logs/
├── .env
├── .env.production
├── .gitignore
├── package.json
├── Dockerfile
├── docker-compose.yml
└── README.md
