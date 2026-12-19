'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { formatBDT } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { ProductWithDetails } from '@/lib/products'
import { useCart } from '@/hooks/use-cart'
import type { StoreMode } from '@/lib/settings'
import { MessengerOrderLink } from '@/components/messenger-order-link'
import { SITE_URL } from '@/lib/seo'
import { DEFAULT_MESSENGER_PAGE_USERNAME } from '@/lib/messenger'

type ProductDetailProduct = Pick<
  ProductWithDetails,
  | 'id'
  | 'name'
  | 'slug'
  | 'brand'
  | 'description'
  | 'weightGrams'
  | 'expiryNote'
  | 'status'
> & {
  priceBDT?: ProductWithDetails['priceBDT']
  compareAtPriceBDT?: ProductWithDetails['compareAtPriceBDT']
  images: Pick<ProductWithDetails['images'][number], 'id' | 'url' | 'sortOrder'>[]
  category: Pick<ProductWithDetails['category'], 'name' | 'slug'>
}

export function ProductDetail({
  product,
  storeMode = 'ECOMMERCE',
  messengerPageUsername = DEFAULT_MESSENGER_PAGE_USERNAME,
  productUrl = new URL(`/product/${product.slug}`, SITE_URL).href,
}: {
  product: ProductDetailProduct
  storeMode?: StoreMode
  messengerPageUsername?: string
  productUrl?: string
}) {
  const [selectedImage, setSelectedImage] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [addedToCart, setAddedToCart] = useState(false)
  const { addItem } = useCart()
  const maxQuantity = 100

  const handleAddToCart = () => {
    if (product.priceBDT === undefined) return
    addItem({
      productId: product.id,
      name: product.name,
      priceBDT: product.priceBDT,
      image: mainImage,
      quantity,
      maxQuantity,
      slug: product.slug,
    })
    setAddedToCart(true)
    setTimeout(() => setAddedToCart(false), 2000)
  }

  const mainImage = product.images[selectedImage]?.url || '/placeholder-product.jpg'

  return (
    <article className="py-8 lg:py-12">
      <div className="container mx-auto px-4">
        {/* Breadcrumb */}
        <nav className="mb-6 flex items-center gap-2 text-sm text-muted-foreground" aria-label="Breadcrumb">
          <Link href="/" className="hover:underline">Home</Link>
          <span>/</span>
          <Link href="/shop" className="hover:underline">Shop</Link>
          <span>/</span>
          <Link href={`/shop?category=${product.category.slug}`} className="hover:underline">
            {product.category.name}
          </Link>
          <span>/</span>
          <span className="text-foreground truncate max-w-[200px]">{product.name}</span>
        </nav>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Image Gallery */}
          <div className="space-y-4">
            <div className="relative aspect-square rounded-xl overflow-hidden bg-muted">
              <Image
                src={mainImage}
                alt={product.name}
                fill
                className="object-cover"
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
            {product.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {product.images.map((image, index) => (
                  <button
                    key={image.id}
                    onClick={() => setSelectedImage(index)}
                    className={cn(
                      'relative h-20 w-20 flex-shrink-0 rounded-lg overflow-hidden border-2 transition-colors',
                      index === selectedImage ? 'border-primary' : 'border-transparent hover:border-muted-foreground/30'
                    )}
                    aria-label={`View image ${index + 1}`}
                    aria-current={index === selectedImage ? 'true' : 'false'}
                  >
                    <Image
                      src={image.url}
                      alt={`${product.name} - view ${index + 1}`}
                      fill
                      className="object-cover"
                      sizes="80px"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <p className="text-sm text-muted-foreground mb-1">{product.brand || 'Eloraa'}</p>
              <h1 className="font-display text-2xl lg:text-3xl font-semibold">{product.name}</h1>
            </div>

            {storeMode === 'ECOMMERCE' && product.priceBDT !== undefined && (
              <div className="flex items-baseline gap-3 flex-wrap">
                <span className="text-2xl lg:text-3xl font-bold text-foreground">{formatBDT(product.priceBDT)}</span>
                {product.compareAtPriceBDT && product.compareAtPriceBDT > product.priceBDT && (
                  <span className="text-lg text-muted-foreground line-through">
                    {formatBDT(product.compareAtPriceBDT)}
                  </span>
                )}
              </div>
            )}

            {/* Description */}
            {product.description && (
              <div className="prose prose-sage max-w-none">
                <p className="text-muted-foreground whitespace-pre-wrap">{product.description}</p>
              </div>
            )}

            {/* Details */}
            <div className="border-t border-b py-4 space-y-3">
              {product.weightGrams && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Weight</span>
                  <span>{product.weightGrams}g</span>
                </div>
              )}
              {product.expiryNote && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Shelf Life</span>
                  <span>{product.expiryNote}</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Category</span>
                <Link href={`/shop?category=${product.category.slug}`} className="text-primary hover:underline">
                  {product.category.name}
                </Link>
              </div>
            </div>

            {/* Quantity & Add to Cart */}
            {product.status === 'UNAVAILABLE' ? (
              <div className="pt-4 border-t">
                <div role="status" className="rounded-lg border border-yellow-200 bg-yellow-50 p-4 text-center dark:border-yellow-800 dark:bg-yellow-950">
                  <p className="font-medium text-yellow-950 dark:text-yellow-100">Currently unavailable</p>
                  <p className="mt-1 text-sm text-yellow-900 dark:text-yellow-200">This product cannot be ordered right now.</p>
                </div>
              </div>
            ) : storeMode === 'MESSENGER' ? (
              <div className="pt-4 border-t">
                <MessengerOrderLink
                  pageUsername={messengerPageUsername}
                  product={{
                    id: product.id,
                    name: product.name,
                    url: productUrl,
                  }}
                  className="btn btn-primary w-full"
                />
              </div>
            ) : (
              <div className="space-y-4 pt-4 border-t">
                <div>
                  <label htmlFor="quantity" className="block text-sm font-medium mb-2">Quantity</label>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center border border-input rounded-md">
                      <button
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="px-4 py-2 hover:bg-muted transition-colors"
                        aria-label="Decrease quantity"
                        disabled={quantity <= 1}
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                        </svg>
                      </button>
                      <input
                        id="quantity"
                        type="number"
                        value={quantity}
                        onChange={(e) => {
                          const val = parseInt(e.target.value) || 1
                          setQuantity(Math.min(Math.max(1, val), maxQuantity))
                        }}
                        min={1}
                        max={maxQuantity}
                        className="w-16 text-center border-x border-input bg-background focus:outline-none"
                        aria-label="Quantity"
                      />
                      <button
                        onClick={() => setQuantity(Math.min(maxQuantity, quantity + 1))}
                        className="px-4 py-2 hover:bg-muted transition-colors"
                        aria-label="Increase quantity"
                        disabled={quantity >= maxQuantity}
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                      </button>
                    </div>
                    <span className="text-sm text-muted-foreground">Max {maxQuantity} per order</span>
                  </div>
                </div>
                <Button
                  size="xl"
                  className="w-full"
                  onClick={handleAddToCart}
                  disabled={addedToCart}
                >
                  {addedToCart ? (
                    <>
                      <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Added to Cart
                    </>
                  ) : (
                    'Add to Cart'
                  )}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}