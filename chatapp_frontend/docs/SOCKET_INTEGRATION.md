# Socket integration

The client sends the JWT in the Socket.IO auth handshake. `SocketContext` creates one connection per authenticated session, cleans it up on logout/unmount, exposes `connected/connecting/offline`, and applies a ten-second acknowledgement timeout. `ChatsPage` joins/leaves only the selected chat and listens for message, typing, presence-compatible status, receipt, reaction, and deletion events.

Socket send retries include `clientMessageId`; the backend deduplicates by chat and ID. REST remains available when the socket is offline.
