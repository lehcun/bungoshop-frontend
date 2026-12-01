import type { MetadataRoute } from 'next';

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || 'https://bungoshop.io.vn';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/vi', '/en', '/vi/shop', '/en/shop', '/vi/product/', '/en/product/'],
        disallow: [
          '/api/',
          '/vi/dashboard/',
          '/en/dashboard/',
          '/vi/user/',
          '/en/user/',
          '/vi/checkout/',
          '/en/checkout/',
          '/vi/admin/',
          '/en/admin/',
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
