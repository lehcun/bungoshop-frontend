'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface GuestCartItem {
  productId: string;
  variantId: string;
  slug: string;
  name: string;
  brandName?: string;
  imageUrl?: string;
  size?: string;
  color?: string;
  unitPrice: number;
  maxStock: number;
  quantity: number;
}

interface GuestCartState {
  items: GuestCartItem[];
  addItem: (item: Omit<GuestCartItem, 'quantity'> & { quantity?: number }) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  removeItem: (variantId: string) => void;
  clearCart: () => void;
  totalItems: () => number;
  subtotal: () => number;
}

export const useGuestCartStore = create<GuestCartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (incoming) => {
        const qtyToAdd = Math.max(1, incoming.quantity ?? 1);
        set((state) => {
          const idx = state.items.findIndex(
            (i) => i.variantId === incoming.variantId,
          );
          if (idx > -1) {
            const next = [...state.items];
            const current = next[idx];
            const clamped = Math.min(
              current.maxStock,
              current.quantity + qtyToAdd,
            );
            next[idx] = { ...current, quantity: clamped };
            return { items: next };
          }
          return {
            items: [
              ...state.items,
              {
                ...incoming,
                quantity: Math.min(incoming.maxStock, qtyToAdd),
              },
            ],
          };
        });
      },
      updateQuantity: (variantId, quantity) => {
        set((state) => {
          if (quantity <= 0) {
            return {
              items: state.items.filter((i) => i.variantId !== variantId),
            };
          }
          return {
            items: state.items.map((i) =>
              i.variantId === variantId
                ? { ...i, quantity: Math.min(i.maxStock, quantity) }
                : i,
            ),
          };
        });
      },
      removeItem: (variantId) =>
        set((state) => ({
          items: state.items.filter((i) => i.variantId !== variantId),
        })),
      clearCart: () => set({ items: [] }),
      totalItems: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
      subtotal: () =>
        get().items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0),
    }),
    { name: 'bungoshop-guest-cart-v2' },
  ),
);
