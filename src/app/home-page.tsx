import prisma from '@/lib/prisma'
import { getBrandSettings, getPaymentSettings } from '@/lib/settings'
import { formatBDT } from '@/lib/utils'
import Link from 'next/link'
import { ProductCard } from '@/components/product-card'
import { CategoryCard } from '@/components/category-card'

export const dynamic = 'force-dynamic'

async function safeQuery<T>(query: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await query()
  } catch (error) {
    console.warn('[HomePage] Database query failed, using fallback:', error)
    return fallback
  }
}

async function getActiveBatch() {
  return safeQuery(async () => {
    const now = new Date()
    return prisma.preorderBatch.findFirst({
      where: {
        isActive: true,
        openDate: { lte: now },
        closeDate: { gte: now },
      },
      include: {
        batchProducts: {
          include: {
            product: {
              include: { images: { orderBy: { sortOrder: 'asc' }, take: 1 } },
            },
          },
        },
      },
    })
  }, null)
}

async function getFeaturedProducts() {
  return safeQuery(async () => {
    const batch = await getActiveBatch()
    if (!batch) return []

    const productIds = batch.batchProducts.map((bp) => bp.productId)
    return prisma.product.findMany({
      where: {
        id: { in: productIds },
        status: 'PUBLISHED',
      },
      include: { images: { orderBy: { sortOrder: 'asc' }, take: 1 } },
      take: 8,
    })
  }, [])
}

async function getCategories() {
  return safeQuery(async () => {
    return prisma.category.findMany({
      include: {
        _count: { select: { products: true } },
      },
      orderBy: { name: 'asc' },
    })
  }, [])
}

export async function HomePage() {
  const [brand, payment, batch, featuredProducts, categories] = await Promise.all([
    getBrandSettings(),
    getPaymentSettings(),
    getActiveBatch(),
    getFeaturedProducts(),
    getCategories(),
  ])

  const isBatchOpen = batch && new Date(batch.openDate) <= new Date() && new Date(batch.closeDate) >= new Date()

  return (
    <main className="flex-1">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-sage-50 to-background py-20 lg:py-32">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="font-display text-4xl lg:text-5xl xl:text-6xl font-semibold tracking-tight text-foreground mb-6 animate-in slide-up">
              {brand.name}
            </h1>
            <p className="text-lg lg:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto animate-in slide-up" style={{ animationDelay: '100ms' }}>
              {brand.tagline}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-in slide-up" style={{ animationDelay: '200ms' }}>
              <Link
                href="/shop"
                className="btn btn-primary btn-xl"
              >
                Shop Now
              </Link>
              <Link
                href="/about"
                className="btn btn-outline btn-xl"
              >
                How It Works
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Active Batch Banner */}
      {batch && (
        <section className="bg-sage-100 border-y border-sage-200 py-4">
          <div className="container mx-auto px-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-sage-500 flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <h2 className="font-medium text-sage-900">{batch.name}</h2>
                  <p className="text-sm text-sage-700">{batch.estimatedDeliveryText}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm text-sage-700">
                  Closes: <span className="font-medium">{new Date(batch.closeDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                </span>
                {isBatchOpen && (
                  <Link href="/shop" className="btn btn-sm bg-sage-600 text-white hover:bg-sage-700">
                    Shop This Batch
                  </Link>
                )}
                {!isBatchOpen && (
                  <span className="text-sm text-sage-600 font-medium">Pre-orders closed</span>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Featured Products */}
      {featuredProducts.length > 0 && (
        <section className="py-16 lg:py-24">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="font-display text-2xl lg:text-3xl font-semibold">Featured Products</h2>
                <p className="text-muted-foreground mt-1">From the current pre-order batch</p>
              </div>
              <Link href="/shop" className="text-sm font-medium text-primary hover:underline">
                View All →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Categories */}
      {categories.length > 0 && (
        <section className="py-16 lg:py-24 bg-muted/30">
          <div className="container mx-auto px-4">
            <h2 className="font-display text-2xl lg:text-3xl font-semibold text-center mb-12">Shop by Category</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 max-w-5xl mx-auto">
              {categories.map((category) => (
                <CategoryCard key={category.id} category={category} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Trust Signals */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto text-center">
            <div className="p-6">
              <div className="w-14 h-14 rounded-full bg-sage-100 flex items-center justify-center mx-auto mb-4">
                <svg className="w-7 h-7 text-sage-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h3 className="font-semibold mb-2">Authentic Products</h3>
              <p className="text-sm text-muted-foreground">Sourced directly from authorized German distributors</p>
            </div>
            <div className="p-6">
              <div className="w-14 h-14 rounded-full bg-sage-100 flex items-center justify-center mx-auto mb-4">
                <svg className="w-7 h-7 text-sage-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                </svg>
              </div>
              <h3 className="font-semibold mb-2">Pre-Order Model</h3>
              <p className="text-sm text-muted-foreground">Order now, we consolidate and ship from Germany</p>
            </div>
            <div className="p-6">
              <div className="w-14 h-14 rounded-full bg-sage-100 flex items-center justify-center mx-auto mb-4">
                <svg className="w-7 h-7 text-sage-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="font-semibold mb-2">Local Support</h3>
              <p className="text-sm text-muted-foreground">Customer service in Bangladesh, payments in BDT</p>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter / CTA */}
      <section className="py-16 lg:py-24 bg-sage-900 text-white">
        <div className="container mx-auto px-4 text-center max-w-2xl">
          <h2 className="font-display text-2xl lg:text-3xl font-semibold mb-4">Stay Updated</h2>
          <p className="text-sage-200 mb-6">Get notified when new batches open and exclusive offers.</p>
          <form className="flex flex-col sm:flex-row gap-3 justify-center" action="/newsletter" method="POST">
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              className="flex-1 px-4 py-3 rounded-md bg-white/10 border border-white/20 text-white placeholder:text-sage-300 focus:outline-none focus:ring-2 focus:ring-sage-400"
              required
            />
            <button type="submit" className="btn btn-primary whitespace-nowrap">
              Subscribe
            </button>
          </form>
          <p className="text-xs text-sage-400 mt-4">No spam. Unsubscribe anytime.</p>
        </div>
      </section>
    </main>
  )
}