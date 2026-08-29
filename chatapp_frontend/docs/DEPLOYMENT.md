# Frontend deployment

Use Node.js 20+, set `VITE_API_BASE_URL` to the public `/api/v1` backend URL and `VITE_SOCKET_URL` to its origin, then run `npm ci && npm run build`. Serve `dist` from a CDN or static host with SPA fallback to `index.html`, HTTPS, and cache-busting asset headers. The backend must allow the exact frontend origin and WebSocket upgrades.
