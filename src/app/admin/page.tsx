import prisma from '@/lib/prisma'
import { getBrandSettings } from '@/lib/settings'
import { formatBDT, cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ShoppingCart, CreditCard, MessageSquare, Package, Settings, Tags } from 'lucide-react'
import Link from 'next/link'

async function getDashboardStats() {
  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

  const [
    totalOrders,
    newOrders,
    ordersByStatus,
    unpaidTotal,
    partiallyPaidTotal,
    pendingPayments,
    newMessages,
    totalProducts,
    publishedProducts,
  ] = await Promise.all([
    prisma.order.count(),
    prisma.order.count({ where: { createdAt: { gte: startOfMonth } } }),
    prisma.order.groupBy({
      by: ['orderStatus'],
      _count: true,
    }),
    prisma.order.aggregate({
      where: { paymentStatus: 'UNPAID' },
      _sum: { totalBDT: true },
    }),
    prisma.order.aggregate({
      where: { paymentStatus: 'PARTIALLY_PAID' },
      _sum: { amountDueLaterBDT: true },
    }),
    prisma.payment.count({ where: { status: 'PENDING_VERIFICATION' } }),
    prisma.message.count({ where: { status: 'NEW' } }),
    prisma.product.count(),
    prisma.product.count({ where: { status: 'PUBLISHED' } }),
  ])

  return {
    totalOrders,
    newOrders,
    ordersByStatus: ordersByStatus.reduce((acc, item) => {
      acc[item.orderStatus] = item._count
      return acc
    }, {} as Record<string, number>),
    unpaidTotal: unpaidTotal._sum.totalBDT || 0,
    partiallyPaidTotal: partiallyPaidTotal._sum.amountDueLaterBDT || 0,
    pendingPayments,
    newMessages,
    totalProducts,
    publishedProducts,
  }
}

export default async function AdminDashboard() {
  const [brand, stats] = await Promise.all([getBrandSettings(), getDashboardStats()])

  const statusLabels: Record<string, string> = {
    PLACED: 'Placed',
    CONFIRMED: 'Confirmed',
    PURCHASED_IN_GERMANY: 'Purchased in Germany',
    SHIPPED_BY_AIR: 'Shipped by Air',
    CUSTOMS: 'Customs',
    OUT_FOR_DELIVERY: 'Out for Delivery',
    DELIVERED: 'Delivered',
    CANCELLED: 'Cancelled',
  }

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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-primary">{brand.name} store</p>
          <h1 className="font-display text-2xl lg:text-3xl font-semibold">Store overview</h1>
          <p className="text-muted-foreground mt-1">Products, customer orders, and store activity.</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="New Orders This Month"
          value={stats.newOrders}
          link="/admin/orders"
          icon={ShoppingCart}
        />
        <StatCard
          title="Payments to Verify"
          value={stats.pendingPayments}
          link="/admin/orders?pendingPayments=true"
          icon={CreditCard}
        />
        <StatCard
          title="Unpaid Order Value"
          value={formatBDT(stats.unpaidTotal)}
          link="/admin/orders?paymentStatus=UNPAID"
          icon={CreditCard}
        />
        <StatCard
          title="New Messages"
          value={stats.newMessages}
          link="/admin/messages?status=NEW"
          icon={MessageSquare}
        />
      </div>

      {/* Quick Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Products</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <Link href="/admin/products" className="text-2xl font-semibold tabular-nums hover:text-primary">
              {stats.publishedProducts} <span className="text-muted-foreground">/ {stats.totalProducts}</span>
            </Link>
            <p className="text-xs text-muted-foreground">Published / total products</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Amount Due (Partial)</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatBDT(stats.partiallyPaidTotal)}</div>
            <p className="text-xs text-muted-foreground">Awaiting final payment</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">All Orders</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <Link href="/admin/orders" className="text-2xl font-semibold tabular-nums hover:text-primary">
              {stats.totalOrders}
            </Link>
            <p className="text-xs text-muted-foreground">Across all order statuses</p>
          </CardContent>
        </Card>
      </div>

      {/* Orders by Status */}
      <Card>
        <CardHeader>
          <CardTitle>Orders by Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {Object.entries(stats.ordersByStatus).map(([status, count]) => (
              <Link
                key={status}
                href={`/admin/orders?status=${status}`}
                className={cn(
                  'px-3 py-1.5 rounded-full text-sm font-medium transition-colors hover:opacity-80',
                  statusColors[status] || 'bg-muted text-muted-foreground'
                )}
              >
                {statusLabels[status] || status}: {count}
              </Link>
            ))}
            {Object.keys(stats.ordersByStatus).length === 0 && (
              <span className="text-sm text-muted-foreground">No orders yet</span>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Link href="/admin/products/new" className="btn btn-primary">
              <Package className="w-4 h-4 mr-2" />
              Add Product
            </Link>
            <Link href="/admin/categories/new" className="btn btn-outline">
              <Tags className="w-4 h-4 mr-2" />
              Add Category
            </Link>
            <Link href="/admin/orders" className="btn btn-outline">
              <ShoppingCart className="w-4 h-4 mr-2" />
              Manage Orders
            </Link>
            <Link href="/admin/settings" className="btn btn-outline">
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function StatCard({
  title,
  value,
  icon: Icon,
  link,
}: {
  title: string
  value: string | number
  icon: React.ComponentType<{ className?: string }>
  link: string
}) {
  return (
    <Link
      href={link}
      className="group rounded-lg border bg-card p-5 transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-muted-foreground">{title}</p>
        <Icon className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-primary" aria-hidden="true" />
      </div>
      <p className="mt-3 text-2xl font-semibold tabular-nums">{value}</p>
      <span className="sr-only">View details</span>
    </Link>
  )
}