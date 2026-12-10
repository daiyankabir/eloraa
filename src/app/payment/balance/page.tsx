'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, Controller } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { AlertCircle, Loader2, CheckCircle, CreditCard, AlertTriangle } from 'lucide-react'
import Link from 'next/link'
import { formatBDT } from '@/lib/utils'

const verifySchema = z.object({
  senderNumber: z.string().min(11, 'Enter valid sender number').refine(
    (phone) => /^01\d{9}$/.test(phone.replace(/\D/g, '')),
    'Invalid Bangladesh phone format (01XXXXXXXXX)'
  ),
  transactionId: z.string().min(1, 'Transaction ID (TrxID) is required'),
})

type VerifyFormData = z.infer<typeof verifySchema>

export default function BalancePaymentPage() {
  const router = useRouter()
  const params = useParams()
  const orderNumber = params.id as string
  const [order, setOrder] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const form = useForm<VerifyFormData>({
    resolver: zodResolver(verifySchema),
    defaultValues: {
      senderNumber: '',
      transactionId: '',
    },
  })

  const fetchOrder = useCallback(async () => {
    setLoading(true)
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

  const handleSubmit = async (data: VerifyFormData) => {
    setError('')
    setSubmitting(true)

    try {
      const res = await fetch('/api/payments/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderNumber,
          senderNumber: data.senderNumber,
          transactionId: data.transactionId,
        }),
      })

      if (!res.ok) {
        const errorData = await res.json()
        throw new Error(errorData.message || 'Failed to submit payment')
      }

      setSuccess(true)
      setTimeout(() => {
        router.push(`/order/${orderNumber}`)
      }, 2000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit payment')
    } finally {
      setSubmitting(false)
    }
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
              <AlertTriangle className="mx-auto h-12 w-12 text-destructive mb-4" />
              <h2 className="text-lg font-medium mb-2">Order not found</h2>
              <p className="text-muted-foreground mb-6">Order ${orderNumber} could not be found.</p>
              <Link href="/track" className="btn btn-primary">Track Order</Link>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const balanceAmount = order.amountDueLaterBDT

  return (
    <div className="min-h-screen bg-muted/30 py-8 px-4">
      <div className="container mx-auto max-w-md">
        {success ? (
          <Card>
            <CardContent className="pt-6 text-center py-12">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-950">
                <CheckCircle className="h-8 w-8 text-green-700 dark:text-green-300" />
              </div>
              <h2 className="mb-2 font-display text-2xl font-semibold">Balance payment submitted</h2>
              <p className="text-muted-foreground mb-6">
                Your balance payment details have been submitted for verification.
              </p>
              <Link href={`/order/${orderNumber}`} className="btn btn-primary">
                View Order
              </Link>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="mb-6">
              <h1 className="font-display text-2xl font-semibold mb-2">Pay Remaining Balance</h1>
              <p className="text-muted-foreground">Order {orderNumber}</p>
            </div>

            {/* Order Summary */}
            <Card className="mb-6 border-orange-200 bg-orange-50 dark:border-orange-900 dark:bg-orange-950/40">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-orange-950 dark:text-orange-100">
                  <CreditCard className="w-5 h-5" />
                  Remaining Balance
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Order</span>
                  <span className="font-mono font-medium">{order.orderNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Order</span>
                  <span>{formatBDT(order.totalBDT)}</span>
                </div>
                <div className="flex justify-between text-green-700 dark:text-green-300">
                  <span>Already Paid</span>
                  <span>{formatBDT(order.totalBDT - balanceAmount)}</span>
                </div>
                <div className="flex justify-between border-t pt-2 text-xl font-bold text-orange-700 dark:text-orange-300">
                  <span>Balance Due</span>
                  <span>{formatBDT(balanceAmount)}</span>
                </div>
              </CardContent>
            </Card>

            {/* Payment Instructions */}
            <Card className="mb-6 border-blue-200 bg-blue-50 dark:border-blue-900 dark:bg-blue-950/40">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-blue-950 dark:text-blue-100">
                  <CreditCard className="w-5 h-5" />
                  How to Pay Balance
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-blue-950 dark:text-blue-100">
                <p><strong>bKash Number:</strong> {order.bkashNumber || 'Check SMS/email'}</p>
                <p><strong>Nagad Number:</strong> {order.nagadNumber || 'Check SMS/email'}</p>
                <p><strong>Amount:</strong> {formatBDT(balanceAmount)}</p>
                <p><strong>Reference:</strong> {order.orderNumber}-BALANCE</p>
                <ol className="space-y-1 list-decimal list-inside">
                  <li>Send exactly <strong>{formatBDT(balanceAmount)}</strong> via bKash or Nagad</li>
                  <li>Use <strong>{order.orderNumber}-BALANCE</strong> as reference</li>
                  <li>Save the <strong>TrxID</strong> from SMS confirmation</li>
                  <li>Enter details below to verify</li>
                </ol>
              </CardContent>
            </Card>

            {/* Verification Form */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-yellow-700 dark:text-yellow-300" />
                  Submit Balance Payment Details
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                  {error && (
                    <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm" role="alert">
                      {error}
                    </div>
                  )}

                  <Controller
                    name="senderNumber"
                    control={form.control}
                    render={({ field }) => (
                      <Input
                        label="Sender Phone Number"
                        placeholder="01XXXXXXXXX"
                        type="tel"
                        {...field}
                        helperText="The number you sent money from"
                      />
                    )}
                  />

                  <Controller
                    name="transactionId"
                    control={form.control}
                    render={({ field }) => (
                      <Input
                        label="Transaction ID (TrxID)"
                        placeholder="Enter TrxID from SMS"
                        {...field}
                        helperText="Found in your bKash/Nagad SMS confirmation"
                      />
                    )}
                  />

                  <Button type="submit" className="w-full" size="lg" loading={submitting}>
                    {submitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      'Submit for Verification'
                    )}
                  </Button>

                  <p className="text-center text-xs text-muted-foreground">
                    Verification typically takes 1-2 business hours
                  </p>
                </form>
              </CardContent>
            </Card>

            <div className="text-center mt-4">
              <Link href={`/order/${orderNumber}`} className="text-primary hover:underline">
                Back to Order Details
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  )
}