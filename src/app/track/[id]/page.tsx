'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { AlertCircle, Loader2, Truck, CheckCircle, Clock, Search, ArrowLeft } from 'lucide-react'
import { formatDateTime } from '@/lib/utils'
import { cn } from '@/lib/utils'

const statusOrder = [
  'PLACED',
  'CONFIRMED',
  'PURCHASED_IN_GERMANY',
  'SHIPPED_BY_AIR',
  'CUSTOMS',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
]

const statusLabels: Record<string, string> = {
  PLACED: 'Order Placed',
  CONFIRMED: 'Confirmed',
  PURCHASED_IN_GERMANY: 'Purchased in Germany',
  SHIPPED_BY_AIR: 'Shipped by Air',
  CUSTOMS: 'Customs Clearance',
  OUT_FOR_DELIVERY: 'Out for Delivery',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
}

const statusColors: Record<string, string> = {
  PLACED: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200',
  CONFIRMED: 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200',
  PURCHASED_IN_GERMANY: 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-200',
  SHIPPED_BY_AIR: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200',
  CUSTOMS: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-200',
  OUT_FOR_DELIVERY: 'bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-200',
  DELIVERED: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200',
  CANCELLED: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200',
}

const statusIcons: Record<string, React.ReactNode> = {
  PLACED: <Clock className="w-5 h-5" />,
  CONFIRMED: <CheckCircle className="w-5 h-5" />,
  PURCHASED_IN_GERMANY: <Truck className="w-5 h-5" />,
  SHIPPED_BY_AIR: <Truck className="w-5 h-5" />,
  CUSTOMS: <AlertCircle className="w-5 h-5" />,
  OUT_FOR_DELIVERY: <Truck className="w-5 h-5" />,
  DELIVERED: <CheckCircle className="w-5 h-5" />,
  CANCELLED: <AlertCircle className="w-5 h-5" />,
}

