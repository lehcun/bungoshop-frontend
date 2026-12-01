'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  addFavourite,
  cancelMyOrder,
  createAddress,
  createProductReview,
  deleteAddress,
  getMyAddresses,
  getMyFavourites,
  getMyOrders,
  getOrderDetail,
  removeFavourite,
  reOrderById,
  updateAddress,
  updateMyProfile,
} from '@/lib/api/account';
import { queryKeys } from '@/lib/query-keys';
import type { OrderStatus } from '@/models/account';

export function useMyAddresses(enabled = true) {
  return useQuery({
    queryKey: queryKeys.user.addresses,
    queryFn: getMyAddresses,
    enabled,
  });
}

export function useCreateAddress() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createAddress,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.user.addresses });
    },
  });
}

export function useUpdateAddress() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Parameters<typeof updateAddress>[1];
    }) => updateAddress(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.user.addresses });
    },
  });
}

export function useDeleteAddress() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteAddress,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.user.addresses });
    },
  });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateMyProfile,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.user.me });
    },
  });
}

export function useMyOrders(params?: {
  status?: OrderStatus | 'all';
  search?: string;
}) {
  return useQuery({
    queryKey: [...queryKeys.orders.myList, params ?? {}],
    queryFn: () => getMyOrders(params),
  });
}

export function useOrderDetail(orderId: string | null) {
  return useQuery({
    queryKey: queryKeys.orders.detail(orderId ?? ''),
    queryFn: () => getOrderDetail(orderId as string),
    enabled: Boolean(orderId),
  });
}

export function useCancelOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ orderId, reason }: { orderId: string; reason?: string }) =>
      cancelMyOrder(orderId, reason),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.orders.myList });
    },
  });
}

export function useReOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: reOrderById,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.cart.current });
    },
  });
}

export function useCreateReview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createProductReview,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['reviews'] });
    },
  });
}

export function useMyFavourites() {
  return useQuery({
    queryKey: queryKeys.user.favourites,
    queryFn: getMyFavourites,
    retry: false,
    staleTime: 60_000,
  });
}

export function useToggleFavourite() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      productId,
      existingFavouriteId,
    }: {
      productId: string;
      existingFavouriteId?: string;
    }) => {
      if (existingFavouriteId) {
        await removeFavourite(existingFavouriteId);
        return { removed: true };
      }
      await addFavourite(productId);
      return { removed: false };
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.user.favourites });
    },
  });
}
