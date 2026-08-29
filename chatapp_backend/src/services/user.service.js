import User from '../models/User.model.js';
import ApiError from '../utils/ApiError.js';
import { uploadToCloudinary } from './cloudinary/upload.service.js';
import { deleteFromCloudinary } from './cloudinary/delete.service.js';
import mongoose from 'mongoose';

export const getMeService = async (userId) => {
  const user = await User.findById(userId).select('-password');

  if (!user) {
    throw new ApiError(404, 'User not found!');
  }
  // Do not expose blocked-user internals through the controller DTO.
  return user;
};

export const updateProfileService = async (userId, updateData) => {
  const user = await User.findByIdAndUpdate(
    userId,
    {
      $set: {
        name: updateData.name,
        bio: updateData.bio,
      },
    },
    {
      new: true,
      runValidators: true,
    }
  ).select('-password ');

  if (!user) {
    throw new ApiError(404, 'User not found!');
  }
  return user;
};

export const checkUsernameAvailabilityService = async (username) => {
  const user = await User.findOne({
    username: username,
  }).select('-password');

  if (user) {
    throw new ApiError(409, `Username ${username} already exists`);
  }
};

export const searchUsersService = async (q, currentUserId) => {
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const currentUser = await User.findById(currentUserId).select('blockedUsers').lean();
  const foundUser = await User.find({
    _id: { $ne: currentUserId, $nin: currentUser?.blockedUsers || [] },
    blockedUsers: { $ne: currentUserId },
    $or: [
      {
        username: {
          $regex: escaped,
          $options: 'i',
        },
      },
      {
        name: {
          $regex: escaped,
          $options: 'i',
        },
      },
    ],
  }).select('name username bio profilePicture status lastSeen').limit(20).lean();
  return foundUser;
};

export const changePasswordService = async (
  userId,
  oldPassword,
  newPassword
) => {
  const user = await User.findById(userId).select('+password');
  if (!user) {
    throw new ApiError(404, 'User not foud');
  }

  const isPasswordCorrect = await user.comparePassword(oldPassword);

  if (!isPasswordCorrect) {
    throw new ApiError(401, 'Invalid credentials');
  }

  user.password = newPassword;

  await user.save();
};

export const updateProfilePictureService = async (userId, profilePicture) => {
  const user = await User.findById(userId).select('-password');

  if (!user) {
    throw new ApiError(404, 'User not found');
  }
  if (user.profilePicture?.publicId) {
    await deleteFromCloudinary(user.profilePicture.publicId);
  }

  const uploadedImage = await uploadToCloudinary(profilePicture);

  user.profilePicture = {
    url: uploadedImage.secure_url,
    publicId: uploadedImage.public_id,
    mimetype: profilePicture.mimetype,
    size: profilePicture.size,
    width: uploadedImage.width,
    height: uploadedImage.height,
    uploadedAt: new Date(),
  };

  await user.save();

  return user;
};

export const deleteAccountService = async (userId, password) => {
  const user = await User.findById(userId).select('+password');

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  const isPasswordCorrect = await user.comparePassword(password);

  if (!isPasswordCorrect) {
    throw new ApiError(401, 'Invalid credentials');
  }

  if (user.profilePicture?.publicId) {
    await deleteFromCloudinary(user.profilePicture.publicId);
  }

  await User.findByIdAndDelete(userId);
};

export const getUserProfileService = async (username, viewerId) => {
  const user = await User.findOne({ username }).select(
    'name username bio profilePicture blockedUsers'
  );

  if (!user) {
    throw new ApiError(404, `User ${username} not found`);
  }

  if (viewerId && user._id.toString() !== viewerId.toString()) {
    const viewer = await User.findById(viewerId).select('blockedUsers').lean();
    if (viewer?.blockedUsers?.some((id) => id.toString() === user._id.toString())
      || user.blockedUsers?.some((id) => id.toString() === viewerId.toString())) {
      throw new ApiError(403, 'This profile is unavailable');
    }
  }
  return user;
};

export const blockUserService = async (userId, targetId) => {
  if (userId.toString() === targetId.toString()) throw new ApiError(400, 'You cannot block yourself');
  if (!mongoose.Types.ObjectId.isValid(targetId)) throw new ApiError(400, 'Invalid user ID');
  const target = await User.findById(targetId).select('_id name username profilePicture');
  if (!target) throw new ApiError(404, 'User not found');
  await User.updateOne({ _id: userId }, { $addToSet: { blockedUsers: targetId } });
  return target;
};

export const unblockUserService = async (userId, targetId) => {
  if (!mongoose.Types.ObjectId.isValid(targetId)) throw new ApiError(400, 'Invalid user ID');
  await User.updateOne({ _id: userId }, { $pull: { blockedUsers: targetId } });
};

export const getBlockedUsersService = async (userId) => {
  const user = await User.findById(userId).populate('blockedUsers', 'name username profilePicture').select('blockedUsers').lean();
  return user?.blockedUsers || [];
};
