# State management

There is no external store. Session state is global through `SessionContext`; socket lifecycle is global through `SocketContext`; page-local state holds chats, selected chat, messages, composer, pagination, and transient errors. Functional state updates deduplicate live messages by server ID and cleanup prevents stale listeners.
