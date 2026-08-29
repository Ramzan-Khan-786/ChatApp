export const SOCKET_EVENTS = {

    CHAT: {

        CREATE: "chat:create",

        CREATED: "chat:created",

        DELETE: "chat:delete",

        DELETED: "chat:deleted",

        JOIN: "chat:join",

        JOINED: "chat:joined",

        LEAVE: "chat:leave",

        LEFT: "chat:left",

        ARCHIVE: "chat:archive",

        ARCHIVED: "chat:archived",

        RESTORE: "chat:restore",

        RESTORED: "chat:restored",

    },

    MESSAGE: {

        SEND: "message:send",

        CREATED: "message:created",

        EDIT: "message:edit",

        UPDATED: "message:updated",

        DELETE: "message:delete",

        DELETED: "message:deleted",

        READ: "message:read",

        READ_RECEIPT: "message:read_receipt",

        DELIVERED: "message:delivered",

        DELIVERED_RECEIPT: "message:delivered_receipt",

        TYPING_START: "message:typing_start",

        TYPING_STOP: "message:typing_stop",

        REACTION_ADD: "message:reaction_add",

        REACTION_ADDED: "message:reaction_added",

        REACTION_REMOVE: "message:reaction_remove",

        REACTION_REMOVED: "message:reaction_removed",

        FETCH: "message:fetch",

    },

    PRESENCE: {

        ONLINE: "presence:online",

        OFFLINE: "presence:offline",

        LAST_SEEN: "presence:last_seen",

        STATUS_CHANGED: "presence:status_changed",

    },

    USER: {

        PROFILE_UPDATE: "user:profile_update",

        PROFILE_UPDATED: "user:profile_updated",

        BLOCK: "user:block",

        BLOCKED: "user:blocked",

        UNBLOCK: "user:unblock",

        UNBLOCKED: "user:unblocked",

    },

    SYSTEM: {

        CONNECT: "system:connect",

        CONNECTED: "system:connected",

        DISCONNECT: "system:disconnect",
        
        DISCONNECTED: "system:disconnected",

        ERROR: "system:error",

        PING: "system:ping",

        PONG: "system:pong",

    }

};
