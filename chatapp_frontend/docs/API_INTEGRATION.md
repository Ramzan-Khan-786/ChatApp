# API integration

`src/api/client.js` uses `VITE_API_BASE_URL` (default `/api/v1`), sends credentials, and adds the stored Bearer token. `unwrapResponse` turns backend failure envelopes into user-facing errors. `src/api/authApi.js`, `userApi.js`, `chatApi.js`, and `messageApi.js` keep endpoint paths centralized. Multipart uploads remove the manually-set content type so the browser supplies its boundary.
