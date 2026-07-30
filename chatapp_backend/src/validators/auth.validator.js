import ApiError from '../utils/ApiError.js';

export const validateRegisterInput = (req, res, next) => {
  const { name, email, username, password } = req.body;

  if (
    [name, email, username, password].some(
      (field) => typeof field !== 'string' || !field.trim()
    )
  ) {
    throw new ApiError(400, 'All fields are required');
  }

  next();
};

export const validateLoginInput = (req, res, next) => {
  const { email, password } = req.body;

  if ([email, password].some((field) => !field?.trim())) {
    throw new ApiError(400, 'Email and password are required');
  }

  next();
};

export const validateOtpInput = (req, res, next) => {
  const { email, otp } = req.body;

  if ([email, otp].some((field) => !field?.trim())) {
    throw new ApiError(400, 'Email and OTP are required');
  }

  next();
};
