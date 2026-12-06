'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { AdminSearchInput } from '@/components/admin/admin-search-input'

const ALL_FILTERS = 'all'

const statusOptions = [
  { value: 'NEW', label: 'New' },
  { value: 'READ', label: 'Read' },
  { value: 'REPLIED', label: 'Replied' },
]

interface MessageFiltersProps {
  search?: string
  status?: string
}

export function MessageFilters({ search, status }: MessageFiltersProps) {
  const pathname = usePathname()
  const router = useRouter()
  const searchParams = useSearchParams()

  const updateStatus = (value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value && value !== ALL_FILTERS) params.set('status', value)
    else params.delete('status')
    params.delete('page')

    const query = params.toString()
    router.push(query ? `${pathname}?${query}` : pathname)
  }

  return (
    <div className="flex flex-col sm:flex-row gap-4">
      <AdminSearchInput search={search} placeholder="Search name, email, subject, order #..." />

      <Select
        value={status || ALL_FILTERS}
        onValueChange={updateStatus}
      >
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="Filter by Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_FILTERS}>All Statuses</SelectItem>
          {statusOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
