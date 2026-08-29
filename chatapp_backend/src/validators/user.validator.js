import ApiError from '../utils/ApiError.js';

const USERNAME_REGEX = /^[a-z0-9_]+$/;

const validateUsernameRules = (username) => {
  if (!USERNAME_REGEX.test(username)) {
    throw new ApiError(
      400,
      'Username can only contain lowercase letters, numbers, and underscores'
    );
  }

  if (username.startsWith('_') || username.endsWith('_')) {
    throw new ApiError(400, 'Username cannot start or end with underscore');
  }

  if (username.includes('__')) {
    throw new ApiError(400, 'Username cannot contain consecutive underscores');
  }
};

export const validateUpdateProfile = (req, res, next) => {
  const { name, bio } = req.body;

  const allowedFields = ['name', 'bio'];

  const providedFields = Object.keys(req.body);

  const invalidFields = providedFields.filter(
    (field) => !allowedFields.includes(field)
  );

  if (invalidFields.length > 0) {
    throw new ApiError(
      400,
      `Invalid fields provided: ${invalidFields.join(', ')}`
    );
  }

  if (providedFields.length === 0) {
    throw new ApiError(400, 'At least one field is required');
  }

  if (name !== undefined) {
    if (typeof name !== 'string') {
      throw new ApiError(400, 'Name must be a string');
    }

    const trimmedName = name.trim();

    if (trimmedName.length < 2 || trimmedName.length > 50) {
      throw new ApiError(400, 'Name must be between 2 and 50 characters');
    }

    req.body.name = trimmedName;
  }

  if (bio !== undefined) {
    if (typeof bio !== 'string') {
      throw new ApiError(400, 'Bio must be a string');
    }

    const trimmedBio = bio.trim();

    if (trimmedBio.length < 2 || trimmedBio.length > 160) {
      throw new ApiError(400, 'Bio must be between 2 and 160 characters');
    }

    req.body.bio = trimmedBio;
  }

  next();
};

export const validateUsernameAvailability = (req, res, next) => {
  const { username } = req.query.username ? req.query : req.body;

  if (username === undefined) {
    throw new ApiError(400, 'Username is required');
  }

  if (typeof username !== 'string') {
    throw new ApiError(400, 'Username must be a string');
  }

  const trimmedUsername = username.trim();

  if (trimmedUsername.length === 0) {
    throw new ApiError(400, 'Username is required');
  }

  if (trimmedUsername.length < 2 || trimmedUsername.length > 20) {
    throw new ApiError(400, 'Username must be between 2 and 20 characters');
  }

  validateUsernameRules(trimmedUsername);

  req.query.username = trimmedUsername;
  req.body.username = trimmedUsername;

  next();
};

export const validateSearchUsers = (req, res, next) => {
  const { q } = req.query;

  if (q === undefined) {
    throw new ApiError(400, 'Search query is required');
  }

  if (typeof q !== 'string') {
    throw new ApiError(400, 'Search query must be a string');
  }

  const trimmedQuery = q.trim();

  if (trimmedQuery.length === 0) {
    throw new ApiError(400, 'Search query cannot be empty');
  }

  if (trimmedQuery.length > 30) {
    throw new ApiError(400, 'Search query cannot exceed 30 characters');
  }

  req.query.q = trimmedQuery.toLowerCase();

  next();
};

export const validateChangePassword = (req, res, next) => {
  const { oldPassword, newPassword } = req.body;

  const allowedFields = ['oldPassword', 'newPassword'];

  const providedFields = Object.keys(req.body);

  const invalidFields = providedFields.filter(
    (field) => !allowedFields.includes(field)
  );

  if (invalidFields.length > 0) {
    throw new ApiError(
      400,
      `Invalid fields provided: ${invalidFields.join(', ')}`
    );
  }

  if (oldPassword === undefined || newPassword === undefined) {
    throw new ApiError(400, 'Both oldPassword and newPassword are required');
  }

  if (typeof oldPassword !== 'string') {
    throw new ApiError(400, 'Old password must be a string');
  }

  if (typeof newPassword !== 'string') {
    throw new ApiError(400, 'New password must be a string');
  }

  const trimmedOldPassword = oldPassword.trim();
  const trimmedNewPassword = newPassword.trim();

  if (trimmedOldPassword.length === 0) {
    throw new ApiError(400, 'Old password cannot be empty');
  }

  if (trimmedNewPassword.length === 0) {
    throw new ApiError(400, 'New password cannot be empty');
  }

  if (trimmedNewPassword.length < 6) {
    throw new ApiError(400, 'New password must contain at least 6 characters');
  }

  if (trimmedNewPassword.length > 60) {
    throw new ApiError(400, 'New password cannot exceed 60 characters');
  }

  if (trimmedOldPassword === trimmedNewPassword) {
    throw new ApiError(400, 'New password must be different from old password');
  }

  req.body.oldPassword = trimmedOldPassword;
  req.body.newPassword = trimmedNewPassword;

  next();
};

export const validateProfilePicture = (req, res, next) => {
  const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];

  if (!req.file) {
    throw new ApiError(400, 'Profile picture is required');
  } 

  const allowedFields = [];

  const providedFields = Object.keys(req.body);

  const invalidFields = providedFields.filter(
    (field) => !allowedFields.includes(field)
  );

  if (invalidFields.length > 0) {
    throw new ApiError(
      400,
      `Invalid fields provided: ${invalidFields.join(', ')}`
    );
  }

  if (!allowedMimeTypes.includes(req.file.mimetype)) {
    throw new ApiError(400, 'Only JPEG, PNG and WEBP images are allowed');
  }

  if (req.file.size <= 0) {
    throw new ApiError(400, 'Image file is empty');
  }

  if (req.file.size > 5 * 1024 * 1024) {
    throw new ApiError(400, 'Profile picture cannot exceed 5MB');
  }

  next();
};

export const validateDeleteAccount = (req, res, next) => {
  const allowedFields = ['password'];

  const providedFields = Object.keys(req.body);

  const invalidFields = providedFields.filter(
    (field) => !allowedFields.includes(field)
  );

  if (invalidFields.length > 0) {
    throw new ApiError(400, `Invalid fields: ${invalidFields.join(', ')}`);
  }

  const { password } = req.body;

  if (password === undefined) {
    throw new ApiError(400, 'Password is required');
  }

  if (typeof password !== 'string') {
    throw new ApiError(400, 'Password must be a string');
  }

  const trimmedPassword = password.trim();

  if (trimmedPassword.length === 0) {
    throw new ApiError(400, 'Password cannot be empty');
  }

  if (trimmedPassword.length < 6) {
    throw new ApiError(400, 'Password must contain at least 6 characters');
  }

  if (trimmedPassword.length > 60) {
    throw new ApiError(400, 'Password cannot exceed 60 characters');
  }

  req.body.password = trimmedPassword;

  next();
};

export const validateUsernameParam = (req, res, next) => {
  const { username } = req.params;

  if (username === undefined) {
    throw new ApiError(400, 'Username is required');
  }

  if (typeof username !== 'string') {
    throw new ApiError(400, 'Username must be a string');
  }

  const trimmedUsername = username.trim();

  if (trimmedUsername.length === 0) {
    throw new ApiError(400, 'Username cannot be empty');
  }

  if (trimmedUsername.length < 2 || trimmedUsername.length > 20) {
    throw new ApiError(400, 'Username must be between 2 and 20 characters');
  }

  validateUsernameRules(trimmedUsername);

  req.params.username = trimmedUsername;

  next();
};
