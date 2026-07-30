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
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── user.routes.js
│   │   ├── chat.routes.js
│   │   ├── message.routes.js
│   │   └── group.routes.js
│   │
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── user.controller.js
│   │   ├── chat.controller.js
│   │   └── message.controller.js
│   │
│   ├── services/
│   │   ├── auth.service.js
│   │   ├── user.service.js
│   │   ├── otp.service.js
│   │   ├── message.service.js
│   │   └── socket.service.js
│   │
│   ├── models/
│   │   ├── User.model.js
│   │   ├── Chat.model.js
│   │   ├── Message.model.js
│   │   └── Group.model.js
│   │
│   ├── middlewares/
│   │   ├── auth.middleware.js
│   │   ├── error.middleware.js
│   │   ├── rateLimit.middleware.js
│   │   └── upload.middleware.js
│   │
│   ├── validators/
│   │   ├── auth.validator.js
│   │   ├── user.validator.js
│   │   └── message.validator.js
│   │
│   ├── sockets/
│   │   ├── chat.socket.js
│   │   ├── presence.socket.js
│   │   └── notification.socket.js
│   │
│   ├── jobs/
│   │   ├── email.job.js
│   │   ├── cleanup.job.js
│   │   └── notification.job.js
│   │
│   ├── utils/
│   │   ├── ApiError.js
│   │   ├── ApiResponse.js
│   │   ├── logger.js
│   │   ├── generateToken.js
│   │   └── asyncHandler.js
│   │
│   ├── constants/
│   │   ├── roles.js
│   │   ├── events.js
│   │   └── statusCodes.js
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
