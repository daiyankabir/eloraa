'use client'

import { useState } from 'react'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { formatBDT } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Product, BatchProduct, PreorderBatch } from '@prisma/client'
import { cn } from '@/lib/utils'

interface ProductPageProps {
  params: Promise<{ slug: string }>
}

interface ProductWithRelations extends Product {
  images: { id: string; url: string; sortOrder: number }[]
  category: { name: string; slug: string }
  batchProducts: (BatchProduct & { batch: PreorderBatch })[]
}

async function getProduct(slug: string): Promise<ProductWithRelations | null> {
  const res = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL || ''}/api/product/${slug}`, {
    next: { revalidate: 60 },
  })
  if (!res.ok) return null
  return res.json()
}

export async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params
  const product = await getProduct(slug)

  if (!product || product.status !== 'PUBLISHED') {
    notFound()
  }

  const batchProduct = product.batchProducts[0]
  const batch = batchProduct?.batch
  const isBatchActive = batch && new Date(batch.openDate) <= new Date() && new Date(batch.closeDate) >= new Date()

  return <ProductDetail product={product} batch={batch} isBatchActive={isBatchActive} />
}

function ProductDetail({
  product,
  batch,
  isBatchActive,
}: {
  product: ProductWithRelations
  batch: PreorderBatch | null
  isBatchActive: boolean
}) {
  const [selectedImage, setSelectedImage] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [addedToCart, setAddedToCart] = useState(false)
  const router = useRouter()
  const maxQuantity = product.batchProducts[0]?.maxQuantity || 10

  const handleAddToCart = () => {
    if (!isBatchActive) return
    // Add to cart logic will be implemented with cart context
    setAddedToCart(true)
    setTimeout(() => setAddedToCart(false), 2000)
    router.refresh()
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

            <div className="flex items-baseline gap-3 flex-wrap">
              <span className="text-2xl lg:text-3xl font-bold text-foreground">{formatBDT(product.priceBDT)}</span>
              {product.compareAtPriceBDT && product.compareAtPriceBDT > product.priceBDT && (
                <span className="text-lg text-muted-foreground line-through">
                  {formatBDT(product.compareAtPriceBDT)}
                </span>
              )}
            </div>

            {/* Batch Info */}
            {batch && (
              <div className={cn('p-4 rounded-lg border', isBatchActive ? 'bg-sage-50 border-sage-200' : 'bg-muted/50 border-border')}>
                <div className="flex items-center gap-2 text-sm mb-2">
                  <svg className="w-4 h-4 text-sage-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="font-medium">{isBatchActive ? 'Active Pre-Order Batch' : 'Batch Closed'}</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  {batch.name} • {isBatchActive ? 'Closes' : 'Closed'} {new Date(batch.closeDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                </p>
                <p className="text-sm text-muted-foreground mt-1">{batch.estimatedDeliveryText}</p>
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
            {isBatchActive ? (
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
            ) : (
              <div className="pt-4 border-t">
                <div className="p-4 rounded-lg bg-muted/50 border border-border text-center">
                  <p className="text-muted-foreground mb-2">This batch is not currently accepting orders.</p>
                  <p className="text-sm text-muted-foreground">Check back when the next batch opens.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}