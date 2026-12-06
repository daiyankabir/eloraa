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

  const now = new Date()
  const activeBatchProduct = product.batchProducts.find(({ batch }) =>
    batch.isActive && batch.openDate <= now && batch.closeDate >= now
  )
  const batchProduct = activeBatchProduct ?? product.batchProducts[0] ?? null

  return (
    <ProductDetail
      product={product}
      batch={batchProduct?.batch ?? null}
      isBatchActive={Boolean(activeBatchProduct)}
      maxQuantity={batchProduct?.maxQuantity ?? 10}
    />
  )
}
