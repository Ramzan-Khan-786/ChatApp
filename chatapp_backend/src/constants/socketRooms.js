export const SOCKET_ROOMS = {
  user: (userId) => `user:${userId}`,
  chat: (chatId) => `chat:${chatId}`,
  typing: (chatId) => `typing:${chatId}`,
  notification: (userId) => `notification:${userId}`,
  call: (callId) => `call:${callId}`,
  meeting: (meetingId) => `meeting:${meetingId}`,
  broadcast: () => 'broadcast',
  admins: () => 'admins',
};
