# Environment

Only `VITE_API_BASE_URL` and `VITE_SOCKET_URL` are used. Vite embeds `VITE_*` values into the browser bundle, so they may contain public URLs only; never put JWT secrets, MongoDB, Redis, SMTP, or Cloudinary secrets here.
