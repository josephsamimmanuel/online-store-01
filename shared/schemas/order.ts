import * as z from 'zod';

import { objectIdSchema } from './user.js';

export const orderStatusSchema = z.enum(['pending', 'paid', 'failed']);

export const orderBookItemSchema = z.object({
  bookId: objectIdSchema,
  downloadCount: z.number().int().nonnegative(),
  downloadLimit: z.number().int().positive(),
});

export const orderSchema = z.object({
  _id: objectIdSchema,
  userId: objectIdSchema,
  books: z.array(orderBookItemSchema).min(1),
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1).optional(),
  totalAmount: z.number().int().nonnegative(),
  status: orderStatusSchema,
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date().optional(),
});

export type OrderInput = z.infer<typeof orderSchema>;
