export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiEnvelope<T> {
  success: true;
  data: T;
  message: string;
  meta?: PaginationMeta;
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  logoUrl?: string | null;
  isFeatured?: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  iconUrl?: string | null;
  imageUrl?: string | null;
  sortOrder?: number;
}

export interface ProductImage {
  id: string;
  url: string;
  altText?: string | null;
  sortOrder: number;
  isPrimary: boolean;
}

export interface ProductVariant {
  id: string;
  sku?: string | null;
  size?: string | null;
  color?: string | null;
  colorHex?: string | null;
  price?: number | null;
  stock: number;
  imageUrl?: string | null;
}

export type ProductStatus = 'NEW' | 'HOT' | 'BEST';

export interface Product {
  id: string;
  name: string;
  slug: string;
  shortDescription?: string | null;
  description?: string | null;
  price: number;
  compareAtPrice?: number | null;
  status?: ProductStatus | null;
  isFeatured?: boolean;
  soldCount?: number;
  ratingAvg?: number | string;
  ratingCount?: number;
  category?: Pick<Category, 'id' | 'name' | 'slug'> | null;
  brand?: Pick<Brand, 'id' | 'name' | 'slug' | 'logoUrl'> | null;
  images: ProductImage[];
  variants: ProductVariant[];
}

export interface ProductDetail extends Product {
  relatedProducts: Product[];
}

export interface ProductSuggestion {
  id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice?: number | null;
  status?: ProductStatus | null;
  brandName?: string | null;
  imageUrl?: string | null;
}

export interface Campaign {
  id: string;
  title: string;
  subtitle?: string | null;
  slug: string;
  type: 'HERO' | 'LOOKBOOK';
  imageUrl: string;
  ctaLabel?: string | null;
  ctaHref?: string | null;
  isActive: boolean;
  sortOrder: number;
}

export interface ProductReview {
  id: string;
  rating: number;
  comment?: string | null;
  images?: string[] | null;
  isVerifiedPurchase: boolean;
  createdAt: string;
  user: {
    id: string;
    name: string;
    avatarUrl?: string | null;
  };
  variant?: {
    id: string;
    size?: string | null;
    color?: string | null;
  } | null;
}

export interface ProductReviewsResponse {
  items: ProductReview[];
  summary: {
    total: number;
    average: number;
    breakdown: Record<number, number>;
  };
}

export interface ProductQueryParams {
  q?: string;
  category?: string;
  brand?: string;
  size?: string;
  color?: string;
  minPrice?: number;
  maxPrice?: number;
  status?: ProductStatus;
  isFeatured?: boolean;
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'bestselling';
  page?: number;
  limit?: number;
}
