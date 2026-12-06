import prisma from '@/lib/prisma'
import { notFound } from 'next/navigation'
import { formatBDT, formatDateTime } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { CheckCircle, XCircle, Loader2, Download, Edit, MessageSquare, Truck, Package, CreditCard, History, AlertTriangle } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { OrderDetailClient } from './order-detail-client'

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

async function getOrder(id: string) {
  return prisma.order.findUnique({
    where: { id },
    include: {
      user: true,
      items: {
        include: { product: { select: { id: true, name: true, slug: true, images: { take: 1, orderBy: { sortOrder: 'asc' } } } } },
      },
      payments: { orderBy: { createdAt: 'desc' } },
      statusHistory: { orderBy: { changedAt: 'desc' } },
    },
  })
}

interface OrderPageProps {
  params: Promise<{ id: string }>
}

export default async function OrderPage({ params }: OrderPageProps) {
  const { id } = await params
  const order = await getOrder(id)

  if (!order) notFound()

  const pendingPayments = order.payments.filter((p) => p.status === 'PENDING_VERIFICATION')
  const verifiedPayments = order.payments.filter((p) => p.status === 'VERIFIED')
  const totalPaid = verifiedPayments.reduce((sum, p) => sum + p.amountBDT, 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl lg:text-3xl font-semibold">Order {order.orderNumber}</h1>
          <p className="text-muted-foreground mt-1">Placed {formatDateTime(order.createdAt)}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <a href={`/api/admin/orders/${order.id}/export`} download>
              <Download className="w-4 h-4 mr-2" />
              Export Order
            </a>
          </Button>
          <Link href="/admin/orders" className="btn btn-outline">
            Back to Orders
          </Link>
        </div>
      </div>

      {/* Status Badges */}
      <div className="flex flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Order Status:</span>
          <Badge className={statusColors[order.orderStatus]}>
            {statusOptions.find((o) => o.value === order.orderStatus)?.label || order.orderStatus}
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Payment:</span>
          <Badge className={paymentStatusColors[order.paymentStatus]}>
            {paymentStatusOptions.find((o) => o.value === order.paymentStatus)?.label || order.paymentStatus}
          </Badge>
        </div>
        {pendingPayments.length > 0 && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Badge variant="warning" className="gap-1">
                <AlertTriangle className="w-3 h-3" />
                {pendingPayments.length} pending payment{pendingPayments.length > 1 ? 's' : ''}
              </Badge>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Pending Payments</AlertDialogTitle>
                <AlertDialogDescription>
                  This order has {pendingPayments.length} payment{pendingPayments.length > 1 ? 's' : ''} awaiting verification. Go to the Payments tab to review.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>

      {/* Order Info Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Customer</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="font-medium">{order.guestName || order.user?.name || 'Guest'}</p>
            <p className="text-sm text-muted-foreground">{order.guestPhone || order.user?.email || ''}</p>
            {order.guestEmail && <p className="text-sm text-muted-foreground">{order.guestEmail}</p>}
            {order.user && (
              <Link href={`/admin/users/${order.user.id}`} className="text-sm text-primary hover:underline mt-2 inline-block">
                View User Profile
              </Link>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Shipping</CardTitle>
            <Truck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="font-medium">{order.district}</p>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">{order.shippingAddress}</p>
            {order.notes && <p className="text-sm text-muted-foreground mt-1">Note: {order.notes}</p>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Payment Summary</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatBDT(order.subtotalBDT)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Delivery Fee</span>
                <span>{formatBDT(order.deliveryFeeBDT)}</span>
              </div>
              <div className="flex justify-between font-medium border-t pt-1">
                <span>Total</span>
                <span>{formatBDT(order.totalBDT)}</span>
              </div>
              <div className="flex justify-between text-green-600">
                <span>Paid</span>
                <span>{formatBDT(totalPaid)}</span>
              </div>
              <div className="flex justify-between text-red-600">
                <span>Due</span>
                <span>{formatBDT(order.totalBDT - totalPaid)}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {(order.legacyFulfillmentName || order.legacyDeliveryEstimate) && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Original fulfillment details</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 text-sm sm:grid-cols-2">
            {order.legacyFulfillmentName && (
              <div>
                <p className="text-muted-foreground">Original plan</p>
                <p className="font-medium">{order.legacyFulfillmentName}</p>
              </div>
            )}
            {order.legacyDeliveryEstimate && (
              <div>
                <p className="text-muted-foreground">Original delivery estimate</p>
                <p className="font-medium">{order.legacyDeliveryEstimate}</p>
              </div>
            )}
            {(order.legacyFulfillmentStartAt || order.legacyFulfillmentEndAt) && (
              <div>
                <p className="text-muted-foreground">Original ordering window</p>
                <p className="font-medium">
                  {order.legacyFulfillmentStartAt ? formatDateTime(order.legacyFulfillmentStartAt) : '—'}
                  {' – '}
                  {order.legacyFulfillmentEndAt ? formatDateTime(order.legacyFulfillmentEndAt) : '—'}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Tabs */}
      <Tabs defaultValue="items" className="space-y-4">
        <TabsList>
          <TabsTrigger value="items">Items ({order.items.length})</TabsTrigger>
          <TabsTrigger value="payments">Payments ({order.payments.length})</TabsTrigger>
          <TabsTrigger value="history">Status History ({order.statusHistory.length})</TabsTrigger>
          <TabsTrigger value="actions">Actions</TabsTrigger>
        </TabsList>

        <TabsContent value="items">
          <Card>
            <CardContent className="pt-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-20">Image</TableHead>
                    <TableHead>Product</TableHead>
                    <TableHead className="w-32">Price</TableHead>
                    <TableHead className="w-24">Qty</TableHead>
                    <TableHead className="w-36">Subtotal</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {order.items.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        {item.product.images[0] ? (
                          <img src={item.product.images[0].url} alt={item.nameSnapshot} className="w-12 h-12 rounded-lg object-cover" />
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center">
                            <Package className="w-5 h-5 text-muted-foreground" />
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <Link href={`/product/${item.product.slug}`} target="_blank" className="font-medium hover:text-primary">
                          {item.nameSnapshot}
                        </Link>
                      </TableCell>
                      <TableCell>{formatBDT(item.priceSnapshotBDT)}</TableCell>
                      <TableCell>{item.quantity}</TableCell>
                      <TableCell className="font-medium">{formatBDT(item.priceSnapshotBDT * item.quantity)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payments">
          <OrderDetailClient order={order} />
        </TabsContent>

        <TabsContent value="history">
          <Card>
            <CardContent className="pt-0">
              <div className="space-y-4 p-4">
                {order.statusHistory.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">No status history yet</p>
                ) : (
                  order.statusHistory.map((history) => (
                    <div key={history.id} className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-2 h-2 rounded-full mt-2 bg-primary" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <Badge className={statusColors[history.status]}>
                            {statusOptions.find((o) => o.value === history.status)?.label || history.status}
                          </Badge>
                          <span className="text-sm text-muted-foreground">{formatDateTime(history.changedAt)}</span>
                        </div>
                        {history.note && (
                          <p className="text-sm text-muted-foreground mt-1 ml-6">{history.note}</p>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="actions">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Change Order Status */}
            <Card>
              <CardHeader>
                <CardTitle>Change Order Status</CardTitle>
              </CardHeader>
              <CardContent>
                <form action="/api/admin/orders/status" method="POST" className="space-y-4">
                  <input type="hidden" name="orderId" value={order.id} />
                  <Select name="status" defaultValue={order.orderStatus}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      {statusOptions.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Textarea
                    name="note"
                    placeholder="Optional note for this status change..."
                    rows={3}
                  />
                  <Button type="submit">Update Status</Button>
                </form>
              </CardContent>
            </Card>

            {/* Add Manual Payment */}
            <Card>
              <CardHeader>
                <CardTitle>Record Manual Payment</CardTitle>
              </CardHeader>
              <CardContent>
                <form action="/api/admin/orders/payment" method="POST" className="space-y-4">
                  <input type="hidden" name="orderId" value={order.id} />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      name="amountBDT"
                      label="Amount (BDT)"
                      type="number"
                      min="1"
                      required
                    />
                    <Input
                      name="method"
                      label="Method"
                      placeholder="bKash / Nagad / Cash"
                      required
                    />
                  </div>
                  <Input
                    name="senderNumber"
                    label="Sender Number"
                    placeholder="01XXXXXXXXX"
                  />
                  <Input
                    name="gatewayTransactionId"
                    label="Transaction ID (TrxID)"
                    placeholder="Optional - for duplicate prevention"
                  />
                  <Textarea
                    name="adminNote"
                    placeholder="Internal note..."
                    rows={2}
                  />
                  <Button type="submit">Record Payment</Button>
                </form>
              </CardContent>
            </Card>

            {/* Internal Note */}
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Internal Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <form action="/api/admin/orders/note" method="POST" className="space-y-4">
                  <input type="hidden" name="orderId" value={order.id} />
                  <Textarea
                    name="note"
                    placeholder="Add an internal note for this order..."
                    rows={3}
                  />
                  <Button type="submit">Save Note</Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}