import {
  createChatService,
  deleteChatService,
  joinableChatService,
} from "../services/chat.service.js";

import SocketResponse from "../utils/SocketResponse.js";
import { getIO } from "../config/socket.js";
import { SOCKET_EVENTS } from "../constants/socketEvents.js";
import { SOCKET_ROOMS } from "../constants/socketRooms.js";

export const createChatController = async (
  socket,
  payload,
  ack
) => {
  const chat = await createChatService(
    socket.user._id,
    payload.receiverId
  );

  const io = getIO();

  io.to(SOCKET_ROOMS.user(payload.receiverId)).emit(
    SOCKET_EVENTS.CHAT.CREATED,
    new SocketResponse(201, "Chat created", chat)
  );

  socket.emit(
    SOCKET_EVENTS.CHAT.CREATED,
    new SocketResponse(201, "Chat created", chat)
  );

  ack?.(
    new SocketResponse(201, "Chat created", chat)
  );
};

export const deleteChatController = async (
  socket,
  payload,
  ack
) => {
  const result = await deleteChatService(
    socket.user._id,
    payload.chatId
  );

  getIO().to(SOCKET_ROOMS.chat(payload.chatId)).emit(SOCKET_EVENTS.CHAT.DELETED, { chatId: payload.chatId });

  ack?.(
    new SocketResponse(200, "Chat deleted", result)
  );
};

export const joinChatController = async (
  socket,
  payload,
  ack
) => {
  await joinableChatService(socket.user._id, payload.chatId);
  socket.join(SOCKET_ROOMS.chat(payload.chatId));

  ack?.(
    new SocketResponse(200, "Joined chat")
  );
};

export const leaveChatController = async (
  socket,
  payload,
  ack
) => {
  await joinableChatService(socket.user._id, payload.chatId);
  socket.leave(SOCKET_ROOMS.chat(payload.chatId));

  ack?.(
    new SocketResponse(200, "Left chat")
  );
};
