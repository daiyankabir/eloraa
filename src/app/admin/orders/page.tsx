import prisma from '@/lib/prisma'
import { formatBDT, formatDate } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { MoreHorizontal, Download } from 'lucide-react'
import Link from 'next/link'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu'
import { OrderFilters } from './order-filters'

const paymentStatusColors: Record<string, string> = {
  UNPAID: 'bg-red-100 text-red-800',
  PARTIALLY_PAID: 'bg-yellow-100 text-yellow-800',
  PAID: 'bg-green-100 text-green-800',
  REFUNDED: 'bg-gray-100 text-gray-800',
}

const paymentStatusOptions = [
  { value: 'UNPAID', label: 'Unpaid' },
  { value: 'PARTIALLY_PAID', label: 'Partially Paid' },
  { value: 'PAID', label: 'Paid' },
  { value: 'REFUNDED', label: 'Refunded' },
]

const paymentOptionLabels: Record<string, string> = {
  FULL_PAYMENT: 'Full Payment',
  HALF_PAYMENT: 'Half Payment',
  TWENTY_PERCENT: '20% Upfront',
  CASH_ON_DELIVERY: 'Cash on Delivery',
}

const orderStatusOptions = [
  { value: 'PLACED', label: 'Placed' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'PURCHASED_IN_GERMANY', label: 'Purchased in Germany' },
  { value: 'SHIPPED_BY_AIR', label: 'Shipped by Air' },
  { value: 'CUSTOMS', label: 'Customs' },
  { value: 'OUT_FOR_DELIVERY', label: 'Out for Delivery' },
  { value: 'DELIVERED', label: 'Delivered' },
  { value: 'CANCELLED', label: 'Cancelled' },
]

const orderStatusColors: Record<string, string> = {
  PLACED: 'bg-blue-100 text-blue-800',
  CONFIRMED: 'bg-green-100 text-green-800',
  PURCHASED_IN_GERMANY: 'bg-purple-100 text-purple-800',
  SHIPPED_BY_AIR: 'bg-indigo-100 text-indigo-800',
  CUSTOMS: 'bg-yellow-100 text-yellow-800',
  OUT_FOR_DELIVERY: 'bg-orange-100 text-orange-800',
  DELIVERED: 'bg-emerald-100 text-emerald-800',
  CANCELLED: 'bg-red-100 text-red-800',
}

