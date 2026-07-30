import mongoose from 'mongoose';
import ApiError from './ApiError.js';
const validateObjectId = (objectId, fieldName) => {
  if (typeof objectId !== 'string' || !objectId?.trim()) {
    throw new ApiError(400, `${fieldName} is required`);
  }
  if (!mongoose.Types.ObjectId.isValid(objectId)) {
    throw new ApiError(400, `Invalid ${fieldName}`);
  }
};

export default validateObjectId;
