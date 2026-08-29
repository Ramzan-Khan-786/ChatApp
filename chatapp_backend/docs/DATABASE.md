# Database

`User` stores identity, a bcrypt password excluded by default, profile data, online/offline state, last seen, and blocked user IDs. `Chat` stores participants, last message/activity, optional group metadata, creator, and per-user soft deletion. `Message` stores sender/chat, content or attachment metadata, lifecycle status, edit/delete flags, client idempotency ID, and reactions.

Indexes support unique email/username, name search, participant/activity chat listing, chat plus createdAt message pagination, sender lookup, and sparse `(chat, clientMessageId)` deduplication. Message history uses `createdAt` plus `_id` descending cursor queries and a maximum page size of 100; it does not use large skips. Populates use a safe user projection.
