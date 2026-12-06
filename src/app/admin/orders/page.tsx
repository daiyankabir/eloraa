import prisma from '@/lib/prisma'
import { formatBDT, formatDate } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { MoreHorizontal, Download, Search, Filter } from 'lucide-react'
import Link from 'next/link'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'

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

const statusColors: Record<string, string> = {
  PLACED: 'bg-blue-100 text-blue-800',
  CONFIRMED: 'bg-green-100 text-green-800',
  PURCHASED_IN_GERMANY: 'bg-purple-100 text-purple-800',
  SHIPPED_BY_AIR: 'bg-indigo-100 text-indigo-800',
  CUSTOMS: 'bg-yellow-100 text-yellow-800',
  OUT_FOR_DELIVERY: 'bg-orange-100 text-orange-800',
  DELIVERED: 'bg-emerald-100 text-emerald-800',
  CANCELLED: 'bg-red-100 text-red-800',
}

const paymentStatusColors: Record<string, string> = {
  UNPAID: 'bg-red-100 text-red-800',
  PARTIALLY_PAID: 'bg-yellow-100 text-yellow-800',
  PAID: 'bg-green-100 text-green-800',
  REFUNDED: 'bg-gray-100 text-gray-800',
}

async function getOrders(searchParams: {
  search?: string
  status?: string
  paymentStatus?: string
  pendingPayments?: string
  batch?: string
  dateFrom?: string
  dateTo?: string
  page?: number
}) {
  const { search, status, paymentStatus, pendingPayments, batch, dateFrom, dateTo, page = 1 } = searchParams
  const limit = 20
  const skip = (page - 1) * limit

  const where: any = {}

  if (search) {
    where.OR = [
      { orderNumber: { contains: search, mode: 'insensitive' } },
      { guestName: { contains: search, mode: 'insensitive' } },
      { guestPhone: { contains: search, mode: 'insensitive' } },
      { user: { name: { contains: search, mode: 'insensitive' } } },
    ]
  }

  if (status) where.orderStatus = status
  if (paymentStatus) where.paymentStatus = paymentStatus
  if (batch) where.batchId = batch
  if (pendingPayments === 'true') {
    where.payments = { some: { status: 'PENDING_VERIFICATION' } }
  }
  if (dateFrom || dateTo) {
    where.createdAt = {}
    if (dateFrom) where.createdAt.gte = new Date(dateFrom)
    if (dateTo) where.createdAt.lte = new Date(dateTo)
  }

  const [orders, total, batches] = await Promise.all([
    prisma.order.findMany({
      where,
      include: {
        user: { select: { id: true, name: true, email: true } },
        batch: { select: { id: true, name: true } },
        _count: { select: { items: true, payments: true } },
        payments: { where: { status: 'PENDING_VERIFICATION' }, take: 1 },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.order.count({ where }),
    prisma.preorderBatch.findMany({ select: { id: true, name: true }, orderBy: { createdAt: 'desc' } }),
  ])

  return { orders, total, totalPages: Math.ceil(total / limit), batches }
}

interface OrdersPageProps {
  searchParams: Promise<{
    search?: string
    status?: string
    paymentStatus?: string
    pendingPayments?: string
    batch?: string
    dateFrom?: string
    dateTo?: string
    page?: string
  }>
}

export default async function OrdersPage({ searchParams }: OrdersPageProps) {
  const params = await searchParams
  const { orders, total, totalPages, batches } = await getOrders({
    search: params.search,
    status: params.status,
    paymentStatus: params.paymentStatus,
    pendingPayments: params.pendingPayments,
    batch: params.batch,
    dateFrom: params.dateFrom,
    dateTo: params.dateTo,
    page: parseInt(params.page || '1'),
  })

  const currentPage = parseInt(params.page || '1')

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl lg:text-3xl font-semibold">Orders</h1>
          <p className="text-muted-foreground mt-1">Manage customer orders</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <a href="/api/admin/orders/export?{new URLSearchParams(params as any).toString()}">
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </a>
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row gap-4 p-4 bg-muted/30 rounded-lg">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="search"
            placeholder="Search order #, name, phone..."
            defaultValue={params.search}
            className="w-full pl-10 pr-4 py-2 border border-input bg-background rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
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

        <Select value={params.status || ''} onValueChange={(value) => updateUrl('status', value)}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Order Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All Statuses</SelectItem>
            {statusOptions.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={params.paymentStatus || ''} onValueChange={(value) => updateUrl('paymentStatus', value)}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Payment Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All Payment Status</SelectItem>
            {paymentStatusOptions.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={params.batch || ''} onValueChange={(value) => updateUrl('batch', value)}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Batch" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All Batches</SelectItem>
            {batches.map((b) => (
              <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="flex gap-2">
          <Input
            type="date"
            placeholder="From"
            defaultValue={params.dateFrom}
            className="w-[160px]"
            onChange={(e) => updateUrl('dateFrom', e.target.value)}
          />
          <Input
            type="date"
            placeholder="To"
            defaultValue={params.dateTo}
            className="w-[160px]"
            onChange={(e) => updateUrl('dateTo', e.target.value)}
          />
        </div>

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            defaultChecked={params.pendingPayments === 'true'}
            onChange={(e) => updateUrl('pendingPayments', e.target.checked ? 'true' : '')}
            className="rounded border-input"
          />
          <span className="text-sm">Pending payments only</span>
        </label>
      </div>

      <div className="text-sm text-muted-foreground">
        Showing {total === 0 ? 0 : (currentPage - 1) * 20 + 1}–{Math.min(currentPage * 20, total)} of {total} order{total !== 1 ? 's' : ''}
      </div>

      <div className="rounded-lg border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order #</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead className="hidden md:table-cell">Batch</TableHead>
              <TableHead className="w-40">Total</TableHead>
              <TableHead className="w-40">Payment</TableHead>
              <TableHead className="w-40">Status</TableHead>
              <TableHead className="w-36">Date</TableHead>
              <TableHead className="w-60 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="font-mono font-medium">{order.orderNumber}</TableCell>
                <TableCell>
                  <div className="font-medium">{order.guestName || order.user?.name || 'Guest'}</div>
                  <div className="text-xs text-muted-foreground">{order.guestPhone || order.user?.email || ''}</div>
                </TableCell>
                <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                  {order.batch?.name || '—'}
                </TableCell>
                <TableCell className="font-medium">{formatBDT(order.totalBDT)}</TableCell>
                <TableCell>
                  <Badge className={paymentStatusColors[order.paymentStatus]}>
                    {paymentStatusOptions.find((o) => o.value === order.paymentStatus)?.label || order.paymentStatus}
                  </Badge>
                  {order._count.payments > 0 && order.payments[0]?.status === 'PENDING_VERIFICATION' && (
                    <span className="ml-2 text-xs text-yellow-600 font-medium">⚠ Pending</span>
                  )}
                </TableCell>
                <TableCell>
                  <Badge className={statusColors[order.orderStatus]}>
                    {statusOptions.find((o) => o.value === order.orderStatus)?.label || order.orderStatus}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">{formatDate(order.createdAt)}</TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild>
                        <Link href={`/admin/orders/${order.id}`}>
                          View Details
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <Link href={`/admin/orders/${order.id}`}>
                          <MoreHorizontal className="w-4 h-4 mr-2" />
                          Change Status
                        </Link>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
            {orders.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-12">
                  <p className="text-muted-foreground">No orders found</p>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <nav className="flex items-center justify-center gap-2" aria-label="Pagination">
          {currentPage > 1 && (
            <a href={`?${buildQueryString(params, currentPage - 1)}`} className="btn btn-outline btn-sm">
              Previous
            </a>
          )}
          <span className="px-4 text-sm text-muted-foreground">Page {currentPage} of {totalPages}</span>
          {currentPage < totalPages && (
            <a href={`?${buildQueryString(params, currentPage + 1)}`} className="btn btn-outline btn-sm">
              Next
            </a>
          )}
        </nav>
      )}
    </div>
  )
}

function updateUrl(key: string, value: string) {
  const url = new URL(window.location.href)
  if (value) url.searchParams.set(key, value)
  else url.searchParams.delete(key)
  url.searchParams.delete('page')
  window.location.href = url.toString()
}

function buildQueryString(params: any, page: number) {
  const searchParams = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value) searchParams.set(key, value as string)
  })
  searchParams.set('page', String(page))
  return searchParams.toString()
}