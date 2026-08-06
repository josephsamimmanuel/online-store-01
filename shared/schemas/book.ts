import * as z from 'zod';

import { objectIdSchema } from './user.js';

export const bookStatusSchema = z.enum(['draft', 'published', 'archived']);

export const bookSchema = z.object({
  _id: objectIdSchema,
  title: z.string().min(1),
  author: z.string().min(1),
  description: z.string(),
  genres: z.array(z.string().min(1)),
  price: z.number().int().nonnegative(),
  coverUrl: z.url(),
  r2Key: z.string().min(1),
  previewR2Key: z.string().min(1),
  status: bookStatusSchema,
  averageRating: z.number().min(0).max(5),
  totalReviews: z.number().int().nonnegative(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export type BookInput = z.infer<typeof bookSchema>;
