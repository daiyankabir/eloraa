import { MetadataRoute } from 'next'
import prisma from '@/lib/prisma'
import { SITE_URL } from '@/lib/seo'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = [
    { url: new URL('/', SITE_URL).href, changeFrequency: 'daily', priority: 1 },
    { url: new URL('/shop', SITE_URL).href, changeFrequency: 'daily', priority: 0.9 },
    { url: new URL('/about', SITE_URL).href, changeFrequency: 'monthly', priority: 0.7 },
    { url: new URL('/how-it-works', SITE_URL).href, changeFrequency: 'monthly', priority: 0.7 },
    { url: new URL('/shipping', SITE_URL).href, changeFrequency: 'monthly', priority: 0.6 },
    { url: new URL('/refund-policy', SITE_URL).href, changeFrequency: 'monthly', priority: 0.6 },
    { url: new URL('/privacy', SITE_URL).href, changeFrequency: 'monthly', priority: 0.5 },
    { url: new URL('/contact', SITE_URL).href, changeFrequency: 'monthly', priority: 0.6 },
  ]

  const products = await prisma.product.findMany({
    where: { status: { in: ['PUBLISHED', 'UNAVAILABLE'] } },
    select: {
      slug: true,
      updatedAt: true,
      images: {
        select: { url: true },
        orderBy: { sortOrder: 'asc' },
      },
    },
  })

  const productPages: MetadataRoute.Sitemap = products.map((product) => ({
    url: new URL(`/product/${product.slug}`, SITE_URL).href,
    lastModified: product.updatedAt,
    changeFrequency: 'weekly',
    priority: 0.8,
    images: product.images.map((image) => image.url),
  }))

  return [...staticPages, ...productPages]
}