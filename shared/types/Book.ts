import type { ObjectIdString } from './User.js';

export type BookStatus = 'draft' | 'published' | 'archived';

export interface Book {
  _id: ObjectIdString;
  title: string;
  author: string;
  description: string;
  genres: string[];
  /** Price in paise (smallest currency unit) */
  price: number;
  coverUrl: string;
  /** R2 object key for the full private PDF */
  r2Key: string;
  /** R2 object key for the preview PDF */
  previewR2Key: string;
  status: BookStatus;
  averageRating: number;
  totalReviews: number;
  createdAt: Date;
  updatedAt: Date;
}
