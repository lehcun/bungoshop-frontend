export interface ServerCartItem {
  id: string;
  productId: string;
  variantId: string | null;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  inStock: boolean;
  maxStock: number;
  product: {
    id: string;
    name: string;
    slug: string;
    brandName?: string | null;
    imageUrl?: string | null;
  };
  variant: {
    id: string;
    sku?: string | null;
    size?: string | null;
    color?: string | null;
    colorHex?: string | null;
    stock: number;
  } | null;
}

export interface ServerCartResponse {
  items: ServerCartItem[];
  summary: {
    totalItems: number;
    subtotal: number;
    freeShippingThreshold: number;
    remainingForFreeShipping: number;
  };
}

export interface UnifiedCartItem {
  key: string;
  cartItemId?: string;
  productId: string;
  variantId: string;
  slug: string;
  name: string;
  brandName?: string | null;
  imageUrl?: string | null;
  size?: string | null;
  color?: string | null;
  unitPrice: number;
  lineTotal: number;
  quantity: number;
  maxStock: number;
}
