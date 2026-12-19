'use client'

interface CategoryOption {
  id: string
  slug: string
  name: string
}

interface ShopFiltersProps {
  categories: CategoryOption[]
  categorySlug?: string
  search?: string
  sort: string
  showPriceSort?: boolean
}

export function ShopFilters({
  categories,
  categorySlug,
  search,
  sort,
  showPriceSort = true,
}: ShopFiltersProps) {
  const updateQuery = (key: string, value: string) => {
    const url = new URL(window.location.href)
    if (value) url.searchParams.set(key, value)
    else url.searchParams.delete(key)
    url.searchParams.delete('page')
    window.location.href = url.toString()
  }

  return (
    <div className="flex flex-col lg:flex-row gap-6 lg:items-end mb-8">
      <div className="flex-1">
        <label htmlFor="category" className="block text-sm font-medium mb-1.5">Category</label>
        <select
          id="category"
          defaultValue={categorySlug ?? ''}
          className="w-full h-10 px-3 border border-input bg-background rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
          onChange={(event) => updateQuery('category', event.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.slug}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex-1">
        <label htmlFor="search" className="block text-sm font-medium mb-1.5">Search</label>
        <input
          id="search"
          type="search"
          placeholder="Search products..."
          defaultValue={search}
          className="w-full h-10 px-3 border border-input bg-background rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
          onKeyDown={(event) => {
            if (event.key === 'Enter') updateQuery('search', event.currentTarget.value)
          }}
        />
      </div>

      <div className="w-full lg:w-48">
        <label htmlFor="sort" className="block text-sm font-medium mb-1.5">Sort By</label>
        <select
          id="sort"
          defaultValue={sort}
          className="w-full h-10 px-3 border border-input bg-background rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
          onChange={(event) => updateQuery('sort', event.target.value === 'newest' ? '' : event.target.value)}
        >
          <option value="newest">Newest</option>
          {showPriceSort && <option value="price-asc">Price: Low to High</option>}
          {showPriceSort && <option value="price-desc">Price: High to Low</option>}
          <option value="name-asc">Name: A-Z</option>
          <option value="name-desc">Name: Z-A</option>
        </select>
      </div>
    </div>
  )
}
