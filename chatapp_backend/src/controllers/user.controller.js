import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import {
  getMeService,
  updateProfileService,
  changePasswordService,
  deleteAccountService,
  checkUsernameAvailabilityService,
  searchUsersService,
  getUserProfileService,
  updateProfilePictureService,
} from '../services/user.service.js';

export const getMe = asyncHandler(async (req, res) => {
  const user = await getMeService(req.user._id);

  return res.status(200).json(
    new ApiResponse(200, 'User found!', {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        username: user.username,
      },
    })
  );
});

export const updateProfile = asyncHandler(async (req, res) => {
  const updatedUser = await updateProfileService(req.user._id, req.body);

  return res.status(200).json(
    new ApiResponse(200, 'Profile updated successfully.', {
      user: {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        username: updatedUser.username,
        bio: updatedUser.bio,
      },
    })
  );
});

export const checkUsernameAvailability = asyncHandler(async (req, res) => {
  const { username } = req.body;

  await checkUsernameAvailabilityService(username);
  return res.status(200).json(
    new ApiResponse(200, `Username is available`, {
      available: true,
      username: username,
    })
  );
});

export const searchUsers = asyncHandler(async (req, res) => {
  const users = await searchUsersService(req.query.q);

  return res.status(200).json(
    new ApiResponse(200, 'Users Found', {
      users: users.map((user) => ({
        id: user._id,
        name: user.name,
        email: user.email,
        username: user.username,
        bio: user.bio,
      })),
    })
  );
});

export const changePassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword } = req.body;

  await changePasswordService(req.user._id, oldPassword, newPassword);

  return res
    .status(200)
    .json(new ApiResponse(200, 'Password updated successfully'));
});

export const updateProfilePicture = asyncHandler(async (req, res) => {
  const updatedUser = await updateProfilePictureService(req.user._id, req.file);

  return res.status(400).json(
    new ApiResponse(200, 'Profile picture updated successfully', {
      user: {
        id: updatedUser._id,

        profilePicture: updatedUser.profilePicture,
      },
    })
  );
});

export const deleteAccount = asyncHandler(async (req, res) => {
  const { password } = req.body;
  await deleteAccountService(req.user._id, password);
  res.clearCookie('token');
  return res
    .status(200)
    .json(new ApiResponse(200, 'User deleted successfully'));
});

export const getUserProfile = asyncHandler(async (req, res) => {
  const { username } = req.params;

  const user = await getUserProfileService(username);

  return res.status(200).json(
    new ApiResponse(200, 'User profile fetched', {
      user: {
        id: user._id,
        name: user.name,
        username: user.username,
        bio: user.bio,
        profilePicture: user.profilePicture,
      },
    })
  );
});
