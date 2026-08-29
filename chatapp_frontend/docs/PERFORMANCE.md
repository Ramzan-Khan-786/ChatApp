# Performance

The client defers user search input, limits backend search results, paginates message history by cursor, avoids duplicate live messages by ID, and keeps one socket connection. The current message list is a normal DOM list; virtualization should be evaluated once real history sizes are measured.
