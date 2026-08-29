import cloudinary from '../../config/cloudinary.js';
import streamifier from 'streamifier';
import env from '../../config/env.js';

export const uploadToCloudinary = (file, folder = 'profile-pictures') => {
  if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
    return Promise.reject(new Error('Image storage is not configured'));
  }
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'auto',
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }
        resolve(result);
      }
    );
    streamifier.createReadStream(file.buffer).pipe(uploadStream);
  });
};
