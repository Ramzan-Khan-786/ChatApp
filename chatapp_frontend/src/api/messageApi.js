import { request } from './client';

export const sendMessage = (data) =>
  request({
    method: 'post',
    url: '/message',
    data,
  });

export const fetchMessages = (chatId, params = {}) =>
  request({
    method: 'get',
    url: `/message/${chatId}`,
    params,
  });

export const editMessage = (messageId, data) =>
  request({
    method: 'patch',
    url: `/message/${messageId}`,
    data,
  });

export const deleteMessage = (messageId) =>
  request({
    method: 'delete',
    url: `/message/${messageId}`,
  });

export const markMessageDelivered = (messageId) => request({ method: 'post', url: `/message/${messageId}/delivered` });
export const markMessageRead = (messageId) => request({ method: 'post', url: `/message/${messageId}/read` });
export const reactToMessage = (messageId, emoji) => request({ method: 'post', url: `/message/${messageId}/reactions`, data: { emoji } });
export const removeMessageReaction = (messageId) => request({ method: 'delete', url: `/message/${messageId}/reactions` });
