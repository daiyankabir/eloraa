import prisma from '@/lib/prisma'
import { getBrandSettings } from '@/lib/settings'
import Link from 'next/link'
import Image from 'next/image'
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
        status: { in: ['PUBLISHED', 'UNAVAILABLE'] },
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
  const [brand, featuredProducts, categories] = await Promise.all([
    getBrandSettings(),
    getFeaturedProducts(),
    getCategories(),
  ])

  return (
    <main className="flex-1">
      {/* Hero Section */}
      <section
        data-testid="home-hero"
        className="group relative isolate flex min-h-[calc(100svh-4rem)] items-center overflow-hidden bg-sage-950 md:min-h-[calc(100svh-6rem)]"
      >
        <Image
          src="/images/eloraa-hero.jpg"
          alt="Eloraa skincare and beauty products arranged around the brand"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center transition-transform duration-700 group-hover:scale-[1.02]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/35 to-black/15" />
        <div className="container relative z-10 mx-auto px-4 py-12 sm:py-16">
          <div
            data-testid="home-hero-content"
            className="max-w-xl rounded-2xl border border-white/25 bg-black/25 p-6 text-center text-white shadow-2xl backdrop-blur-sm transition-colors duration-500 hover:bg-black/35 sm:p-10 lg:text-left"
          >
            <h1 className="mb-6 font-display text-4xl font-semibold tracking-tight sm:text-5xl xl:text-6xl">
              {brand.name}
            </h1>
            <p className="mb-8 font-display text-lg tracking-wide text-white/90 sm:text-xl">
              Skincare • Beauty • Self-care
            </p>
            <div className="flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
              <Link
                href="/shop"
                className="inline-flex min-h-12 items-center justify-center rounded-md bg-white px-6 py-3 font-medium text-sage-950 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:bg-sage-100 hover:shadow-lg"
              >
                Shop Now
              </Link>
              <Link
                href="/about"
                className="inline-flex min-h-12 items-center justify-center rounded-md border border-white/70 bg-white/10 px-6 py-3 font-medium text-white backdrop-blur-sm transition duration-300 hover:-translate-y-0.5 hover:bg-white/20 hover:shadow-lg"
              >
                How It Works
              </Link>
            </div>
          </div>
        </div>
      </section>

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