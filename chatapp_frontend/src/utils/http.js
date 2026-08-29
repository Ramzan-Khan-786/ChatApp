export class ApiError extends Error {
  constructor(message, status, payload) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.payload = payload;
  }
}

export const extractErrorMessage = (error) => {
  if (!error) {
    return 'Request failed';
  }

  if (error instanceof ApiError) {
    return error.message;
  }

  const responseMessage = error?.response?.data?.message;

  if (typeof responseMessage === 'string') {
    return responseMessage;
  }

  if (responseMessage && typeof responseMessage === 'object') {
    return 'Request failed';
  }

  if (typeof error?.message === 'string' && error.message.length > 0) {
    return error.message;
  }

  return 'Request failed';
};

export const unwrapResponse = (response) => {
  const body = response?.data ?? {};

  if (body?.success === false) {
    throw new ApiError(body?.message || 'Request failed', response?.status, body);
  }

  if (response?.status >= 400 && body?.success !== true) {
    throw new ApiError(
      body?.message || response?.statusText || 'Request failed',
      response.status,
      body
    );
  }

  return body;
};
