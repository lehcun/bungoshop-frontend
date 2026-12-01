'use client';

import { useQuery } from '@tanstack/react-query';
import {
  getBrands,
  getCampaigns,
  getCategories,
  getProductBySlug,
  getProductReviews,
  getProducts,
  getProductSuggestions,
} from '@/lib/api/catalog';
import { queryKeys } from '@/lib/query-keys';
import type { ProductQueryParams } from '@/models/catalog';

export function useProducts(params: ProductQueryParams = {}) {
  return useQuery({
    queryKey: queryKeys.products.list(params as Record<string, unknown>),
    queryFn: () => getProducts(params),
    staleTime: 60_000,
  });
}

export function useProductSuggestions(q: string) {
  return useQuery({
    queryKey: queryKeys.products.suggest(q),
    queryFn: () => getProductSuggestions(q),
    enabled: q.trim().length >= 2,
    staleTime: 30_000,
  });
}

export function useProductDetail(slug: string) {
  return useQuery({
    queryKey: queryKeys.products.detail(slug),
    queryFn: () => getProductBySlug(slug),
    enabled: Boolean(slug),
    staleTime: 60_000,
  });
}

export function useCategories() {
  return useQuery({
    queryKey: queryKeys.categories.all,
    queryFn: getCategories,
    staleTime: 5 * 60_000,
  });
}

export function useBrands() {
  return useQuery({
    queryKey: queryKeys.brands.all,
    queryFn: getBrands,
    staleTime: 5 * 60_000,
  });
}

export function useCampaigns(type?: 'HERO' | 'LOOKBOOK') {
  return useQuery({
    queryKey: [...queryKeys.campaigns.all, type ?? 'ALL'],
    queryFn: () => getCampaigns(type),
    staleTime: 5 * 60_000,
  });
}

export function useProductReviews(productId: string) {
  return useQuery({
    queryKey: ['reviews', 'product', productId],
    queryFn: () => getProductReviews(productId),
    enabled: Boolean(productId),
    staleTime: 60_000,
  });
}
