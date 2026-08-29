import express from 'express';
import {
  getMe,
  updateProfile,
  checkUsernameAvailability,
  searchUsers,
  changePassword,
  updateProfilePicture,
  deleteAccount,
  getUserProfile,
  blockUser,
  unblockUser,
  getBlockedUsers,
} from '../controllers/user.controller.js';
import {
  validateUpdateProfile,
  validateUsernameAvailability,
  validateSearchUsers,
  validateProfilePicture,
  validateChangePassword,
  validateDeleteAccount,
  validateUsernameParam,
} from '../validators/user.validator.js';
import authMiddleware from '../middlewares/auth.middleware.js';
import { upload } from '../middlewares/multer.middleware.js';

const router = express.Router();

router.get('/me', authMiddleware, getMe);

router.patch('/profile', authMiddleware, validateUpdateProfile, updateProfile);

router.get(
  '/check-username',
  validateUsernameAvailability,
  checkUsernameAvailability
);

router.get('/search', authMiddleware, validateSearchUsers, searchUsers);
router.get('/blocked', authMiddleware, getBlockedUsers);
router.post('/block/:userId', authMiddleware, blockUser);
router.delete('/block/:userId', authMiddleware, unblockUser);

router.patch(
  '/change-password',
  authMiddleware,
  validateChangePassword,
  changePassword
);

router.patch(
  '/profile-picture',
  authMiddleware,
  upload.single('profilePicture'),
  validateProfilePicture,
  updateProfilePicture
);

router.get('/:username', authMiddleware, validateUsernameParam, getUserProfile);

router.delete('/account', authMiddleware, validateDeleteAccount, deleteAccount);

export default router;
