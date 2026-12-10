import { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/seo'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/admin',
        '/admin/',
        '/api/',
        '/account',
        '/account/',
        '/login',
        '/checkout',
        '/payment',
        '/payment/',
        '/order',
        '/order/',
        '/track',
        '/track/',
        '/cart',
        '/_next/',
        '/*.json$',
      ],
    },
    sitemap: new URL('/sitemap.xml', SITE_URL).href,
    host: SITE_URL.host,
  }
}