async function getOrders(searchParams: {
  search?: string
  status?: string
  paymentStatus?: string
  pendingPayments?: string
  dateFrom?: string
  dateTo?: string
  page?: number
}) {
  const { search, status, paymentStatus, pendingPayments, dateFrom, dateTo, page = 1 } = searchParams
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
  if (pendingPayments === 'true') {
    where.payments = { some: { status: 'PENDING_VERIFICATION' } }
  }
  if (dateFrom || dateTo) {
    where.createdAt = {}
    if (dateFrom) where.createdAt.gte = new Date(dateFrom)
    if (dateTo) where.createdAt.lte = new Date(dateTo)
  }

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: {
        user: { select: { id: true, name: true, email: true } },
        _count: { select: { items: true, payments: true } },
        payments: { where: { status: 'PENDING_VERIFICATION' }, take: 1 },
        items: { select: { nameSnapshot: true, quantity: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.order.count({ where }),
  ])

  return { orders, total, totalPages: Math.ceil(total / limit) }
}

interface OrdersPageProps {
  searchParams: Promise<{
    search?: string
    status?: string
    paymentStatus?: string
    pendingPayments?: string
    dateFrom?: string
    dateTo?: string
    page?: string
  }>
}

export default async function OrdersPage({ searchParams }: OrdersPageProps) {
  const params = await searchParams
  const { orders, total, totalPages } = await getOrders({
    search: params.search,
    status: params.status,
    paymentStatus: params.paymentStatus,
    pendingPayments: params.pendingPayments,
    dateFrom: params.dateFrom,
    dateTo: params.dateTo,
    page: parseInt(params.page || '1'),
  })

  const currentPage = parseInt(params.page || '1')
  const exportQuery = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value) exportQuery.set(key, value)
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl lg:text-3xl font-semibold">Orders</h1>
          <p className="text-muted-foreground mt-1">Manage customer orders</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <a href={`/api/admin/orders/export?${exportQuery.toString()}`}>
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </a>
          </Button>
        </div>
      </div>

      {/* Filters */}
      <OrderFilters
        search={params.search}
        status={params.status}
        paymentStatus={params.paymentStatus}
        dateFrom={params.dateFrom}
        dateTo={params.dateTo}
        pendingPayments={params.pendingPayments}
      />

      <div className="text-sm text-muted-foreground">
        Showing {total === 0 ? 0 : (currentPage - 1) * 20 + 1}–{Math.min(currentPage * 20, total)} of {total} order{total !== 1 ? 's' : ''}
      </div>

      <div className="rounded-lg border bg-card overflow-hidden">
        <Table className="min-w-[1400px]">
          <TableHeader>
            <TableRow>
              <TableHead>Order #</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>District / Address</TableHead>
              <TableHead>Items</TableHead>
              <TableHead>Subtotal</TableHead>
              <TableHead>Delivery</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Payment Method</TableHead>
              <TableHead>Payment Status</TableHead>
              <TableHead>Order Status</TableHead>
              <TableHead className="w-60 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="font-mono font-medium">{order.orderNumber}</TableCell>
                <TableCell className="text-sm text-muted-foreground whitespace-nowrap">{formatDate(order.createdAt)}</TableCell>
                <TableCell>
                  <div className="font-medium">{order.guestName || order.user?.name || 'Guest'}</div>
                  {order.guestPhone && <div className="text-xs text-muted-foreground">{order.guestPhone}</div>}
                  {(order.guestEmail || order.user?.email) && (
                    <div className="text-xs text-muted-foreground">{order.guestEmail || order.user?.email}</div>
                  )}
                </TableCell>
                <TableCell>
                  <div className="font-medium">{order.district}</div>
                  <div className="max-w-56 whitespace-normal text-xs text-muted-foreground">{order.shippingAddress}</div>
                </TableCell>
                <TableCell>
                  <div className="max-w-56 space-y-1">
                    {order.items.map((item, index) => (
                      <div key={`${item.nameSnapshot}-${index}`} className="text-xs">
                        {item.nameSnapshot} <span className="text-muted-foreground">× {item.quantity}</span>
                      </div>
                    ))}
                  </div>
                </TableCell>
                <TableCell className="whitespace-nowrap">{formatBDT(order.subtotalBDT)}</TableCell>
                <TableCell className="whitespace-nowrap">{formatBDT(order.deliveryFeeBDT)}</TableCell>
                <TableCell className="whitespace-nowrap font-medium">{formatBDT(order.totalBDT)}</TableCell>
                <TableCell className="whitespace-nowrap">
                  {paymentOptionLabels[order.paymentOption] || order.paymentOption}
                </TableCell>
                <TableCell>
                  <Badge className={paymentStatusColors[order.paymentStatus]}>
                    {paymentStatusOptions.find((o) => o.value === order.paymentStatus)?.label || order.paymentStatus}
                  </Badge>
                  {order._count.payments > 0 && order.payments[0]?.status === 'PENDING_VERIFICATION' && (
                    <div className="mt-1 text-xs font-medium text-yellow-600">Pending verification</div>
                  )}
                </TableCell>
                <TableCell>
                  <Badge className={orderStatusColors[order.orderStatus]}>
                    {orderStatusOptions.find((option) => option.value === order.orderStatus)?.label || order.orderStatus}
                  </Badge>
                </TableCell>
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
                <TableCell colSpan={12} className="text-center py-12">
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

function buildQueryString(params: any, page: number) {
  const searchParams = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value) searchParams.set(key, value as string)
  })
  searchParams.set('page', String(page))
  return searchParams.toString()
}