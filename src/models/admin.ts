import type { Order, OrderStatus, UserProfile } from './account';
import type { Campaign, ProductStatus } from './catalog';

export interface DailyRevenuePoint {
  date: string;
  revenue: number;
  orders: number;
}

export interface LowStockVariant {
  id: string;
  sku?: string | null;
  size?: string | null;
  color?: string | null;
  stock: number;
  product: {
    id: string;
    name: string;
    slug: string;
  };
}

export interface TopSellingProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  soldCount: number;
  imageUrl?: string | null;
}

export interface AnalyticsOverview {
  kpis: {
    totalRevenue: number;
    totalOrders: number;
    totalCustomers: number;
    lowStockCount: number;
  };
  ordersByStatus: Record<string, number>;
  dailyRevenue30d: DailyRevenuePoint[];
  lowStockVariants: LowStockVariant[];
  topSellingProducts: TopSellingProduct[];
}

export interface AdminOrder extends Order {
  user?: {
    id: string;
    name: string;
    email: string;
    phone?: string | null;
  } | null;
}

export interface AdminPromotion {
  id: string;
  code: string;
  description?: string | null;
  discountType: 'PERCENT' | 'AMOUNT';
  discountPercent?: number | string | null;
  discountAmount?: number | null;
  minOrderAmount?: number | null;
  maxDiscountAmount?: number | null;
  appliesToAll: boolean;
  active: boolean;
  startsAt?: string | null;
  expiresAt?: string | null;
  maxUses?: number | null;
  usedCount: number;
  createdAt: string;
}

export interface AdminUser extends UserProfile {
  createdAt?: string;
  orders?: Array<{ id: string }>;
}

export interface AdminReview {
  id: string;
  rating: number;
  comment?: string | null;
  images?: string[] | null;
  isVerifiedPurchase: boolean;
  isHidden: boolean;
  createdAt: string;
  user: { id: string; name: string; email: string };
  product: { id: string; name: string; slug: string };
  variant?: { id: string; size?: string | null; color?: string | null } | null;
}

export interface CloudinarySignature {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  signature: string;
}

export interface ProductPayload {
  name: string;
  slug?: string;
  shortDescription?: string;
  description?: string;
  price: number;
  compareAtPrice?: number;
  status?: ProductStatus;
  isFeatured?: boolean;
  categoryId: string;
  brandId?: string;
  images?: Array<{
    url: string;
    altText?: string;
    sortOrder?: number;
    isPrimary?: boolean;
  }>;
  variants?: Array<{
    sku?: string;
    size?: string;
    color?: string;
    colorHex?: string;
    price?: number;
    stock?: number;
    imageUrl?: string;
  }>;
}

export interface PromotionPayload {
  code: string;
  description?: string;
  discountType: 'PERCENT' | 'AMOUNT';
  discountPercent?: number;
  discountAmount?: number;
  minOrderAmount?: number;
  maxDiscountAmount?: number;
  appliesToAll?: boolean;
  active?: boolean;
  startsAt?: string;
  expiresAt?: string;
  maxUses?: number;
}

export interface CampaignPayload {
  title: string;
  subtitle?: string;
  slug?: string;
  type?: 'HERO' | 'LOOKBOOK';
  imageUrl: string;
  ctaLabel?: string;
  ctaHref?: string;
  isActive?: boolean;
  sortOrder?: number;
}

export type AdminOrderStatus = OrderStatus;
export type AdminCampaign = Campaign;
