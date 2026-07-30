import socketEventHandler from "../utils/socketEventHandler.js";

import { SOCKET_EVENTS } from "../constants/socketEvents.js";

import {
  sendMessage,
  fetchMessages,
  editMessage,
  deleteMessage,
  typingStart,
  typingStop,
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


  // Optional
  socket.on(
    SOCKET_EVENTS.MESSAGE.FETCH,
    socketEventHandler(socket, fetchMessages)
  );
};


export default registerMessageEvents;
