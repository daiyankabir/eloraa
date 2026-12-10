import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ProductPage } from './product-page'
import { createPageMetadata } from '@/lib/seo'

interface ProductPageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params
  const prisma = (await import('@/lib/prisma')).default
  const product = await prisma.product.findUnique({
    where: { slug, status: { in: ['PUBLISHED', 'UNAVAILABLE'] } },
    include: { images: true, category: true },
  })

  if (!product) {
    return {
      title: 'Product Not Found',
      robots: { index: false, follow: false },
    }
  }

  const description =
    product.description?.trim().replace(/\s+/g, ' ').slice(0, 160) ||
    `Shop ${product.name} from Eloraa, bringing German skincare and beauty products to Bangladesh.`

  return createPageMetadata({
    title: product.name,
    description,
    pathname: `/product/${product.slug}`,
    image: product.images[0]?.url,
  })
}

export default async function Page({ params }: ProductPageProps) {
  return <ProductPage params={params} />
}