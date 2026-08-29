# E2EE status

The V1 client does not encrypt message content before sending it. HTTPS, JWT, and a secure cookie are transport/session controls, not E2EE. Do not market the current client as end-to-end encrypted.

Future E2EE work must use an audited Signal-compatible protocol/library, keep private keys in platform secure storage rather than localStorage, version ciphertext envelopes, handle devices/pre-keys/key changes/recovery, and test downgrade/replay/lost-device cases. Server search and moderation would be limited to metadata once ciphertext is enabled.
