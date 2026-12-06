'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { Search } from 'lucide-react'

interface AdminSearchInputProps {
  search?: string
  placeholder: string
  className?: string
}

export function AdminSearchInput({
  search,
  placeholder,
  className = 'max-w-md',
}: AdminSearchInputProps) {
  const pathname = usePathname()
  const router = useRouter()
  const searchParams = useSearchParams()

  const submitSearch = (value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value) params.set('search', value)
    else params.delete('search')
    params.delete('page')

    const query = params.toString()
    router.push(query ? `${pathname}?${query}` : pathname)
  }

  return (
    <div className={`flex-1 relative ${className}`}>
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
      <input
        type="search"
        placeholder={placeholder}
        defaultValue={search}
        className="w-full pl-10 pr-4 py-2 border border-input bg-background rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
        onKeyDown={(event) => {
          if (event.key === 'Enter') submitSearch(event.currentTarget.value)
        }}
      />
    </div>
  )
}
