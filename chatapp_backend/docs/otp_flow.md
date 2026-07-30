# otp

User enters email/phone
        │
        ▼
Frontend (React)
        │
POST /auth/send-otp
        │
        ▼
Node.js API Server
        │
        ├── Check Rate Limits
        ├── Generate OTP
        ├── Hash OTP
        ├── Store Hash in Redis
        └── Push Message to Queue
                    │
                    ▼
          Background Worker
                    │
                    ├── Send SMS
                    └── Send Email
                    │
                    ▼
              User receives OTP

------------------------------------

User enters OTP
        │
        ▼
POST /auth/verify-otp
        │
        ▼
Node.js Server
        │
        ├── Get OTP Hash from Redis
        ├── Compare
        ├── Mark Verified
        └── Create JWT Session
