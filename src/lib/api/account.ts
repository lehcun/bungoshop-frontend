import type {
  Address,
  FavouriteItem,
  Gender,
  Order,
  OrderStatus,
  PaymentMethod,
  PromotionEvaluation,
  UserProfile,
} from '@/models/account';
import type { ServerCartResponse } from '@/models/cart';
import type { ApiEnvelope } from '@/models/catalog';
import { apiClient } from './client';

// === AUTH ===
export async function loginUser(payload: { email: string; password: string }) {
  const res = await apiClient.post<ApiEnvelope<{ user: UserProfile }>>(
    '/auth/login',
    payload,
  );
  return res.data.data;
}

export async function loginAdmin(payload: { email: string; password: string }) {
  const res = await apiClient.post<ApiEnvelope<{ user: UserProfile }>>(
    '/auth/admin/login',
    payload,
  );
  return res.data.data;
}

export async function registerUser(payload: {
  name: string;
  email: string;
  password: string;
}) {
  const res = await apiClient.post<ApiEnvelope<{ message?: string }>>(
    '/auth/register',
    payload,
  );
  return res.data.data;
}

export async function verifyRegisterOtp(payload: {
  email: string;
  code: string;
}) {
  const res = await apiClient.post<ApiEnvelope<{ user: UserProfile }>>(
    '/auth/verify-register',
    payload,
  );
  return res.data.data;
}

export async function resendRegisterOtp(email: string) {
  const res = await apiClient.post<ApiEnvelope<{ message?: string }>>(
    '/auth/resend-otp',
    { email },
  );
  return res.data.data;
}

export async function sendForgotPasswordOtp(email: string) {
  const res = await apiClient.post<ApiEnvelope<{ message?: string }>>(
    '/auth/forgot-password/send-otp',
    { email },
  );
  return res.data.data;
}

export async function resetPasswordWithOtp(payload: {
  email: string;
  code: string;
  newPassword: string;
}) {
  const res = await apiClient.post<ApiEnvelope<{ message?: string }>>(
    '/auth/reset-password',
    payload,
  );
  return res.data.data;
}

export async function logoutUser() {
  await apiClient.get('/auth/logout');
}

// === USER & ADDRESSES ===
export async function getMe(): Promise<UserProfile | null> {
  try {
    const res = await apiClient.get<ApiEnvelope<{ user: UserProfile }>>(
      '/users/me',
    );
    return res.data.data?.user ?? null;
  } catch {
    return null;
  }
}

export async function updateMyProfile(payload: {
  name: string;
  gender?: Gender;
  dob?: string;
}) {
  const res = await apiClient.put<ApiEnvelope<UserProfile>>(
    '/users/me',
    payload,
  );
  return res.data.data;
}

export async function getMyAddresses(): Promise<Address[]> {
  const res = await apiClient.get<ApiEnvelope<Address[]>>('/users/address');
  return res.data.data ?? [];
}

export async function createAddress(payload: {
  recipient: string;
  phone: string;
  line1: string;
  city: string;
  label?: string;
  isDefault?: boolean;
}) {
  const res = await apiClient.post<ApiEnvelope<Address>>(
    '/users/address',
    payload,
  );
  return res.data.data;
}

export async function updateAddress(
  id: string,
  payload: {
    recipient?: string;
    phone?: string;
    line1?: string;
    city?: string;
    label?: string;
    isDefault?: boolean;
  },
) {
  const res = await apiClient.put<ApiEnvelope<Address>>(
    `/users/address/${encodeURIComponent(id)}`,
    payload,
  );
  return res.data.data;
}

export async function deleteAddress(id: string) {
  await apiClient.delete(`/users/address/${encodeURIComponent(id)}`);
}

// === CART MERGE ===
export async function mergeGuestCart(
  items: { productId: string; variantId: string; quantity: number }[],
): Promise<ServerCartResponse> {
  const res = await apiClient.post<ApiEnvelope<ServerCartResponse>>(
    '/cart/merge',
    { items },
  );
  return res.data.data;
}

// === CHECKOUT, PROMOTIONS & PAYMENTS ===
export async function validatePromotion(payload: {
  code: string;
  subtotal: number;
  productIds?: string[];
}): Promise<PromotionEvaluation> {
  const res = await apiClient.post<ApiEnvelope<PromotionEvaluation>>(
    '/promotions/validate',
    payload,
  );
  return res.data.data;
}

export async function checkoutOrder(payload: {
  paymentMethod: PaymentMethod;
  shippingAddressId: string;
  cartItemIds: string[];
  promotionCode?: string;
  note?: string;
}): Promise<Order> {
  const res = await apiClient.post<ApiEnvelope<Order>>(
    '/orders/checkout',
    payload,
  );
  return res.data.data;
}

export async function createVnpayUrl(orderId: string): Promise<string> {
  const res = await apiClient.post<ApiEnvelope<{ url: string }>>(
    '/payment/create',
    { orderId },
  );
  return res.data.data.url;
}

export async function createMomoUrl(orderId: string): Promise<string> {
  const res = await apiClient.post<ApiEnvelope<{ url: string }>>(
    '/payment/momo/create',
    { orderId },
  );
  return res.data.data.url;
}

// === ORDERS ===
export async function getMyOrders(params?: {
  status?: OrderStatus | 'all';
  search?: string;
}): Promise<Order[]> {
  const res = await apiClient.get<ApiEnvelope<Order[]>>('/orders/user/history', {
    params,
  });
  return res.data.data ?? [];
}

export async function getOrderDetail(orderId: string): Promise<Order> {
  const res = await apiClient.get<ApiEnvelope<Order>>(
    `/orders/${encodeURIComponent(orderId)}`,
  );
  return res.data.data;
}

export async function cancelMyOrder(orderId: string, reason?: string) {
  const res = await apiClient.post<ApiEnvelope<Order>>(
    `/orders/${encodeURIComponent(orderId)}/cancel`,
    { reason },
  );
  return res.data.data;
}

export async function reOrderById(orderId: string) {
  const res = await apiClient.post<
    ApiEnvelope<{ addedCount: number; totalItems: number }>
  >(`/orders/${encodeURIComponent(orderId)}/reorder`);
  return res.data.data;
}

// === REVIEWS ===
export async function createProductReview(payload: {
  productId: string;
  variantId?: string;
  rating: number;
  comment?: string;
  images?: string[];
}) {
  const res = await apiClient.post<ApiEnvelope<unknown>>('/reviews', payload);
  return res.data.data;
}

// === FAVOURITES ===
export async function getMyFavourites(): Promise<FavouriteItem[]> {
  try {
    const res = await apiClient.get<ApiEnvelope<FavouriteItem[]>>('/favourite');
    return res.data.data ?? [];
  } catch {
    return [];
  }
}

export async function addFavourite(productId: string) {
  const res = await apiClient.post<ApiEnvelope<FavouriteItem>>('/favourite', {
    productId,
  });
  return res.data.data;
}

export async function removeFavourite(favouriteId: string) {
  await apiClient.delete(`/favourite/${encodeURIComponent(favouriteId)}`);
}
