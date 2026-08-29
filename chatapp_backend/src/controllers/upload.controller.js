import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import { uploadToCloudinary } from '../services/cloudinary/upload.service.js';

const hasKnownSignature = (file) => {
  const bytes = file.buffer;
  const jpeg = bytes[0] === 0xff && bytes[1] === 0xd8;
  const png = bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  const webp = bytes.subarray(0, 4).toString() === 'RIFF' && bytes.subarray(8, 12).toString() === 'WEBP';
  const pdf = bytes.subarray(0, 5).toString() === '%PDF-';
  return jpeg || png || webp || pdf;
};

export const uploadAttachment = asyncHandler(async (req, res) => {
  if (!req.file || !hasKnownSignature(req.file)) throw new ApiError(400, 'Unsupported or invalid attachment');
  const result = await uploadToCloudinary(req.file, 'chat-attachments');
  return res.status(201).json(new ApiResponse(201, 'Attachment uploaded', {
    url: result.secure_url,
    publicId: result.public_id,
    mimetype: req.file.mimetype,
    size: req.file.size,
    width: result.width,
    height: result.height,
  }));
});
