# E2EE status and integration boundary

V1 does not implement end-to-end encryption. Message `content` is currently sent to controllers and stored in MongoDB, so the server can read it. This is explicitly documented rather than presented as encryption.

For a future E2EE release, use an audited Signal-Protocol-compatible library and a formal device/pre-key service. Generate identity and session keys on clients, keep private keys in platform-protected storage, encrypt before the API/socket boundary, transmit ciphertext plus versioned key-envelope metadata, rotate keys per device/session, and define recovery/lost-device behavior before enabling the feature. Never invent primitives or place private keys in logs, localStorage, or backend documents.

E2EE would prevent server-side plaintext search/moderation/analytics and would still expose routing metadata such as participants, timing, sizes, and delivery state. A release may only claim E2EE after independent protocol review, interoperability tests, key-change handling, and recovery/security documentation.
