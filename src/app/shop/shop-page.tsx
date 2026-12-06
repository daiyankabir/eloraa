import prisma from '@/lib/prisma'
import { getBrandSettings } from '@/lib/settings'
import { formatBDT } from '@/lib/utils'
import { ProductCard } from '@/components/product-card'
import { Product } from '@prisma/client'
import { Suspense } from 'react'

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
  limit: number = 12
) {
  return safeQuery(async () => {
    const batch = await prisma.preorderBatch.findFirst({
      where: {
        isActive: true,
        openDate: { lte: new Date() },
        closeDate: { gte: new Date() },
      },
    })

    if (!batch) return { products: [], total: 0, totalPages: 0 }

    const batchProductIds = (await prisma.batchProduct.findMany({
      where: { batchId: batch.id },
      select: { productId: true },
    })).map((bp) => bp.productId)

    const where: any = {
      id: { in: batchProductIds },
      status: 'PUBLISHED',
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
    switch (sort) {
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
        include: { images: { orderBy: { sortOrder: 'asc' }, take: 1 } },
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
  const sort = params.sort || 'newest'
  const page = parseInt(params.page || '1')

  const [brand, categories, { products, total, totalPages }] = await Promise.all([
    getBrandSettings(),
    getCategories(),
    getProducts(categorySlug, search, sort, page),
  ])

  const activeCategory = categorySlug
    ? categories.find((c) => c.slug === categorySlug)
    : null

  return (
    <section className="py-8 lg:py-12">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-display text-2xl lg:text-3xl font-semibold mb-2">Shop</h1>
          <p className="text-muted-foreground">Browse products from the current pre-order batch</p>
        </div>

        {/* Filters */}
        <div className="flex flex-col lg:flex-row gap-6 lg:items-end mb-8">
          {/* Category Filter */}
          <div className="flex-1">
            <label htmlFor="category" className="block text-sm font-medium mb-1.5">Category</label>
            <select
              id="category"
              className="w-full h-10 px-3 border border-input bg-background rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
              onChange={(e) => {
                const url = new URL(window.location.href)
                if (e.target.value) url.searchParams.set('category', e.target.value)
                else url.searchParams.delete('category')
                url.searchParams.delete('page')
                window.location.href = url.toString()
              }}
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug} selected={cat.slug === categorySlug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Search */}
          <div className="flex-1">
            <label htmlFor="search" className="block text-sm font-medium mb-1.5">Search</label>
            <input
              id="search"
              type="search"
              placeholder="Search products..."
              defaultValue={search}
              className="w-full h-10 px-3 border border-input bg-background rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  const url = new URL(window.location.href)
                  if (e.currentTarget.value) url.searchParams.set('search', e.currentTarget.value)
                  else url.searchParams.delete('search')
                  url.searchParams.delete('page')
                  window.location.href = url.toString()
                }
              }}
            />
          </div>

          {/* Sort */}
          <div className="w-full lg:w-48">
            <label htmlFor="sort" className="block text-sm font-medium mb-1.5">Sort By</label>
            <select
              id="sort"
              defaultValue={sort}
              className="w-full h-10 px-3 border border-input bg-background rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
              onChange={(e) => {
                const url = new URL(window.location.href)
                if (e.target.value !== 'newest') url.searchParams.set('sort', e.target.value)
                else url.searchParams.delete('sort')
                url.searchParams.delete('page')
                window.location.href = url.toString()
              }}
            >
              <option value="newest">Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name-asc">Name: A-Z</option>
              <option value="name-desc">Name: Z-A</option>
            </select>
          </div>
        </div>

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
                <ProductCard key={product.id} product={product as Product & { images: { url: string }[] }} />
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
  const brand = await getBrandSettings()

  return (
    <main className="flex-1">
      <Suspense fallback={<div className="container mx-auto px-4 py-8">Loading...</div>}>
        <ShopContent searchParams={searchParams} />
      </Suspense>
    </main>
  )
}