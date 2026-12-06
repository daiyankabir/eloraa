import { notFound } from 'next/navigation'
import { getProductBySlug } from '@/lib/products'
import { ProductDetail } from './product-detail'

interface ProductPageProps {
  params: Promise<{ slug: string }>
}

export async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params
  const product = await getProductBySlug(slug)

  if (!product || !['PUBLISHED', 'UNAVAILABLE'].includes(product.status)) {
    notFound()
  }

  return <ProductDetail product={product} />
}
