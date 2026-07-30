import { SOCKET_EVENTS } from '../constants/socketEvents.js';

import socketEventHandler from '../utils/socketEventHandler.js';

import {
  createChatController,
  deleteChatController,
  joinChatController,
  leaveChatController,
} from '../socketControllers/chat.socket.controller.js';

import {
  createChatSchema,
  deleteChatSchema,
  joinChatSchema,
  leaveChatSchema,
} from '../socketValidators/chat.socket.validator.js';

const validate = (schema, payload) => schema.parse(payload);

const registerChatEvents = (socket) => {
  socket.on(
    SOCKET_EVENTS.CHAT.CREATE,
    socketEventHandler(socket, async (socket, payload, ack) => {
      validate(createChatSchema, payload);

      await createChatController(socket, payload, ack);
    })
  );

  socket.on(
    SOCKET_EVENTS.CHAT.DELETE,
    socketEventHandler(socket, async (socket, payload, ack) => {
      validate(deleteChatSchema, payload);

      await deleteChatController(socket, payload, ack);
    })
  );

  socket.on(
    SOCKET_EVENTS.CHAT.JOIN,
    socketEventHandler(socket, async (socket, payload, ack) => {
      validate(joinChatSchema, payload);

      await joinChatController(socket, payload, ack);
    })
  );

  socket.on(
    SOCKET_EVENTS.CHAT.LEAVE,
    socketEventHandler(socket, async (socket, payload, ack) => {
      validate(leaveChatSchema, payload);

      await leaveChatController(socket, payload, ack);
    })
  );
};

export default registerChatEvents;
