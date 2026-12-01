import type { Product } from './catalog';

export type Gender = 'MALE' | 'FEMALE' | 'OTHER';
export type Role = 'CUSTOMER' | 'ADMIN';
export type OrderStatus =
  | 'PENDING'
  | 'PAID'
  | 'SHIPPED'
  | 'COMPLETED'
  | 'CANCELED'
  | 'REFUNDED';
export type PaymentMethod = 'VNPay' | 'MOMO' | 'ATM' | 'COD';
export type PaymentStatus = 'PENDING' | 'SUCCEEDED' | 'FAILED' | 'REFUNDED';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: Role;
  status: string;
  avatarUrl?: string | null;
  bio?: string | null;
  dob?: string | null;
  gender?: Gender | null;
  preferredLocale?: string;
}

export interface Address {
  id: string;
  userId: string;
  label?: string | null;
  recipient: string;
  phone: string;
  line1: string;
  line2?: string | null;
  city: string;
  state?: string | null;
  postalCode?: string | null;
  country?: string;
  isDefault: boolean;
}

export interface OrderItem {
  id: string;
  productId: string;
  variantId?: string | null;
  productName: string;
  variantLabel?: string | null;
  imageUrl?: string | null;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface ShippingSnapshot {
  recipient?: string;
  phone?: string;
  line1?: string;
  line2?: string | null;
  city?: string;
  state?: string | null;
  country?: string;
}

export interface Order {
  id: string;
  orderCode: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod?: PaymentMethod | null;
  subtotalPrice: number;
  shippingFeePrice: number;
  discountPrice: number;
  totalPrice: number;
  promotionCode?: string | null;
  note?: string | null;
  canceledReason?: string | null;
  shippingSnapshot?: ShippingSnapshot | null;
  paidAt?: string | null;
  shippedAt?: string | null;
  completedAt?: string | null;
  canceledAt?: string | null;
  createdAt: string;
  items: OrderItem[];
}

export interface PromotionEvaluation {
  id: string;
  code: string;
  description?: string | null;
  discountType: 'PERCENT' | 'AMOUNT';
  discountAmount: number;
}

export interface FavouriteItem {
  id: string;
  productId: string;
  variantId?: string | null;
  product: Product;
}
