'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { AdminSearchInput } from '@/components/admin/admin-search-input'

const ALL_FILTERS = 'all'

const statusOptions = [
  { value: 'PLACED', label: 'Placed' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'PURCHASED_IN_GERMANY', label: 'Purchased in Germany' },
  { value: 'SHIPPED_BY_AIR', label: 'Shipped by Air' },
  { value: 'CUSTOMS', label: 'Customs' },
  { value: 'OUT_FOR_DELIVERY', label: 'Out for Delivery' },
  { value: 'DELIVERED', label: 'Delivered' },
  { value: 'CANCELLED', label: 'Cancelled' },
]

const paymentStatusOptions = [
  { value: 'UNPAID', label: 'Unpaid' },
  { value: 'PARTIALLY_PAID', label: 'Partially Paid' },
  { value: 'PAID', label: 'Paid' },
  { value: 'REFUNDED', label: 'Refunded' },
]

interface OrderFiltersProps {
  search?: string
  status?: string
  paymentStatus?: string
  dateFrom?: string
  dateTo?: string
  pendingPayments?: string
}

export function OrderFilters({
  search,
  status,
  paymentStatus,
  dateFrom,
  dateTo,
  pendingPayments,
}: OrderFiltersProps) {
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
    <div className="flex flex-col lg:flex-row gap-4 p-4 bg-muted/30 rounded-lg">
      <AdminSearchInput
        search={search}
        placeholder="Search order #, name, phone..."
        className="max-w-none"
      />

      <Select
        value={status || ALL_FILTERS}
        onValueChange={(value) => updateFilter('status', value)}
      >
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="Order Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_FILTERS}>All Statuses</SelectItem>
          {statusOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={paymentStatus || ALL_FILTERS}
        onValueChange={(value) => updateFilter('paymentStatus', value)}
      >
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="Payment Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_FILTERS}>All Payment Status</SelectItem>
          {paymentStatusOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div className="flex gap-2">
        <Input
          type="date"
          placeholder="From"
          defaultValue={dateFrom}
          className="w-[160px]"
          onChange={(event) => updateFilter('dateFrom', event.target.value)}
        />
        <Input
          type="date"
          placeholder="To"
          defaultValue={dateTo}
          className="w-[160px]"
          onChange={(event) => updateFilter('dateTo', event.target.value)}
        />
      </div>

      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={pendingPayments === 'true'}
          onChange={(event) => updateFilter('pendingPayments', event.target.checked ? 'true' : '')}
          className="rounded border-input"
        />
        <span className="text-sm">Pending payments only</span>
      </label>
    </div>
  )
}
