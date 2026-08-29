# Testing

The repository currently has no automated backend test runner configured. Static verification is available with `npm run check` and per-file `node --check`; integration testing requires test MongoDB/Redis/SMTP doubles. Critical next tests are register/login, malformed/expired JWT, IDOR chat/message access, block enforcement, cursor boundaries, duplicate `clientMessageId`, receipt authorization, socket room authorization, reconnect/presence, and rate-limit behavior.

Do not treat a successful JavaScript parse as an end-to-end test. Use isolated test credentials and never point tests at production services.
