import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  name: z.string().min(1, 'Name is required').max(100),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const createLoanSchema = z.object({
  amount: z.number().positive('Amount must be positive'),
  termMonths: z.number().int().min(1, 'Term must be at least 1 month').max(360),
  purpose: z.string().min(1, 'Purpose is required').max(500),
});

export const loanActionSchema = z.object({
  adminNotes: z.string().max(500).optional(),
});
