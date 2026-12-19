import { formatBDT } from '@/lib/utils'
import Link from 'next/link'
import Image from 'next/image'
import type { Product } from '@prisma/client'
import { SITE_URL } from '@/lib/seo'
import type { StoreMode } from '@/lib/settings'
import { MessengerOrderLink } from '@/components/messenger-order-link'
import { DEFAULT_MESSENGER_PAGE_USERNAME } from '@/lib/messenger'

interface ProductCardProps {
  product: Pick<Product, 'id' | 'name' | 'slug' | 'status'> &
    Partial<Pick<Product, 'priceBDT' | 'compareAtPriceBDT'>> & {
    images: { url: string }[]
  }
  storeMode?: StoreMode
  messengerPageUsername?: string
}

export function ProductCard({
  product,
  storeMode = 'ECOMMERCE',
  messengerPageUsername = DEFAULT_MESSENGER_PAGE_USERNAME,
}: ProductCardProps) {
  const imageUrl = product.images[0]?.url || '/placeholder-product.jpg'
  const hasPrice = storeMode === 'ECOMMERCE' && product.priceBDT !== undefined
  const hasComparePrice = hasPrice &&
    product.compareAtPriceBDT !== undefined &&
    product.compareAtPriceBDT !== null &&
    product.compareAtPriceBDT > product.priceBDT!
  const productUrl = new URL(`/product/${product.slug}`, SITE_URL).href

  return (
    <article className="group overflow-hidden rounded-xl border border-border bg-card transition-shadow hover:shadow-md">
      <Link href={`/product/${product.slug}`} className="block" aria-label={`View ${product.name}`}>
        <div className="relative aspect-square bg-muted overflow-hidden">
          <Image
            src={imageUrl}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-[1.02] motion-reduce:transform-none"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
          {hasPrice && hasComparePrice && (
            <span className="absolute left-3 top-3 rounded bg-primary px-2 py-1 text-xs font-medium text-primary-foreground">
              Save {Math.round(((product.compareAtPriceBDT! - product.priceBDT!) / product.compareAtPriceBDT!) * 100)}%
            </span>
          )}
          {product.status === 'UNAVAILABLE' && (
            <span className="absolute right-3 top-3 rounded bg-yellow-100 px-2 py-1 text-xs font-medium text-yellow-900 dark:bg-yellow-950 dark:text-yellow-100">
              Currently unavailable
            </span>
          )}
        </div>
        <div className="p-4">
          <h3 className="font-medium text-sm line-clamp-2 mb-2 group-hover:text-primary transition-colors">
            {product.name}
          </h3>
          {hasPrice && (
            <div className="flex items-baseline gap-2">
              <span className="font-semibold text-foreground">{formatBDT(product.priceBDT!)}</span>
              {hasComparePrice && (
                <span className="text-sm text-muted-foreground line-through">
                  {formatBDT(product.compareAtPriceBDT!)}
                </span>
              )}
            </div>
          )}
        </div>
      </Link>
      {storeMode === 'MESSENGER' && (
        <div className="px-4 pb-4">
          <MessengerOrderLink
            pageUsername={messengerPageUsername}
            product={{
              id: product.id,
              name: product.name,
              url: productUrl,
            }}
            className="btn btn-outline btn-sm w-full"
          />
        </div>
      )}
    </article>
  )
}