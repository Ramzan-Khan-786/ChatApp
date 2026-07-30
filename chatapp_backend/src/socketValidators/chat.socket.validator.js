import { z } from 'zod';

export const createChatSchema = z.object({
  receiverId: z.string().min(1, 'Receiver ID is required'),
});

export const deleteChatSchema = z.object({
  chatId: z.string().min(1, 'Chat ID is required'),
});

export const joinChatSchema = z.object({
  chatId: z.string().min(1, 'Chat ID is required'),
});

export const leaveChatSchema = z.object({
  chatId: z.string().min(1, 'Chat ID is required'),
});
