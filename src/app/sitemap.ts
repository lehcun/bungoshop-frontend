import type { MetadataRoute } from 'next';

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || 'https://bungoshop.io.vn';
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/vi`, lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE_URL}/en`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/vi/shop`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/en/shop`, lastModified: now, changeFrequency: 'daily', priority: 0.8 },
  ];

  try {
    const res = await fetch(`${API_URL}/api/v1/products?limit=50`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return staticRoutes;
    const json = (await res.json()) as {
      data?: Array<{ slug: string; updatedAt?: string }>;
    };
    const productRoutes: MetadataRoute.Sitemap = (json.data ?? []).flatMap(
      (p) => [
        {
          url: `${SITE_URL}/vi/product/${p.slug}`,
          lastModified: p.updatedAt ? new Date(p.updatedAt) : now,
          changeFrequency: 'weekly',
          priority: 0.8,
        },
        {
          url: `${SITE_URL}/en/product/${p.slug}`,
          lastModified: p.updatedAt ? new Date(p.updatedAt) : now,
          changeFrequency: 'weekly',
          priority: 0.7,
        },
      ],
    );
    return [...staticRoutes, ...productRoutes];
  } catch {
    return staticRoutes;
  }
}
