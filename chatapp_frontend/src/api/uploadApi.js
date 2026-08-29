import { request } from './client';

export const uploadAttachment = (file) => {
  const formData = new FormData();
  formData.append('file', file);
  return request({ method: 'post', url: '/uploads', data: formData });
};
