import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://eloraa.com'

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/admin/',
        '/api/',
        '/account/',
        '/checkout',
        '/payment/',
        '/order/',
        '/track/',
        '/cart',
        '/api/',
        '/_next/',
        '/*.json$',
      ],
    },
    sitemap: `${process.env.NEXT_PUBLIC_SITE_URL || 'https://eloraa.com'}/sitemap.xml`,
    host: baseUrl,
  }
}