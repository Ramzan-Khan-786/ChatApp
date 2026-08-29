import socketEventHandler from "../utils/socketEventHandler.js";

import { SOCKET_EVENTS } from "../constants/socketEvents.js";

import {
  sendMessage,
  fetchMessages,
  editMessage,
  deleteMessage,
  typingStart,
  typingStop,
  delivered,
  read,
  addReaction,
  removeReaction,
} from "../socketControllers/message.socket.controller.js";

const registerMessageEvents = (socket) => {

  socket.on(
    SOCKET_EVENTS.MESSAGE.SEND,
    socketEventHandler(socket, sendMessage)
  );

  socket.on(
    SOCKET_EVENTS.MESSAGE.EDIT,
    socketEventHandler(socket, editMessage)
  );

  socket.on(
    SOCKET_EVENTS.MESSAGE.DELETE,
    socketEventHandler(socket, deleteMessage)
  );

  socket.on(
    SOCKET_EVENTS.MESSAGE.TYPING_START,
    socketEventHandler(socket, typingStart)
  );

  socket.on(
    SOCKET_EVENTS.MESSAGE.TYPING_STOP,
    socketEventHandler(socket, typingStop)
  );

  socket.on(SOCKET_EVENTS.MESSAGE.DELIVERED, socketEventHandler(socket, delivered));
  socket.on(SOCKET_EVENTS.MESSAGE.READ, socketEventHandler(socket, read));
  socket.on(SOCKET_EVENTS.MESSAGE.REACTION_ADD, socketEventHandler(socket, addReaction));
  socket.on(SOCKET_EVENTS.MESSAGE.REACTION_REMOVE, socketEventHandler(socket, removeReaction));


  // Optional
  socket.on(
    SOCKET_EVENTS.MESSAGE.FETCH,
    socketEventHandler(socket, fetchMessages)
  );
};


export default registerMessageEvents;
