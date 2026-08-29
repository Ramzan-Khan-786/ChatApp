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

  if (name.trim().length < 2 || name.trim().length > 50) throw new ApiError(400, 'Name must be between 2 and 50 characters');
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) throw new ApiError(400, 'A valid email is required');
  if (!/^[a-zA-Z0-9_]{2,20}$/.test(username.trim())) throw new ApiError(400, 'Username must contain 2-20 letters, numbers, or underscores');
  if (password.length < 6 || password.length > 60) throw new ApiError(400, 'Password must be between 6 and 60 characters');
  req.body.name = name.trim();
  req.body.email = email.trim().toLowerCase();
  req.body.username = username.trim().toLowerCase();

  next();
};

export const validateLoginInput = (req, res, next) => {
  const { email, password } = req.body;

  if ([email, password].some((field) => !field?.trim())) {
    throw new ApiError(400, 'Email and password are required');
  }

  req.body.email = email.trim().toLowerCase();

  next();
};

export const validateOtpInput = (req, res, next) => {
  const { email, otp } = req.body;

  if ([email, otp].some((field) => !field?.trim())) {
    throw new ApiError(400, 'Email and OTP are required');
  }
  if (!/^\S+@\S+\.\S+$/.test(email.trim()) || !/^\d{6}$/.test(otp.trim())) {
    throw new ApiError(400, 'Valid email and six digit OTP are required');
  }
  req.body.email = email.trim().toLowerCase();

  next();
};
