'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const MAX_RECENT = 12;

interface RecentlyViewedState {
  slugs: string[];
  addSlug: (slug: string) => void;
  clear: () => void;
}

export const useRecentlyViewedStore = create<RecentlyViewedState>()(
  persist(
    (set) => ({
      slugs: [],
      addSlug: (slug) =>
        set((state) => ({
          slugs: [slug, ...state.slugs.filter((s) => s !== slug)].slice(
            0,
            MAX_RECENT,
          ),
        })),
      clear: () => set({ slugs: [] }),
    }),
    { name: 'bungoshop-recently-viewed-v2' },
  ),
);
