import { formatBDT } from '@/lib/utils'
import Link from 'next/link'
import Image from 'next/image'
import type { Product } from '@prisma/client'

interface ProductCardProps {
  product: Pick<Product, 'name' | 'slug' | 'priceBDT' | 'compareAtPriceBDT' | 'status'> & {
    images: { url: string }[]
  }
}

export function ProductCard({ product }: ProductCardProps) {
  const imageUrl = product.images[0]?.url || '/placeholder-product.jpg'
  const hasComparePrice = product.compareAtPriceBDT && product.compareAtPriceBDT > product.priceBDT

  return (
    <article className="group bg-card rounded-xl border border-border overflow-hidden transition-shadow hover:shadow-lg">
      <Link href={`/product/${product.slug}`} className="block" aria-label={`View ${product.name}`}>
        <div className="relative aspect-square bg-muted overflow-hidden">
          <Image
            src={imageUrl}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
          {hasComparePrice && (
            <span className="absolute top-3 left-3 bg-sage-600 text-white text-xs font-medium px-2 py-1 rounded">
              Save {Math.round(((product.compareAtPriceBDT! - product.priceBDT) / product.compareAtPriceBDT!) * 100)}%
            </span>
          )}
          {product.status === 'UNAVAILABLE' && (
            <span className="absolute top-3 right-3 rounded bg-yellow-100 px-2 py-1 text-xs font-medium text-yellow-900">
              Currently unavailable
            </span>
          )}
        </div>
        <div className="p-4">
          <h3 className="font-medium text-sm line-clamp-2 mb-2 group-hover:text-primary transition-colors">
            {product.name}
          </h3>
          <div className="flex items-baseline gap-2">
            <span className="font-semibold text-foreground">{formatBDT(product.priceBDT)}</span>
            {hasComparePrice && (
              <span className="text-sm text-muted-foreground line-through">
                {formatBDT(product.compareAtPriceBDT!)}
              </span>
            )}
          </div>
        </div>
      </Link>
    </article>
  )
}