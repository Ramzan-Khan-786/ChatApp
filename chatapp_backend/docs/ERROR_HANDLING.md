# Error handling

Controllers use `asyncHandler`; services throw `ApiError`; the final Express middleware maps validation, duplicate-key, authorization, and unknown errors into a stable `{ success, message, code, data }` shape. Unknown errors become `500 INTERNAL_SERVER_ERROR` without stack traces in the response. Each request gets an `x-request-id` response header and structured completion/error log.

Socket handlers use the same service errors and return acknowledgement failures with `success: false`, status code, and message. Socket failures are logged with socket/user/event metadata but no message content or credentials.
