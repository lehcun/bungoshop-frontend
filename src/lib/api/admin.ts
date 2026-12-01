import type {
  AdminCampaign,
  AdminOrder,
  AdminOrderStatus,
  AdminPromotion,
  AdminReview,
  AdminUser,
  AnalyticsOverview,
  CampaignPayload,
  CloudinarySignature,
  ProductPayload,
  PromotionPayload,
} from '@/models/admin';
import type { ApiEnvelope, PaginationMeta, Product } from '@/models/catalog';
import { apiClient } from './client';

// === ANALYTICS ===
export async function getAdminAnalytics(): Promise<AnalyticsOverview> {
  const res = await apiClient.get<ApiEnvelope<AnalyticsOverview>>(
    '/admin/analytics/overview',
  );
  return res.data.data;
}

// === PRODUCTS ===
export async function createAdminProduct(payload: ProductPayload) {
  const res = await apiClient.post<ApiEnvelope<Product>>('/products', payload);
  return res.data.data;
}

export async function updateAdminProduct(
  id: string,
  payload: Partial<ProductPayload>,
) {
  const res = await apiClient.patch<ApiEnvelope<Product>>(
    `/products/${encodeURIComponent(id)}`,
    payload,
  );
  return res.data.data;
}

export async function deleteAdminProduct(id: string) {
  await apiClient.delete(`/products/${encodeURIComponent(id)}`);
}

// === ORDERS ===
export async function getAdminOrders(params?: {
  status?: AdminOrderStatus;
  search?: string;
  page?: number;
  limit?: number;
}): Promise<{ data: AdminOrder[]; meta: PaginationMeta }> {
  const res = await apiClient.get<ApiEnvelope<AdminOrder[]>>('/orders', {
    params,
  });
  return {
    data: res.data.data ?? [],
    meta: res.data.meta ?? {
      page: params?.page ?? 1,
      limit: params?.limit ?? 20,
      total: res.data.data?.length ?? 0,
      totalPages: 1,
    },
  };
}

export async function updateAdminOrderStatus(
  id: string,
  payload: { status: AdminOrderStatus; canceledReason?: string },
) {
  const res = await apiClient.patch<ApiEnvelope<AdminOrder>>(
    `/orders/${encodeURIComponent(id)}/status`,
    payload,
  );
  return res.data.data;
}

// === PROMOTIONS ===
export async function getAdminPromotions(): Promise<AdminPromotion[]> {
  const res = await apiClient.get<ApiEnvelope<AdminPromotion[]>>('/promotions');
  return res.data.data ?? [];
}

export async function createAdminPromotion(payload: PromotionPayload) {
  const res = await apiClient.post<ApiEnvelope<AdminPromotion>>(
    '/promotions',
    payload,
  );
  return res.data.data;
}

export async function updateAdminPromotion(
  id: string,
  payload: Partial<PromotionPayload>,
) {
  const res = await apiClient.patch<ApiEnvelope<AdminPromotion>>(
    `/promotions/${encodeURIComponent(id)}`,
    payload,
  );
  return res.data.data;
}

export async function deleteAdminPromotion(id: string) {
  await apiClient.delete(`/promotions/${encodeURIComponent(id)}`);
}

// === CAMPAIGNS ===
export async function getAdminCampaigns(): Promise<AdminCampaign[]> {
  const res = await apiClient.get<ApiEnvelope<AdminCampaign[]>>(
    '/campaigns/admin',
  );
  return res.data.data ?? [];
}

export async function createAdminCampaign(payload: CampaignPayload) {
  const res = await apiClient.post<ApiEnvelope<AdminCampaign>>(
    '/campaigns',
    payload,
  );
  return res.data.data;
}

export async function updateAdminCampaign(
  id: string,
  payload: Partial<CampaignPayload>,
) {
  const res = await apiClient.patch<ApiEnvelope<AdminCampaign>>(
    `/campaigns/${encodeURIComponent(id)}`,
    payload,
  );
  return res.data.data;
}

export async function deleteAdminCampaign(id: string) {
  await apiClient.delete(`/campaigns/${encodeURIComponent(id)}`);
}

// === USERS ===
export async function getAdminUsers(): Promise<AdminUser[]> {
  const res = await apiClient.get<ApiEnvelope<AdminUser[]>>('/users');
  return res.data.data ?? [];
}

export async function updateAdminUserStatus(
  id: string,
  status: 'ACTIVE' | 'SUSPENDED' | 'UNVERIFIED' | 'DELETED',
) {
  const res = await apiClient.patch<ApiEnvelope<AdminUser>>(
    `/users/${encodeURIComponent(id)}/status`,
    { status },
  );
  return res.data.data;
}

// === REVIEWS ===
export async function getAdminReviews(): Promise<AdminReview[]> {
  const res = await apiClient.get<ApiEnvelope<AdminReview[]>>('/reviews/admin');
  return res.data.data ?? [];
}

export async function toggleAdminReviewVisibility(
  id: string,
  isHidden: boolean,
) {
  const res = await apiClient.patch<ApiEnvelope<AdminReview>>(
    `/reviews/${encodeURIComponent(id)}/visibility`,
    { isHidden },
  );
  return res.data.data;
}

// === CLOUDINARY SIGNED UPLOAD ===
export async function uploadImageToCloudinary(
  file: File,
  folder = 'bungoshop',
): Promise<string> {
  const sigRes = await apiClient.post<ApiEnvelope<CloudinarySignature>>(
    '/upload/signature',
    { folder },
  );
  const sig = sigRes.data.data;

  const formData = new FormData();
  formData.append('file', file);
  formData.append('api_key', sig.apiKey);
  formData.append('timestamp', String(sig.timestamp));
  formData.append('signature', sig.signature);
  formData.append('folder', sig.folder);

  const uploadRes = await fetch(
    `https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`,
    {
      method: 'POST',
      body: formData,
    },
  );

  if (!uploadRes.ok) {
    throw new Error('Cloudinary upload failed');
  }

  const json = (await uploadRes.json()) as { secure_url?: string };
  if (!json.secure_url) {
    throw new Error('Missing secure_url from Cloudinary');
  }
  return json.secure_url;
}
