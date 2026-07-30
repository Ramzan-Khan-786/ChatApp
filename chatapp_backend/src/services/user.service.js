import User from '../models/User.model.js';
import ApiError from '../utils/ApiError.js';
import { uploadToCloudinary } from './cloudinary/upload.service.js';
import { deleteFromCloudinary } from './cloudinary/delete.service.js';

export const getMeService = async (userId) => {
  const user = await User.findById(userId).select('-password ');

  if (!user) {
    throw new ApiError(404, 'User not found!');
  }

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

export const searchUsersService = async (q) => {
  const foundUser = await User.find({
    $or: [
      {
        username: {
          $regex: q,
          $options: 'i',
        },
      },
      {
        name: {
          $regex: q,
          $options: 'i',
        },
      },
    ],
  }).select('-password');

  if (foundUser.length === 0) {
    throw new ApiError(404, 'No users found');
  }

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

export const getUserProfileService = async (username) => {
  const user = await User.findOne({ username }).select(
    'name username bio profilePicture'
  );

  if (!user) {
    throw new ApiError(404, `User ${username} not found`);
  }

  return user;
};
