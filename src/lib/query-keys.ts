export const queryKeys = {
  products: {
    all: ['products'] as const,
    list: (params: Record<string, unknown>) => ['products', 'list', params] as const,
    detail: (slug: string) => ['products', 'detail', slug] as const,
    featured: (status?: string) => ['products', 'featured', status ?? 'ALL'] as const,
    suggest: (q: string) => ['products', 'suggest', q] as const,
  },
  categories: {
    all: ['categories'] as const,
  },
  brands: {
    all: ['brands'] as const,
  },
  campaigns: {
    all: ['campaigns'] as const,
  },
  cart: {
    current: ['cart'] as const,
  },
  orders: {
    myList: ['orders', 'my'] as const,
    detail: (id: string) => ['orders', 'detail', id] as const,
    adminList: (params: Record<string, unknown>) => ['admin', 'orders', params] as const,
  },
  user: {
    me: ['user', 'me'] as const,
    addresses: ['user', 'addresses'] as const,
    favourites: ['user', 'favourites'] as const,
  },
  admin: {
    analytics: ['admin', 'analytics'] as const,
    promotions: ['admin', 'promotions'] as const,
    users: (params: Record<string, unknown>) => ['admin', 'users', params] as const,
    reviews: (params: Record<string, unknown>) => ['admin', 'reviews', params] as const,
  },
} as const;
