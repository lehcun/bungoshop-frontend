'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createAdminCampaign,
  createAdminProduct,
  createAdminPromotion,
  deleteAdminCampaign,
  deleteAdminProduct,
  deleteAdminPromotion,
  getAdminAnalytics,
  getAdminCampaigns,
  getAdminOrders,
  getAdminPromotions,
  getAdminReviews,
  getAdminUsers,
  toggleAdminReviewVisibility,
  updateAdminCampaign,
  updateAdminOrderStatus,
  updateAdminProduct,
  updateAdminPromotion,
  updateAdminUserStatus,
} from '@/lib/api/admin';
import { queryKeys } from '@/lib/query-keys';
import type {
  AdminOrderStatus,
  CampaignPayload,
  ProductPayload,
  PromotionPayload,
} from '@/models/admin';

export function useAdminAnalytics() {
  return useQuery({
    queryKey: queryKeys.admin.analytics,
    queryFn: getAdminAnalytics,
    staleTime: 30_000,
  });
}

export function useCreateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: ProductPayload) => createAdminProduct(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.products.all });
    },
  });
}

export function useUpdateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<ProductPayload>;
    }) => updateAdminProduct(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.products.all });
    },
  });
}

export function useDeleteProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteAdminProduct,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.products.all });
    },
  });
}

export function useAdminOrders(params?: {
  status?: AdminOrderStatus;
  search?: string;
  page?: number;
  limit?: number;
}) {
  return useQuery({
    queryKey: queryKeys.orders.adminList((params ?? {}) as Record<string, unknown>),
    queryFn: () => getAdminOrders(params),
  });
}

export function useUpdateOrderStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      status,
      canceledReason,
    }: {
      id: string;
      status: AdminOrderStatus;
      canceledReason?: string;
    }) => updateAdminOrderStatus(id, { status, canceledReason }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'orders'] });
      qc.invalidateQueries({ queryKey: queryKeys.admin.analytics });
    },
  });
}

export function useAdminPromotions() {
  return useQuery({
    queryKey: queryKeys.admin.promotions,
    queryFn: getAdminPromotions,
  });
}

export function useCreatePromotion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: PromotionPayload) => createAdminPromotion(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.admin.promotions });
    },
  });
}

export function useUpdatePromotion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<PromotionPayload>;
    }) => updateAdminPromotion(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.admin.promotions });
    },
  });
}

export function useDeletePromotion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteAdminPromotion,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.admin.promotions });
    },
  });
}

export function useAdminCampaigns() {
  return useQuery({
    queryKey: [...queryKeys.campaigns.all, 'admin'],
    queryFn: getAdminCampaigns,
  });
}

export function useCreateCampaign() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CampaignPayload) => createAdminCampaign(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.campaigns.all });
    },
  });
}

export function useUpdateCampaign() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<CampaignPayload>;
    }) => updateAdminCampaign(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.campaigns.all });
    },
  });
}

export function useDeleteCampaign() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteAdminCampaign,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.campaigns.all });
    },
  });
}

export function useAdminUsers() {
  return useQuery({
    queryKey: queryKeys.admin.users({}),
    queryFn: getAdminUsers,
  });
}

export function useUpdateUserStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: string;
      status: 'ACTIVE' | 'SUSPENDED' | 'UNVERIFIED' | 'DELETED';
    }) => updateAdminUserStatus(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'users'] });
    },
  });
}

export function useAdminReviews() {
  return useQuery({
    queryKey: queryKeys.admin.reviews({}),
    queryFn: getAdminReviews,
  });
}

export function useToggleReviewVisibility() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isHidden }: { id: string; isHidden: boolean }) =>
      toggleAdminReviewVisibility(id, isHidden),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'reviews'] });
    },
  });
}
