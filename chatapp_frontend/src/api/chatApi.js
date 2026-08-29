import { request } from './client';

export const createChat = (receiverId) =>
  request({
    method: 'post',
    url: '/chat',
    data: { receiverId },
  });

export const createGroup = (payload = {}) =>
  request({
    method: 'post',
    url: '/chat/group',
    data: payload,
  });

export const getChats = () =>
  request({
    method: 'get',
    url: '/chat',
  });

export const getGroups = () =>
  request({
    method: 'get',
    url: '/chat/group',
  });

export const getChat = (chatId) =>
  request({
    method: 'get',
    url: `/chat/${chatId}`,
  });

export const getGroup = (groupId) =>
  request({
    method: 'get',
    url: `/chat/group/${groupId}`,
  });

export const deleteChat = (chatId) =>
  request({
    method: 'delete',
    url: `/chat/${chatId}`,
  });
