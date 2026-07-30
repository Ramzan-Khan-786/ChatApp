import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import { generateAccessToken } from '../utils/generateToken.js';
import { registerService, loginService } from '../services/auth.service.js';
import {
  generateOtpService,
  verifyOtpService,
} from '../services/otp.service.js';

const cookieOptions = {
  httpOnly: true,
  secure: false,
  sameSite: 'strict',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

export const registerUser = asyncHandler(async (req, res) => {
  const user = await registerService(req.body);

  const token = generateAccessToken(user._id);

  res.cookie('token', token, cookieOptions);

  return res.status(201).json(
    new ApiResponse(201, 'Account created successfully', {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        username: user.username,
      },
      token,
    })
  );
});

export const loginUser = asyncHandler(async (req, res) => {
  const user = await loginService(req.body);

  const token = generateAccessToken(user._id);

  res.cookie('token', token, cookieOptions);

  return res.status(200).json(
    new ApiResponse(200, 'Login successful', {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        username: user.username,
      },
      token,
    })
  );
});

export const logoutUser = asyncHandler(async (req, res) => {
  res.clearCookie('token');

  return res.status(200).json(new ApiResponse(200, 'Logout successful'));
});

export const generateOtp = asyncHandler(async (req, res) => {
  const Otp = await generateOtpService(req.body);

  return res.status(200).json(new ApiResponse(200, { Otp }));
});

export const verifyOtp = asyncHandler(async (req, res) => {
  const otpVerified = await verifyOtpService(req.body);

  return res
    .status(200)
    .json(new ApiResponse(200, { otpVerified },'Email Verified Successfully'));
});