export default function TrackOrderPage() {
  const params = useParams()
  const orderNumber = params.id as string
  const [order, setOrder] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [phone, setPhone] = useState('')

  const fetchOrder = useCallback(async (phoneNumber?: string) => {
    setLoading(true)
    setError('')
    try {
      const url = new URL(`/api/orders/${orderNumber}`, window.location.origin)
      if (phoneNumber) url.searchParams.set('phone', phoneNumber)
      const res = await fetch(url.toString())
      if (res.ok) {
        const data = await res.json()
        setOrder(data)
      } else if (res.status === 401) {
        setError('Please enter your phone number to view this order')
      } else {
        setError('Order not found')
      }
    } catch (error) {
      setError('Failed to load order')
    } finally {
      setLoading(false)
    }
  }, [orderNumber])

  useEffect(() => {
    if (orderNumber) {
      void fetchOrder()
    }
  }, [orderNumber, fetchOrder])

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    void fetchOrder(phone)
  }

  const currentStatusIndex = order ? statusOrder.indexOf(order.orderStatus) : -1

  if (loading && !order) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center py-12">
              <Loader2 className="mx-auto h-12 w-12 text-primary animate-spin mb-4" />
              <p className="text-muted-foreground">Loading order...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-muted/30 py-8 px-4">
      <div className="container mx-auto max-w-3xl">
        {/* Header */}
        <div className="mb-6">
          <Link href="/" className="btn btn-ghost btn-sm mb-4 inline-flex">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Link>
        </div>

        {/* Search Form (if no order or error) */}
        {!order && (
          <Card>
            <CardHeader className="text-center">
              <CardTitle className="flex items-center justify-center gap-2">
                <Search className="w-5 h-5" />
                Track Your Order
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handlePhoneSubmit} className="space-y-4">
                {error && (
                  <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm" role="alert">
                    {error}
                  </div>
                )}
                <Input
                  label="Order Number"
                  placeholder="EL-000123"
                  value={orderNumber}
                  readOnly
                />
                <Input
                  label="Phone Number"
                  placeholder="01XXXXXXXXX"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
                <Button type="submit" className="w-full" size="lg">
                  <Search className="w-4 h-4 mr-2" />
                  Track Order
                </Button>
              </form>
              <p className="text-center text-sm text-muted-foreground mt-4">
                Enter your order number and phone to track your order
              </p>
            </CardContent>
          </Card>
        )}

        {/* Order Tracking */}
        {order && (
          <>
            {/* Order Header */}
            <Card className="mb-6">
              <CardContent className="pt-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Order Number</p>
                    <p className="font-mono text-lg font-medium">{order.orderNumber}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Placed</p>
                    <p className="font-medium">{formatDateTime(order.createdAt)}</p>
                  </div>
                  <div className="text-right sm:text-left">
                    <p className="text-sm text-muted-foreground">Payment</p>
                    <Badge className={cn(
                      'mt-1',
                      order.paymentStatus === 'PAID'
                        ? 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200'
                        : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-200'
                    )}>
                      {order.paymentStatus.replace(/_/g, ' ')}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Status Timeline */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Delivery Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="relative">
                  {/* Vertical line */}
                  <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-muted" />

                  {statusOrder.map((status, index) => {
                    const isCompleted = index <= currentStatusIndex
                    const isCurrent = index === currentStatusIndex
                    const historyEntry = order.statusHistory?.find((h: any) => h.status === status)

                    return (
                      <div
                        key={status}
                        className={cn('relative pl-14 pb-8 last:pb-0', isCurrent && 'text-primary')}
                      >
                        {/* Status dot */}
                        <div
                          className={cn(
                            'absolute left-6 top-1 h-3 w-3 rounded-full border-2 transition-[background-color,border-color,box-shadow]',
                            isCompleted ? 'bg-primary border-primary' : 'bg-background border-muted',
                            isCurrent && 'animate-pulse ring-2 ring-primary ring-offset-2 motion-reduce:animate-none'
                          )}
                        >
                          {isCompleted && <CheckCircle className="w-3 h-3 text-primary-foreground" />}
                        </div>

                        {/* Status content */}
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className={cn('font-medium', isCompleted ? 'text-foreground' : 'text-muted-foreground')}>
                              {statusLabels[status]}
                            </span>
                            {isCurrent && (
                              <span className="px-2 py-0.5 text-xs bg-primary text-primary-foreground rounded">Current</span>
                            )}
                          </div>
                          {historyEntry?.note && (
                            <p className="text-sm text-muted-foreground ml-2">{historyEntry.note}</p>
                          )}
                          {historyEntry?.changedAt && (
                            <p className="text-xs text-muted-foreground">
                              {formatDateTime(historyEntry.changedAt)}
                            </p>
                          )}
                          {!historyEntry && isCompleted && (
                            <p className="text-xs text-muted-foreground">Completed</p>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>

                {(order.legacyFulfillmentName || order.legacyDeliveryEstimate) && (
                  <div className="mt-6 rounded-lg border bg-muted/30 p-4">
                    <p className="font-medium">Original fulfillment details</p>
                    {order.legacyFulfillmentName && (
                      <p className="mt-1 text-sm text-muted-foreground">{order.legacyFulfillmentName}</p>
                    )}
                    {order.legacyDeliveryEstimate && (
                      <p className="mt-1 text-sm text-muted-foreground">{order.legacyDeliveryEstimate}</p>
                    )}
                    {(order.legacyFulfillmentStartAt || order.legacyFulfillmentEndAt) && (
                      <p className="mt-1 text-sm text-muted-foreground">
                        Original ordering window:{' '}
                        {order.legacyFulfillmentStartAt ? formatDateTime(order.legacyFulfillmentStartAt) : '—'}
                        {' – '}
                        {order.legacyFulfillmentEndAt ? formatDateTime(order.legacyFulfillmentEndAt) : '—'}
                      </p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Order Items */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Order Items ({order.items?.length || 0})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {order.items?.map((item: any) => (
                    <div key={item.id} className="flex gap-3 p-3 bg-muted/30 rounded-lg">
                      <div className="w-12 h-12 flex-shrink-0 rounded-lg overflow-hidden bg-muted">
                        {item.product?.images?.[0] ? (
                          <img src={item.product.images[0].url} alt={item.nameSnapshot} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Truck className="w-5 h-5 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm">{item.nameSnapshot}</p>
                        <p className="text-xs text-muted-foreground">Qty: {item.quantity} × {item.priceSnapshotBDT.toLocaleString()} BDT</p>
                      </div>
                      <p className="font-medium text-sm">{(item.priceSnapshotBDT * item.quantity).toLocaleString()} BDT</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href={`/order/${order.orderNumber}`} className="btn btn-primary w-full sm:w-auto">
                View Order Details
              </Link>
              <Link href="/" className="btn btn-outline w-full sm:w-auto">
                Continue Shopping
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  )
}