'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getMe,
  loginAdmin,
  loginUser,
  logoutUser,
  mergeGuestCart,
  verifyRegisterOtp,
} from '@/lib/api/account';
import { queryKeys } from '@/lib/query-keys';
import { useGuestCartStore } from '@/store/useGuestCartStore';

export function useMe() {
  return useQuery({
    queryKey: queryKeys.user.me,
    queryFn: getMe,
    retry: false,
    staleTime: 60_000,
  });
}

export function useSyncGuestCart() {
  const queryClient = useQueryClient();

  return async () => {
    const guestItems = useGuestCartStore.getState().items;
    if (guestItems.length > 0) {
      try {
        await mergeGuestCart(
          guestItems.map((i) => ({
            productId: i.productId,
            variantId: i.variantId,
            quantity: i.quantity,
          })),
        );
        useGuestCartStore.getState().clearCart();
      } catch {
        // Keep guest items if merge temporarily fails
      }
    }
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.cart.current }),
      queryClient.invalidateQueries({ queryKey: queryKeys.user.me }),
      queryClient.invalidateQueries({ queryKey: queryKeys.user.favourites }),
    ]);
  };
}

export function useLoginMutation() {
  const syncGuestCart = useSyncGuestCart();
  return useMutation({
    mutationFn: loginUser,
    onSuccess: async () => {
      await syncGuestCart();
    },
  });
}

export function useAdminLoginMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: loginAdmin,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.user.me });
    },
  });
}

export function useVerifyRegisterMutation() {
  const syncGuestCart = useSyncGuestCart();
  return useMutation({
    mutationFn: verifyRegisterOtp,
    onSuccess: async () => {
      await syncGuestCart();
    },
  });
}

export function useLogoutMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: logoutUser,
    onSuccess: () => {
      queryClient.setQueryData(queryKeys.user.me, null);
      queryClient.setQueryData(queryKeys.cart.current, null);
      queryClient.setQueryData(queryKeys.user.favourites, []);
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.myList });
    },
  });
}
