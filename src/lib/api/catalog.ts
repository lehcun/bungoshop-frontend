import type { ServerCartResponse } from '@/models/cart';
import type {
  ApiEnvelope,
  Brand,
  Campaign,
  Category,
  PaginationMeta,
  Product,
  ProductDetail,
  ProductQueryParams,
  ProductReviewsResponse,
  ProductSuggestion,
} from '@/models/catalog';
import { apiClient } from './client';

export async function getProducts(
  params: ProductQueryParams = {},
): Promise<{ data: Product[]; meta: PaginationMeta }> {
  const res = await apiClient.get<ApiEnvelope<Product[]>>('/products', {
    params,
  });
  return {
    data: res.data.data ?? [],
    meta: res.data.meta ?? {
      page: params.page ?? 1,
      limit: params.limit ?? 12,
      total: res.data.data?.length ?? 0,
      totalPages: 1,
    },
  };
}

export async function getProductSuggestions(
  q: string,
): Promise<ProductSuggestion[]> {
  if (!q.trim()) return [];
  const res = await apiClient.get<ApiEnvelope<ProductSuggestion[]>>(
    '/products/search/suggest',
    { params: { q } },
  );
  return res.data.data ?? [];
}

export async function getProductBySlug(slug: string): Promise<ProductDetail> {
  const res = await apiClient.get<ApiEnvelope<ProductDetail>>(
    `/products/slug/${encodeURIComponent(slug)}`,
  );
  return res.data.data;
}

export async function getCategories(): Promise<Category[]> {
  const res = await apiClient.get<ApiEnvelope<Category[]>>('/categories');
  return res.data.data ?? [];
}

export async function getBrands(): Promise<Brand[]> {
  const res = await apiClient.get<ApiEnvelope<Brand[]>>('/brands');
  return res.data.data ?? [];
}

export async function getCampaigns(
  type?: 'HERO' | 'LOOKBOOK',
): Promise<Campaign[]> {
  const res = await apiClient.get<ApiEnvelope<Campaign[]>>('/campaigns', {
    params: type ? { type } : undefined,
  });
  return res.data.data ?? [];
}

export async function getProductReviews(
  productId: string,
): Promise<ProductReviewsResponse> {
  const res = await apiClient.get<ApiEnvelope<ProductReviewsResponse>>(
    `/reviews/product/${encodeURIComponent(productId)}`,
  );
  return res.data.data;
}

export async function getServerCart(): Promise<ServerCartResponse | null> {
  try {
    const res = await apiClient.get<ApiEnvelope<ServerCartResponse>>('/cart/me');
    return res.data.data;
  } catch {
    return null;
  }
}

export async function addServerCartItem(payload: {
  productId: string;
  variantId: string;
  quantity: number;
}): Promise<ServerCartResponse> {
  const res = await apiClient.post<ApiEnvelope<ServerCartResponse>>(
    '/cart/add',
    payload,
  );
  return res.data.data;
}

export async function updateServerCartQuantity(
  cartItemId: string,
  quantity: number,
): Promise<ServerCartResponse> {
  const res = await apiClient.patch<ApiEnvelope<ServerCartResponse>>(
    `/cart/${encodeURIComponent(cartItemId)}`,
    { quantity },
  );
  return res.data.data;
}

export async function removeServerCartItem(
  cartItemId: string,
): Promise<ServerCartResponse> {
  const res = await apiClient.delete<ApiEnvelope<ServerCartResponse>>(
    `/cart/${encodeURIComponent(cartItemId)}`,
  );
  return res.data.data;
}
