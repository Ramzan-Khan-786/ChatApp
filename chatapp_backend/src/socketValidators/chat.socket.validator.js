import { z } from 'zod';
import mongoose from 'mongoose';

const id = z.string().refine((value) => mongoose.Types.ObjectId.isValid(value), 'Invalid ID');

export const createChatSchema = z.object({
  receiverId: id,
});

export const deleteChatSchema = z.object({
  chatId: id,
});

export const joinChatSchema = z.object({
  chatId: id,
});

export const leaveChatSchema = z.object({
  chatId: id,
});
