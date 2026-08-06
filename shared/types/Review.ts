import type { ObjectIdString } from './User.js';

export interface Review {
  _id: ObjectIdString;
  bookId: ObjectIdString;
  userId: ObjectIdString;
  /** Integer 1–5 */
  rating: number;
  comment?: string;
  createdAt: Date;
  updatedAt?: Date;
}
