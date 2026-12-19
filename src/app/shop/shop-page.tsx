import prisma from '@/lib/prisma'
import { ProductCard } from '@/components/product-card'
import { Suspense } from 'react'
import { ShopFilters } from './shop-filters'
import { getStoreSettings } from '@/lib/settings'

export const dynamic = 'force-dynamic'

interface ShopPageProps {
  searchParams: Promise<{
    category?: string
    search?: string
    sort?: string
    page?: string
  }>
}

async function safeQuery<T>(query: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await query()
  } catch (error) {
    console.warn('[ShopPage] Database query failed, using fallback:', error)
    return fallback
  }
}

async function getCategories() {
  return safeQuery(async () => {
    return prisma.category.findMany({
      orderBy: { name: 'asc' },
    })
  }, [])
}

async function getProducts(
  categorySlug?: string,
  search?: string,
  sort: string = 'newest',
  page: number = 1,
  limit: number = 12,
  includePricing = true
) {
  return safeQuery(async () => {
    const where: any = {
      status: { in: ['PUBLISHED', 'UNAVAILABLE'] },
    }

    if (categorySlug) {
      const category = await prisma.category.findUnique({ where: { slug: categorySlug } })
      if (category) where.categoryId = category.id
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { brand: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ]
    }

    const orderBy: any = {}
    switch (includePricing ? sort : '') {
      case 'price-asc':
        orderBy.priceBDT = 'asc'
        break
      case 'price-desc':
        orderBy.priceBDT = 'desc'
        break
      case 'name-asc':
        orderBy.name = 'asc'
        break
      case 'name-desc':
        orderBy.name = 'desc'
        break
      default:
        orderBy.createdAt = 'desc'
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy,
        select: {
          id: true,
          name: true,
          slug: true,
          status: true,
          ...(includePricing ? { priceBDT: true, compareAtPriceBDT: true } : {}),
          images: { orderBy: { sortOrder: 'asc' }, take: 1, select: { url: true } },
        },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.product.count({ where }),
    ])

    return {
      products,
      total,
      totalPages: Math.ceil(total / limit),
    }
  }, { products: [], total: 0, totalPages: 0 })
}

async function ShopContent({ searchParams }: ShopPageProps) {
  const params = await searchParams
  const categorySlug = params.category
  const search = params.search
  const storeSettings = await getStoreSettings()
  const includePricing = storeSettings.mode === 'ECOMMERCE'
  const sort = includePricing ? (params.sort || 'newest') : 'newest'
  const page = parseInt(params.page || '1')

  const [categories, { products, total, totalPages }] = await Promise.all([
    getCategories(),
    getProducts(categorySlug, search, sort, page, 12, includePricing),
  ])

  return (
    <section className="py-8 lg:py-12">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-display text-2xl lg:text-3xl font-semibold mb-2">Shop</h1>
          <p className="text-muted-foreground">Browse our skincare and beauty catalog</p>
        </div>

        <ShopFilters
          categories={categories}
          categorySlug={categorySlug}
          search={search}
          sort={sort}
          showPriceSort={includePricing}
        />

        {/* Results Count */}
        <div className="mb-6 text-sm text-muted-foreground">
          {total === 0 ? (
            'No products found'
          ) : (
            `Showing ${(page - 1) * 12 + 1}–${Math.min(page * 12, total)} of ${total} product${total !== 1 ? 's' : ''}`
          )}
        </div>

        {/* Product Grid */}
        {products.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  storeMode={storeSettings.mode}
                  messengerPageUsername={storeSettings.messengerPageUsername}
                />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <nav className="flex items-center justify-center gap-2" aria-label="Pagination">
                {page > 1 && (
                  <a
                    href={`?${new URLSearchParams({ ...params, page: String(page - 1) }).toString()}`}
                    className="btn btn-outline btn-sm"
                  >
                    Previous
                  </a>
                )}
                <span className="px-4 text-sm text-muted-foreground">
                  Page {page} of {totalPages}
                </span>
                {page < totalPages && (
                  <a
                    href={`?${new URLSearchParams({ ...params, page: String(page + 1) }).toString()}`}
                    className="btn btn-outline btn-sm"
                  >
                    Next
                  </a>
                )}
              </nav>
            )}
          </>
        ) : (
          <div className="text-center py-16">
            <svg className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
            <h2 className="text-lg font-medium mb-2">No products found</h2>
            <p className="text-muted-foreground mb-6">Try adjusting your filters or search terms.</p>
            <a href="/shop" className="btn btn-primary">Clear Filters</a>
          </div>
        )}
      </div>
    </section>
  )
}

export async function ShopPage({ searchParams }: ShopPageProps) {
  return (
    <main className="flex-1">
      <Suspense fallback={<div className="container mx-auto px-4 py-8">Loading...</div>}>
        <ShopContent searchParams={searchParams} />
      </Suspense>
    </main>
  )
}