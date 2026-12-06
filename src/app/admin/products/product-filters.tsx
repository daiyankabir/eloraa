'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { Search } from 'lucide-react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

const ALL_FILTERS = 'all'

const statusOptions = [
  { value: 'DRAFT', label: 'Draft' },
  { value: 'PUBLISHED', label: 'Published' },
  { value: 'UNAVAILABLE', label: 'Currently unavailable' },
  { value: 'ARCHIVED', label: 'Archived' },
]

interface ProductFiltersProps {
  search?: string
  status?: string
  category?: string
  categories: Array<{ id: string; name: string }>
}

export function ProductFilters({
  search,
  status,
  category,
  categories,
}: ProductFiltersProps) {
  const pathname = usePathname()
  const router = useRouter()
  const searchParams = useSearchParams()

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value && value !== ALL_FILTERS) params.set(key, value)
    else params.delete(key)
    params.delete('page')

    const query = params.toString()
    router.push(query ? `${pathname}?${query}` : pathname)
  }

  return (
    <div className="flex flex-col sm:flex-row gap-4">
      <div className="flex-1 relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="search"
          placeholder="Search products..."
          defaultValue={search}
          className="w-full pl-10 pr-4 py-2 border border-input bg-background rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
          onKeyDown={(event) => {
            if (event.key === 'Enter') updateFilter('search', event.currentTarget.value)
          }}
        />
      </div>

      <Select
        value={status || ALL_FILTERS}
        onValueChange={(value) => updateFilter('status', value)}
      >
        <SelectTrigger className="w-[200px]">
          <SelectValue placeholder="All Statuses" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_FILTERS}>All Statuses</SelectItem>
          {statusOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={category || ALL_FILTERS}
        onValueChange={(value) => updateFilter('category', value)}
      >
        <SelectTrigger className="w-[200px]">
          <SelectValue placeholder="All Categories" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_FILTERS}>All Categories</SelectItem>
          {categories.map((item) => (
            <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
