# Socket.IO architecture

Clients authenticate with `handshake.auth.token` or a Bearer handshake header. Authenticated sockets join `user:{userId}` automatically. A socket may join `chat:{chatId}` only after the server verifies membership; client room IDs are never trusted for access decisions.

Registered client events are `chat:create`, `chat:delete`, `chat:join`, `chat:leave`, `message:send`, `message:fetch`, `message:edit`, `message:delete`, `message:delivered`, `message:read`, `message:typing_start`, `message:typing_stop`, `message:reaction_add`, `message:reaction_remove`, and `system:ping`. Server events include chat created/deleted, message created/updated/deleted, delivery/read receipts, reaction added/removed, typing start/stop, and presence online/offline.

Handlers validate payloads, call controllers/services, emit to an authorized user or chat room, and answer acknowledgements. `clientMessageId` makes message retries idempotent. Presence is currently process-local; multi-instance deployment needs shared Redis presence and the Socket.IO Redis adapter.
