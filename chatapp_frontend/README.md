# ChatApp Frontend V1

React 19/Vite client with React Router, Axios, Socket.IO client, and a responsive classic chat workspace. It provides login/register, persisted sessions, chat list/search, direct messaging, edit/delete, typing, online socket status, receipts, reactions, profile management, image upload, light/dark-ready styling, and mobile-friendly layout.

## Commands

Copy `.env.example` to `.env`, then run `npm install`, `npm run dev`, `npm run lint`, or `npm run build`. The API base defaults to `/api/v1`; `VITE_SOCKET_URL` defaults to the current origin.

## Boundary

The client keeps the JWT in local storage for the current architecture and also sends credentials for the backend cookie. V1 does not implement E2EE; content is sent to the backend as ordinary message data. See [E2EE](docs/E2EE.md) before adding client cryptography.

## Docs

See [architecture](docs/ARCHITECTURE.md), [API integration](docs/API_INTEGRATION.md), [socket integration](docs/SOCKET_INTEGRATION.md), [UI](docs/UI_ARCHITECTURE.md), [state](docs/STATE_MANAGEMENT.md), [deployment](docs/DEPLOYMENT.md), [security](docs/SECURITY.md), and [testing](docs/TESTING.md).
