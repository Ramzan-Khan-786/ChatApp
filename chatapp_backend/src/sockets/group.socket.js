import { SOCKET_EVENTS } from '../constants/socketEvents.js';
import socketEventHandler from '../utils/socketEventHandler.js';
import {
  addGroupMembersController,
  createGroupController,
  deleteGroupController,
  leaveGroupController,
  removeGroupMemberController,
  setGroupAdminController,
  updateGroupController,
} from '../socketControllers/group.socket.controller.js';
import {
  addGroupMembersSchema,
  createGroupSchema,
  deleteGroupSchema,
  leaveGroupSchema,
  removeGroupMemberSchema,
  setGroupAdminSchema,
  updateGroupSchema,
} from '../socketValidators/group.socket.validator.js';

const validate = (schema, payload) => schema.parse(payload);

const registerGroupEvents = (socket) => {
  socket.on(SOCKET_EVENTS.GROUP.CREATE, socketEventHandler(socket, async (currentSocket, payload, ack) => {
    validate(createGroupSchema, payload);
    await createGroupController(currentSocket, payload, ack);
  }));

  socket.on(SOCKET_EVENTS.GROUP.UPDATE, socketEventHandler(socket, async (currentSocket, payload, ack) => {
    validate(updateGroupSchema, payload);
    await updateGroupController(currentSocket, payload, ack);
  }));

  socket.on(SOCKET_EVENTS.GROUP.DELETE, socketEventHandler(socket, async (currentSocket, payload, ack) => {
    validate(deleteGroupSchema, payload);
    await deleteGroupController(currentSocket, payload, ack);
  }));

  socket.on(SOCKET_EVENTS.GROUP.ADD_MEMBER, socketEventHandler(socket, async (currentSocket, payload, ack) => {
    validate(addGroupMembersSchema, payload);
    await addGroupMembersController(currentSocket, payload, ack);
  }));

  socket.on(SOCKET_EVENTS.GROUP.REMOVE_MEMBER, socketEventHandler(socket, async (currentSocket, payload, ack) => {
    validate(removeGroupMemberSchema, payload);
    await removeGroupMemberController(currentSocket, payload, ack);
  }));

  socket.on(SOCKET_EVENTS.GROUP.SET_ADMIN, socketEventHandler(socket, async (currentSocket, payload, ack) => {
    validate(setGroupAdminSchema, payload);
    await setGroupAdminController(currentSocket, payload, ack);
  }));

  socket.on(SOCKET_EVENTS.GROUP.LEAVE, socketEventHandler(socket, async (currentSocket, payload, ack) => {
    validate(leaveGroupSchema, payload);
    await leaveGroupController(currentSocket, payload, ack);
  }));
};

export default registerGroupEvents;
