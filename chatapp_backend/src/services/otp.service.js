import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import User from '../models/User.model.js';
import redisClient from '../config/redis.js';
import ApiError from '../utils/ApiError.js';
import { sendOtp } from '../jobs/email.job.js';

export const generateOtpService = async ({ email }) => {
  if (!redisClient.isReady) throw new ApiError(503, 'OTP service is temporarily unavailable');
  const normalizedEmail = email.toLowerCase().trim();

  const isVerifiedUser = await User.findOne(
    { email: normalizedEmail },
    { isEmailVerified: 1, _id: 0 }
  );
  if (!isVerifiedUser) {
    throw new ApiError(404, 'User not found');
  }
  if (isVerifiedUser.isEmailVerified) {
    return {
      success: true,
      message: `Email is already verified`,
    };
  }

  const otp = crypto.randomInt(100000, 999999).toString();

  const hashedOtp = await bcrypt.hash(otp, 10);

  const redisDB = await redisClient.set(`otp:${normalizedEmail}`, hashedOtp, {
    EX: 300,
  });
  if (redisDB != 'OK') {
    throw new ApiError(500, `RedisDB is not responding.`);
  }

  const sent = await sendOtp(email, otp);
  if (!sent?.success) {
    throw new ApiError(500, `Otp is not sent. Internal Server Error`);
  }
  return {
    success: sent.success,
    message: sent.message,
  };
};

export const verifyOtpService = async ({ email, otp }) => {
  if (!redisClient.isReady) throw new ApiError(503, 'OTP service is temporarily unavailable');
  const normalizedEmail = email.toLowerCase().trim();

  const isVerifiedUser = await User.findOne(
    { email: normalizedEmail },
    { isEmailVerified: 1, _id: 0 }
  );

  if (!isVerifiedUser) {
    throw new ApiError(404, 'User not found');
  }
  if (isVerifiedUser.isEmailVerified) {
    return {
      success: true,
      message: `Email is already verified`,
    };
  }

  const storedHash = await redisClient.get(`otp:${normalizedEmail}`);

  if (!storedHash) {
    throw new ApiError(400, `OTP expired or not found`);
  }

  const isValid = await bcrypt.compare(otp, storedHash);

  if (!isValid) {
    throw new ApiError(400, `Invalid OTP`);
  }

  await redisClient.del(`otp:${normalizedEmail}`);

  const user = await User.updateOne(
    { email: normalizedEmail },
    { $set: { isEmailVerified: true } },
    { new: true }
  );


  return {
    success: true,
    message: 'OTP verified Successfully.',
  };
};
