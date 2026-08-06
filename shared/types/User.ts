/**
 * MongoDB ObjectId represented as a 24-char hex string across packages.
 * Frontend and shared contracts never depend on mongoose Types.ObjectId.
 */
export type ObjectIdString = string;

export type UserRole = 'buyer' | 'admin';

export interface User {
  _id: ObjectIdString;
  name: string;
  email: string;
  /** bcrypt hash; null for Google-only accounts */
  passwordHash: string | null;
  googleId?: string;
  avatar?: string;
  role: UserRole;
  isVerified: boolean;
  isBlocked: boolean;
  refreshTokenHash?: string;
  wishlist: ObjectIdString[];
  createdAt: Date;
  updatedAt?: Date;
}
