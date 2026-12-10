'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatBDT, formatDateTime } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { Truck, Package, CreditCard, Clock, AlertCircle } from 'lucide-react'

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

const paymentStatusColors: Record<string, string> = {
  UNPAID: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200',
  PARTIALLY_PAID: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-200',
  PAID: 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200',
  REFUNDED: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200',
}

export default function AccountOrdersPage() {
  const { data: session, status } = useSession()
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const fetchOrders = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/orders')
      if (res.ok) {
        const data = await res.json()
        setOrders(data)
      }
    } catch (error) {
      console.error('Failed to fetch orders:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (status === 'authenticated') {
      void fetchOrders()
    }
  }, [status, fetchOrders])

  if (status === 'loading') {
    return (
      <div className='min-h-screen flex items-center justify-center px-4 py-12'>
        <div className='text-center'>
          <div className='h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto mb-4' />
          <p className='text-muted-foreground'>Loading...</p>
        </div>
      </div>
    )
  }

  if (status === 'unauthenticated') {
    return (
      <div className='min-h-screen flex items-center justify-center px-4 py-12'>
        <Card className='w-full max-w-md'>
          <CardContent className='pt-6 text-center py-12'>
            <Package className='mx-auto h-12 w-12 text-muted-foreground mb-4' />
            <h2 className='text-lg font-medium mb-2'>Sign in to view orders</h2>
            <p className='text-muted-foreground mb-6'>You need to be logged in to see your order history.</p>
            <div className='flex gap-3'>
              <Button asChild>
                <Link href='/account/login'>Sign In</Link>
              </Button>
              <Button variant='outline' asChild>
                <Link href='/account/register'>Register</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className='min-h-screen bg-muted/30 py-8 px-4'>
      <div className='container mx-auto max-w-4xl'>
        <div className='mb-6'>
          <h1 className='font-display text-2xl lg:text-3xl font-semibold'>My Orders</h1>
          <p className='text-muted-foreground mt-1'>Track and manage your orders</p>
        </div>

        {loading ? (
          <div className='space-y-4'>
            {[1, 2, 3].map((i) => (
              <Card key={i}>
                <CardContent className='pt-6'>
                  <div className='animate-pulse space-y-4'>
                    <div className='h-4 bg-muted rounded w-1/4' />
                    <div className='h-4 bg-muted rounded w-1/2' />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : orders.length === 0 ? (
          <Card>
            <CardContent className='pt-6 text-center py-12'>
              <Package className='mx-auto h-12 w-12 text-muted-foreground mb-4' />
              <h2 className='text-lg font-medium mb-2'>No orders yet</h2>
              <p className='text-muted-foreground mb-6'>When you place an order, it will appear here.</p>
              <Link href='/shop' className='btn btn-primary inline-block'>Start Shopping</Link>
            </CardContent>
          </Card>
        ) : (
          <div className='space-y-4'>
            {orders.map((order) => (
              <Card key={order.id}>
                <CardContent className='pt-6'>
                  <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4'>
                    <div className='flex items-center gap-4'>
                      <div>
                        <p className='font-mono font-medium'>{order.orderNumber}</p>
                        <p className='text-sm text-muted-foreground'>{formatDateTime(order.createdAt)}</p>
                      </div>
                      <div className='flex items-center gap-2'>
                        <Badge className={statusColors[order.orderStatus]}>
                          {order.orderStatus.replace(/_/g, ' ')}
                        </Badge>
                        <Badge className={paymentStatusColors[order.paymentStatus]}>
                          {order.paymentStatus.replace(/_/g, ' ')}
                        </Badge>
                      </div>
                    </div>
                    <div className='flex items-center gap-2 sm:ml-auto'>
                      <span className='font-medium text-sm'>{formatBDT(order.totalBDT)}</span>
                      <Link href={'/account/orders/' + order.id} className='btn btn-sm btn-outline'>
                        View Details
                      </Link>
                    </div>
                  </div>

                  <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                    <div className='space-y-1'>
                      <p className='text-xs text-muted-foreground'>Items</p>
                      <p className='font-medium'>{order.items?.length || 0} product{order.items?.length !== 1 ? 's' : ''}</p>
                    </div>
                    <div className='space-y-1'>
                      <p className='text-xs text-muted-foreground'>Payment</p>
                      <p className='font-medium'>{order.paymentOption}</p>
                    </div>
                  </div>

                  {order.items && order.items.length > 0 && (
                    <div className='mt-4 pt-4 border-t'>
                      <p className='text-sm text-muted-foreground mb-2'>Items:</p>
                      <div className='flex flex-wrap gap-2'>
                        {order.items.slice(0, 3).map((item: any) => (
                          <span key={item.id} className='text-sm px-2 py-1 bg-muted rounded'>
                            {item.nameSnapshot} x {item.quantity}
                          </span>
                        ))}
                        {order.items.length > 3 && (
                          <span className='text-sm px-2 py-1 bg-muted rounded text-muted-foreground'>
                            +{order.items.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
