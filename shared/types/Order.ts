import type { ObjectIdString } from './User.js';

export type OrderStatus = 'pending' | 'paid' | 'failed';

export interface OrderBookItem {
  bookId: ObjectIdString;
  downloadCount: number;
  downloadLimit: number;
}

export interface Order {
  _id: ObjectIdString;
  userId: ObjectIdString;
  books: OrderBookItem[];
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  /** Total in paise */
  totalAmount: number;
  status: OrderStatus;
  createdAt: Date;
  updatedAt?: Date;
}
