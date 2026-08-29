import { io } from 'socket.io-client';
import { readStoredToken } from '../utils/storage';

const resolveSocketUrl = () => {
  const explicitUrl = import.meta.env.VITE_SOCKET_URL;

  if (explicitUrl) {
    return explicitUrl;
  }

  const apiBase = import.meta.env.VITE_API_BASE_URL;

  if (apiBase && /^https?:\/\//i.test(apiBase)) {
    try {
      return new URL(apiBase).origin;
    } catch {
      return window.location.origin;
    }
  }

  return window.location.origin;
};

export const createSocket = (token = readStoredToken()) =>
  io(resolveSocketUrl(), {
    path: '/socket.io',
    withCredentials: true,
    transports: ['websocket', 'polling'],
    auth: token ? { token } : undefined,
  });
