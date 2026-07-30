import express from 'express';
import {
  registerUser,
  loginUser,
  logoutUser,
  verifyOtp,
  generateOtp
} from '../controllers/auth.controller.js';

import {
  validateRegisterInput,
  validateLoginInput,
  validateOtpInput
} from '../validators/auth.validator.js';

import authMiddleware from '../middlewares/auth.middleware.js';

const router = express.Router();

router.post('/register', validateRegisterInput, registerUser);

router.post('/login', validateLoginInput, loginUser);

router.post('/logout', authMiddleware, logoutUser);

router.post('/generate-otp', generateOtp);

router.post('/verify-otp', validateOtpInput, verifyOtp);


export default router;
