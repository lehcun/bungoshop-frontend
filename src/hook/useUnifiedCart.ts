'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  addServerCartItem,
  getServerCart,
  removeServerCartItem,
  updateServerCartQuantity,
} from '@/lib/api/catalog';
import { queryKeys } from '@/lib/query-keys';
import type { UnifiedCartItem } from '@/models/cart';
import { useCartDrawerStore } from '@/store/useCartDrawerStore';
import { useGuestCartStore } from '@/store/useGuestCartStore';

const FREE_SHIPPING_THRESHOLD = 1_000_000;

export interface AddToUnifiedCartInput {
  productId: string;
  variantId: string;
  slug: string;
  name: string;
  brandName?: string | null;
  imageUrl?: string | null;
  size?: string | null;
  color?: string | null;
  unitPrice: number;
  maxStock: number;
  quantity?: number;
  openDrawer?: boolean;
}

export function useUnifiedCart() {
  const queryClient = useQueryClient();
  const openDrawer = useCartDrawerStore((s) => s.open);
  const guest = useGuestCartStore();

  const serverCartQuery = useQuery({
    queryKey: queryKeys.cart.current,
    queryFn: getServerCart,
    retry: false,
    staleTime: 30_000,
  });

  const isAuthenticated = Boolean(serverCartQuery.data);

  const addServerMutation = useMutation({
    mutationFn: addServerCartItem,
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.cart.current, data);
    },
  });

  const updateServerMutation = useMutation({
    mutationFn: ({ id, quantity }: { id: string; quantity: number }) =>
      updateServerCartQuantity(id, quantity),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.cart.current, data);
    },
  });

  const removeServerMutation = useMutation({
    mutationFn: removeServerCartItem,
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.cart.current, data);
    },
  });

  const items: UnifiedCartItem[] = isAuthenticated
    ? (serverCartQuery.data?.items ?? []).map((item) => ({
        key: item.id,
        cartItemId: item.id,
        productId: item.productId,
        variantId: item.variantId ?? '',
        slug: item.product.slug,
        name: item.product.name,
        brandName: item.product.brandName,
        imageUrl: item.product.imageUrl,
        size: item.variant?.size,
        color: item.variant?.color,
        unitPrice: item.unitPrice,
        lineTotal: item.lineTotal,
        quantity: item.quantity,
        maxStock: item.maxStock,
      }))
    : guest.items.map((item) => ({
        key: item.variantId,
        productId: item.productId,
        variantId: item.variantId,
        slug: item.slug,
        name: item.name,
        brandName: item.brandName,
        imageUrl: item.imageUrl,
        size: item.size,
        color: item.color,
        unitPrice: item.unitPrice,
        lineTotal: item.unitPrice * item.quantity,
        quantity: item.quantity,
        maxStock: item.maxStock,
      }));

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + i.lineTotal, 0);
  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - subtotal,
  );

  const addItem = async (input: AddToUnifiedCartInput) => {
    const qty = Math.max(1, input.quantity ?? 1);
    if (isAuthenticated) {
      await addServerMutation.mutateAsync({
        productId: input.productId,
        variantId: input.variantId,
        quantity: qty,
      });
    } else {
      guest.addItem({
        productId: input.productId,
        variantId: input.variantId,
        slug: input.slug,
        name: input.name,
        brandName: input.brandName ?? undefined,
        imageUrl: input.imageUrl ?? undefined,
        size: input.size ?? undefined,
        color: input.color ?? undefined,
        unitPrice: input.unitPrice,
        maxStock: input.maxStock,
        quantity: qty,
      });
    }

    if (input.openDrawer !== false) {
      openDrawer();
    }
  };

  const updateQuantity = async (item: UnifiedCartItem, quantity: number) => {
    if (quantity <= 0) {
      return removeItem(item);
    }
    const clamped = Math.min(item.maxStock || quantity, quantity);
    if (isAuthenticated && item.cartItemId) {
      await updateServerMutation.mutateAsync({
        id: item.cartItemId,
        quantity: clamped,
      });
    } else {
      guest.updateQuantity(item.variantId, clamped);
    }
  };

  const removeItem = async (item: UnifiedCartItem) => {
    if (isAuthenticated && item.cartItemId) {
      await removeServerMutation.mutateAsync(item.cartItemId);
    } else {
      guest.removeItem(item.variantId);
    }
  };

  return {
    items,
    totalItems,
    subtotal,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    remainingForFreeShipping,
    isAuthenticated,
    isLoading: serverCartQuery.isLoading,
    isMutating:
      addServerMutation.isPending ||
      updateServerMutation.isPending ||
      removeServerMutation.isPending,
    addItem,
    updateQuantity,
    removeItem,
  };
}
