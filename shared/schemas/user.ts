import * as z from 'zod';

/** 24-char hex MongoDB ObjectId string */
export const objectIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, 'Invalid ObjectId');

export const userRoleSchema = z.enum(['buyer', 'admin']);

export const userSchema = z.object({
  _id: objectIdSchema,
  name: z.string().min(1),
  email: z.email(),
  passwordHash: z.string().nullable(),
  googleId: z.string().min(1).optional(),
  avatar: z.url().optional(),
  role: userRoleSchema,
  isVerified: z.boolean(),
  isBlocked: z.boolean(),
  refreshTokenHash: z.string().min(1).optional(),
  wishlist: z.array(objectIdSchema),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date().optional(),
});

export type UserInput = z.infer<typeof userSchema>;
