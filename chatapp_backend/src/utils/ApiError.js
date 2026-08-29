class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);

    this.statusCode = statusCode;
    this.success = false;
    this.code = 'REQUEST_ERROR';
    Error.captureStackTrace(this, this.constructor);
  }
}

export default ApiError;
