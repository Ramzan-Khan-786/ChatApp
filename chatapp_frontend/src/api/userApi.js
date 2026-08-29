import { request } from './client';

export const getMe = () =>
  request({
    method: 'get',
    url: '/user/me',
  });

export const updateProfile = (data) =>
  request({
    method: 'patch',
    url: '/user/profile',
    data,
  });

export const checkUsernameAvailability = (username) =>
  request({
    method: 'get',
    url: '/user/check-username',
    params: { username },
    data: { username },
  });

export const searchUsers = (query) =>
  request({
    method: 'get',
    url: '/user/search',
    params: { q: query },
  });

export const changePassword = (data) =>
  request({
    method: 'patch',
    url: '/user/change-password',
    data,
  });

export const updateProfilePicture = (formData) =>
  request({
    method: 'patch',
    url: '/user/profile-picture',
    data: formData,
  });

export const getUserProfile = (username) =>
  request({
    method: 'get',
    url: `/user/${username}`,
  });

export const deleteAccount = (data) =>
  request({
    method: 'delete',
    url: '/user/account',
    data,
  });
