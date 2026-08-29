# Frontend architecture

React Router defines guest/authenticated routes. `SessionContext` owns persisted JWT/user bootstrap and logout; `SocketContext` owns one authenticated Socket.IO connection and timed acknowledgements. API modules are thin endpoint wrappers around the Axios client. Pages own feature state and components provide reusable fields, panels, badges, and loading UI.

The chat page uses REST for initial/cursor history and offline fallback, then Socket.IO for live message, typing, receipt, reaction, and room events. Every listener is removed in its effect cleanup.
