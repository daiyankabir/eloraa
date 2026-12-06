'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CheckCircle, Loader2, CreditCard, Truck, AlertCircle, Copy, Check } from 'lucide-react'
import { formatBDT, formatDateTime } from '@/lib/utils'
import { cn } from '@/lib/utils'

interface OrderConfirmationPageProps {
  orderNumber: string
}

export function OrderConfirmationPage({ orderNumber }: OrderConfirmationPageProps) {
  const searchParams = useSearchParams()
  const [order, setOrder] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)

  const fetchOrder = useCallback(async () => {
    try {
      const res = await fetch(`/api/orders/${orderNumber}`)
      if (res.ok) {
        const data = await res.json()
        setOrder(data)
      }
    } catch (error) {
      console.error('Failed to fetch order:', error)
    } finally {
      setLoading(false)
    }
  }, [orderNumber])

  useEffect(() => {
    void fetchOrder()
  }, [fetchOrder])

  const copyOrderNumber = () => {
    navigator.clipboard.writeText(orderNumber)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const getPaymentInstructions = (order: any) => {
    const paymentOption = order.paymentOption
    const amountDueNow = order.amountDueNowBDT
    const total = order.totalBDT

    if (paymentOption === 'FULL_PAYMENT') {
      return `Pay the full amount of ${formatBDT(total)} now via bKash/Nagad.`
    } else if (paymentOption === 'HALF_PAYMENT') {
      return `Pay 50% (${formatBDT(amountDueNow)}) now via bKash/Nagad. Remaining 50% (${formatBDT(total - amountDueNow)}) before delivery.`
    } else if (paymentOption === 'TWENTY_PERCENT') {
      return `Pay 20% (${formatBDT(amountDueNow)}) now via bKash/Nagad. Remaining 80% (${formatBDT(total - amountDueNow)}) before delivery.`
    } else if (paymentOption === 'CASH_ON_DELIVERY') {
      return `No payment needed now. Pay the full amount of ${formatBDT(total)} via cash on delivery.`
    }
    return 'Payment instructions will be sent via SMS/email.'
  }

  const paymentOptionLabels: Record<string, string> = {
    FULL_PAYMENT: 'Full Payment (100% now)',
    HALF_PAYMENT: 'Half Payment (50% now, 50% before delivery)',
    TWENTY_PERCENT: '20% Now, 80% Before Delivery',
    CASH_ON_DELIVERY: 'Cash on Delivery (0% now)',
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

  const paymentStatusColors: Record<string, string> = {
    UNPAID: 'bg-red-100 text-red-800',
    PARTIALLY_PAID: 'bg-yellow-100 text-yellow-800',
    PAID: 'bg-green-100 text-green-800',
    REFUNDED: 'bg-gray-100 text-gray-800',
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center py-12">
              <Loader2 className="mx-auto h-12 w-12 text-primary animate-spin mb-4" />
              <p className="text-muted-foreground">Loading order details...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center py-12">
              <AlertCircle className="mx-auto h-12 w-12 text-destructive mb-4" />
              <h2 className="text-lg font-medium mb-2">Order not found</h2>
              <p className="text-muted-foreground mb-6">Order {orderNumber} could not be found.</p>
              <Link href="/shop" className="btn btn-primary">Continue Shopping</Link>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-muted/30 py-8 px-4">
      <div className="container mx-auto max-w-3xl">
        {/* Success Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 mb-4">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h1 className="font-display text-2xl lg:text-3xl font-semibold mb-2">Order Confirmed!</h1>
          <p className="text-muted-foreground">Thank you for your order. We'll process it shortly.</p>
        </div>

        {/* Order Number */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Order Number</p>
                <div className="flex items-center gap-2">
                  <code className="font-mono text-lg font-medium">{order.orderNumber}</code>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={copyOrderNumber}
                    className="h-8"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 mr-1 text-green-600" />
                        Copied!
                      </>
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Placed</p>
                <p className="font-medium">{formatDateTime(order.createdAt)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Status Badges */}
        <div className="flex flex-wrap gap-2 justify-center mb-6">
          <span className={cn('px-3 py-1 rounded-full text-sm font-medium', statusColors[order.orderStatus])}>
            {order.orderStatus.replace(/_/g, ' ')}
          </span>
          <span className={cn('px-3 py-1 rounded-full text-sm font-medium', paymentStatusColors[order.paymentStatus])}>
            {order.paymentStatus.replace(/_/g, ' ')}
          </span>
        </div>

        {/* Payment Instructions */}
        <Card className="mb-6 border-yellow-200 bg-yellow-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-yellow-800">
              <CreditCard className="w-5 h-5" />
              Payment Instructions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-yellow-900 mb-4">{getPaymentInstructions(order)}</p>
            <div className="space-y-2 text-sm text-yellow-900">
              <p><strong>bKash/Nagad Number:</strong> {order.bkashNumber || 'Check your SMS/email'}</p>
              <p><strong>Amount Due Now:</strong> {formatBDT(order.amountDueNowBDT)}</p>
              <p><strong>Reference:</strong> {order.orderNumber}</p>
            </div>
            <p className="text-xs text-yellow-700 mt-4">
              After payment, enter the sender number and transaction ID (TrxID) on the payment verification page.
            </p>
          </CardContent>
        </Card>

        {/* Order Details */}
        <div className="grid gap-4 md:grid-cols-2 mb-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <Truck className="w-4 h-4" />
                Shipping Address
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-medium">{order.guestName}</p>
              <p className="text-sm text-muted-foreground">{order.guestPhone}</p>
              {order.guestEmail && <p className="text-sm text-muted-foreground">{order.guestEmail}</p>}
              <p className="text-sm text-muted-foreground mt-2 whitespace-pre-wrap">{order.shippingAddress}</p>
              <p className="text-sm text-muted-foreground">{order.district}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <CreditCard className="w-4 h-4" />
                Payment Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatBDT(order.subtotalBDT)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Delivery Fee</span>
                <span>{formatBDT(order.deliveryFeeBDT)}</span>
              </div>
              <div className="flex justify-between font-medium border-t pt-2">
                <span>Total</span>
                <span>{formatBDT(order.totalBDT)}</span>
              </div>
              <div className="flex justify-between text-green-600 text-sm">
                <span>Amount Due Now</span>
                <span>{formatBDT(order.amountDueNowBDT)}</span>
              </div>
              {order.amountDueLaterBDT > 0 && (
                <div className="flex justify-between text-orange-600 text-sm">
                  <span>Due Before Delivery</span>
                  <span>{formatBDT(order.amountDueLaterBDT)}</span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Items */}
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
                    <p className="text-xs text-muted-foreground">{formatBDT(item.priceSnapshotBDT)} × {item.quantity}</p>
                  </div>
                  <p className="font-medium text-sm">{formatBDT(item.priceSnapshotBDT * item.quantity)}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href={`/track/${order.orderNumber}`} className="btn btn-primary w-full sm:w-auto">
            <Truck className="w-4 h-4 mr-2" />
            Track Order
          </Link>
          {order.amountDueLaterBDT > 0 && order.paymentStatus === 'PARTIALLY_PAID' && (
            <Link href={`/payment/balance/${order.orderNumber}`} className="btn btn-primary w-full sm:w-auto bg-orange-600 hover:bg-orange-700 border-orange-600">
              <CreditCard className="w-4 h-4 mr-2" />
              Pay Balance ({formatBDT(order.amountDueLaterBDT)})
            </Link>
          )}
          <Link href="/shop" className="btn btn-outline w-full sm:w-auto">
            Continue Shopping
          </Link>
        </div>

        <p className="text-center text-sm text-muted-foreground mt-8">
          You will receive SMS/email updates. For questions, contact us via WhatsApp or email.
        </p>
      </div>
    </div>
  )
}