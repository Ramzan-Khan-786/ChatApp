import SocketResponse from '../utils/SocketResponse.js';

import {
  sendMessageService,
  fetchMessageService,
  editMessageService,
  deleteMessageService,
} from '../services/message.service.js';

import {
  validateSendMessage,
  validateFetchMessages,
  validateEditMessage,
  validateDeleteMessage,
  validateTypingEvent,
  validateReadReceipt,
  validateDeliveredReceipt,
} from '../socketValidators/message.socket.validator.js';

import { SOCKET_EVENTS } from '../constants/socketEvents.js';
import { SOCKET_ROOMS } from '../constants/socketRooms.js';

export const sendMessage = async (socket, payload, ack) => {
  validateSendMessage(payload);

  const { chatId, content, attachments } = payload;

  const message = await sendMessageService(
    socket.user._id,
    chatId,
    content,
    attachments
  );

  socket
    .to(SOCKET_ROOMS.chat(chatId))
    .emit(SOCKET_EVENTS.MESSAGE.CREATED, message);

  if (ack) {
    ack(new SocketResponse(201, 'Message sent successfully', message));
  }
};

export const fetchMessages = async (socket, payload, ack) => {
  validateFetchMessages(payload);

  const { chatId } = payload;

  const messages = await fetchMessageService(socket.user._id, chatId);

  if (ack) {
    ack(new SocketResponse(200, 'Messages fetched successfully', messages));
  }
};

export const editMessage = async (socket, payload, ack) => {
  validateEditMessage(payload);

  const { messageId, content } = payload;

  const message = await editMessageService(socket.user._id, messageId, content);

  socket
    .to(SOCKET_ROOMS.chat(message.chat))
    .emit(SOCKET_EVENTS.MESSAGE.UPDATED, message);

  if (ack) {
    ack(new SocketResponse(200, 'Message updated successfully', message));
  }
};

export const deleteMessage = async (socket, payload, ack) => {
  validateDeleteMessage(payload);

  const { messageId } = payload;

  const message = await deleteMessageService(socket.user._id, messageId);

  socket
    .to(SOCKET_ROOMS.chat(message.chat))
    .emit(SOCKET_EVENTS.MESSAGE.DELETED, {
      messageId: message._id,
    });

  if (ack) {
    ack(
      new SocketResponse(200, 'Message deleted successfully', {
        messageId: message._id,
      })
    );
  }
};

export const typingStart = async (socket, payload) => {
  validateTypingEvent(payload);

  socket
    .to(SOCKET_ROOMS.chat(payload.chatId))
    .emit(SOCKET_EVENTS.MESSAGE.TYPING_START, {
      chatId: payload.chatId,
      userId: socket.user._id,
      username: socket.user.username,
    });
};

export const typingStop = async (socket, payload) => {
  validateTypingEvent(payload);

  socket
    .to(SOCKET_ROOMS.chat(payload.chatId))
    .emit(SOCKET_EVENTS.MESSAGE.TYPING_STOP, {
      chatId: payload.chatId,
      userId: socket.user._id,
      username: socket.user.username,
    });
};

