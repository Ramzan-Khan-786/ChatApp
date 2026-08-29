import { request } from './client';

export const login = (data) =>
  request({
    method: 'post',
    url: '/auth/login',
    data,
  });

export const register = (data) =>
  request({
    method: 'post',
    url: '/auth/register',
    data,
  });

export const generateOtp = (data) =>
  request({
    method: 'post',
    url: '/auth/generate-otp',
    data,
  });

export const verifyOtp = (data) =>
  request({
    method: 'post',
    url: '/auth/verify-otp',
    data,
  });

export const logout = () =>
  request({
    method: 'post',
    url: '/auth/logout',
  });
