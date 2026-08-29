import axios from 'axios';
import { readStoredToken } from '../utils/storage';
import { ApiError, unwrapResponse } from '../utils/http';

const baseURL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

export const apiClient = axios.create({
  baseURL,
  withCredentials: true,
});

apiClient.interceptors.request.use((config) => {
  const token = readStoredToken();

  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }

  if (config.data instanceof FormData && config.headers) {
    delete config.headers['Content-Type'];
    delete config.headers['content-type'];
  }

  return config;
});

export const request = async (config) => {
  const response = await apiClient.request({
    validateStatus: () => true,
    ...config,
  });

  return unwrapResponse(response);
};

export { ApiError };
