import { request } from './client';

export const createChat = (receiverId) =>
  request({
    method: 'post',
    url: '/chat',
    data: { receiverId },
  });

export const getChats = () =>
  request({
    method: 'get',
    url: '/chat',
  });

export const getChat = (chatId) =>
  request({
    method: 'get',
    url: `/chat/${chatId}`,
  });

export const deleteChat = (chatId) =>
  request({
    method: 'delete',
    url: `/chat/${chatId}`,
  });
