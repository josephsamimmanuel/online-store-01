import * as z from 'zod';

import { objectIdSchema } from './user.js';

export const reviewSchema = z.object({
  _id: objectIdSchema,
  bookId: objectIdSchema,
  userId: objectIdSchema,
  rating: z.number().int().min(1).max(5),
  comment: z.string().optional(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date().optional(),
});

export type ReviewInput = z.infer<typeof reviewSchema>;
