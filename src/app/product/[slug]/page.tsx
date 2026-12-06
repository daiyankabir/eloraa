import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ProductPage } from './product-page'

interface ProductPageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params
  const prisma = (await import('@/lib/prisma')).default
  const product = await prisma.product.findUnique({
    where: { slug },
    include: { images: true, category: true },
  })

  if (!product) return { title: 'Product Not Found' }

  return {
    title: product.name,
    description: product.description || `Buy ${product.name} from Eloraa - German skin care delivered to Bangladesh.`,
    openGraph: {
      title: product.name,
      description: product.description || '',
      images: product.images[0]?.url ? [product.images[0].url] : [],
      type: 'website',
    },
  }
}

export default async function Page({ params }: ProductPageProps) {
  return <ProductPage params={params} />
}