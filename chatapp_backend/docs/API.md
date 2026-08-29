# REST API

Base URL: `http://localhost:8000/api/v1`. JSON endpoints use `Content-Type: application/json`; authenticated requests use an HttpOnly `token` cookie or `Authorization: Bearer <access-token>`. Successful responses are `{ success: true, message, data }`; failures are `{ success: false, message, code, data: null }`.

## Auth

| Method | URL | Auth | Body | Success |
|---|---|---|---|---|
| POST | `/auth/register` | No | `name`, `email`, `username`, `password` | 201, user and token |
| POST | `/auth/login` | No | `email`, `password` | 200, user and token |
| POST | `/auth/logout` | Yes | none | 200 |
| POST | `/auth/generate-otp` | No | `email` | 200; Redis and SMTP required |
| POST | `/auth/verify-otp` | No | `email`, six-digit `otp` | 200 |

Registration validates email, 2-20 character username, 2-50 character name, and 6-60 character password. Login errors intentionally do not reveal which credential failed.

## Users

| Method | URL | Auth | Body/query | Success |
|---|---|---|---|---|
| GET | `/user/me` | Yes | none | 200 current safe profile |
| PATCH | `/user/profile` | Yes | optional `name`, `bio` | 200 updated profile |
| GET | `/user/check-username?username=name` | No | query `username` | 200 availability |
| GET | `/user/search?q=term` | Yes | query, 2-30 chars | 200 up to 20 users |
| GET | `/user/:username` | Yes | path username | 200 public profile |
| PATCH | `/user/change-password` | Yes | `oldPassword`, `newPassword` | 200 |
| PATCH | `/user/profile-picture` | Yes | multipart `profilePicture` | 200; JPEG/PNG/WEBP, max 5MB |
| DELETE | `/user/account` | Yes | `password` | 200 permanent account deletion |
| GET | `/user/blocked` | Yes | none | 200 blocked users |
| POST | `/user/block/:userId` | Yes | path ObjectId | 200 |
| DELETE | `/user/block/:userId` | Yes | path ObjectId | 200 |

## Chats

| Method | URL | Auth | Body/query | Success |
|---|---|---|---|---|
| POST | `/chat` | Yes | `receiverId` ObjectId | 200/201 direct chat |
| GET | `/chat` | Yes | none | 200 user chats, newest activity first |
| GET | `/chat/:chatId` | Yes | path ObjectId | 200 membership-filtered chat |
| DELETE | `/chat/:chatId` | Yes | path ObjectId | 200 soft delete for caller |

## Messages

| Method | URL | Auth | Body/query | Success |
|---|---|---|---|---|
| POST | `/message` | Yes | `chatId`, optional `content`, `attachments`, `clientMessageId` | 201 persisted message |
| GET | `/message/:chatId?limit=30&cursor=...` | Yes | limit 1-100 and cursor | 200 `{ messages, pagination }` |
| PATCH | `/message/:messageId` | Yes | `content` | 200 sender edit |
| DELETE | `/message/:messageId` | Yes | none | 200 sender soft deletion |
| POST | `/message/:messageId/delivered` | Yes | none | 200 recipient acknowledgement |
| POST | `/message/:messageId/read` | Yes | none | 200 recipient acknowledgement |
| POST | `/message/:messageId/reactions` | Yes | `emoji` max 16 chars | 200 upsert caller reaction |
| DELETE | `/message/:messageId/reactions` | Yes | none | 200 remove caller reaction |

Message history is cursor-based and returns oldest-to-newest within each page. All chat/message operations enforce membership and message ownership where applicable. Common statuses are 400 validation, 401 authentication, 403 authorization, 404 missing resource, 409 duplicate, 429 rate limit, and 500/503 dependency failure.

## Uploads

`POST /uploads` requires auth and multipart field `file`. It accepts JPEG, PNG, WEBP, and PDF files up to 10MB, checks a known file signature, uploads to Cloudinary, and returns attachment metadata for a message. Cloudinary configuration is required; executable files and unsupported signatures are rejected.

## Health

`GET /health` and `GET /live` require no auth and return a shallow JSON liveness response. They do not perform database or Redis queries.
