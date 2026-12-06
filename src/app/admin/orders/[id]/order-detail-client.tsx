'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { CheckCircle, XCircle, Loader2, AlertTriangle, Edit } from 'lucide-react'
import { formatBDT, formatDateTime } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { Order, Payment, PaymentMethodStatus } from '@prisma/client'

interface OrderDetailClientProps {
  order: Order & {
    payments: Payment[]
    items: any[]
  }
}

const paymentStatusColors: Record<PaymentMethodStatus, string> = {
  PENDING_VERIFICATION: 'bg-yellow-100 text-yellow-800',
  VERIFIED: 'bg-green-100 text-green-800',
  REJECTED: 'bg-red-100 text-red-800',
  FAILED: 'bg-gray-100 text-gray-800',
}

const paymentStatusLabels: Record<PaymentMethodStatus, string> = {
  PENDING_VERIFICATION: 'Pending Verification',
  VERIFIED: 'Verified',
  REJECTED: 'Rejected',
  FAILED: 'Failed',
}

export function OrderDetailClient({ order }: OrderDetailClientProps) {
  const [verifying, setVerifying] = useState<string | null>(null)
  const [rejecting, setRejecting] = useState<{ id: string; note: string } | null>(null)

  const handleVerify = async (paymentId: string) => {
    setVerifying(paymentId)
    try {
      const response = await fetch('/api/admin/payments/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentId, orderId: order.id }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Failed to verify payment')
      }

      window.location.reload()
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to verify payment')
    } finally {
      setVerifying(null)
    }
  }

  const handleReject = async (paymentId: string, note: string) => {
    setRejecting({ id: paymentId, note })
    try {
      const response = await fetch('/api/admin/payments/reject', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentId, orderId: order.id, note }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Failed to reject payment')
      }

      window.location.reload()
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to reject payment')
    } finally {
      setRejecting(null)
    }
  }

  const pendingPayments = order.payments.filter((p) => p.status === 'PENDING_VERIFICATION')
  const otherPayments = order.payments.filter((p) => p.status !== 'PENDING_VERIFICATION')

  return (
    <div className="space-y-6">
      {/* Pending Payments */}
      {pendingPayments.length > 0 && (
        <Card className="border-yellow-200 bg-yellow-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-yellow-800">
              <AlertTriangle className="w-5 h-5" />
              Pending Verification ({pendingPayments.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {pendingPayments.map((payment) => (
                <div key={payment.id} className="p-4 border border-yellow-200 rounded-lg bg-white">
                  <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-5 items-center">
                    <div>
                      <p className="text-sm text-muted-foreground">Method</p>
                      <p className="font-medium">{payment.method}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Amount</p>
                      <p className="font-medium text-lg">{formatBDT(payment.amountBDT)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Sender / TrxID</p>
                      <p className="font-mono text-sm">
                        {payment.senderNumber || '—'}
                        {payment.gatewayTransactionId && (
                          <span className="ml-2 text-xs text-muted-foreground">({payment.gatewayTransactionId})</span>
                        )}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Date</p>
                      <p className="text-sm">{formatDateTime(payment.createdAt)}</p>
                    </div>
                    <div className="flex gap-2 justify-end">
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="destructive" size="sm" disabled={rejecting?.id === payment.id}>
                            <XCircle className="w-4 h-4 mr-1" />
                            Reject
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Reject Payment</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to reject this payment? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleReject(payment.id, (document.getElementById(`reject-note-${payment.id}`) as HTMLTextAreaElement)?.value || '')}
                              className="bg-destructive text-destructive-foreground"
                            >
                              Reject
                            </AlertDialogAction>
                          </AlertDialogFooter>
                          <Textarea
                            id={`reject-note-${payment.id}`}
                            placeholder="Rejection reason (required)..."
                            rows={3}
                            className="w-full mt-4"
                          />
                        </AlertDialogContent>
                      </AlertDialog>
                      <Button
                        variant="default"
                        size="sm"
                        onClick={() => handleVerify(payment.id)}
                        disabled={verifying === payment.id}
                        className="flex-1 sm:flex-none"
                      >
                        {verifying === payment.id ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                            Verifying...
                          </>
                        ) : (
                          <>
                            <CheckCircle className="w-4 h-4 mr-1" />
                            Verify
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* All Payments */}
      <Card>
        <CardHeader>
          <CardTitle>All Payments ({order.payments.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {order.payments.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No payments recorded yet</p>
          ) : (
            <div className="space-y-2">
              {order.payments.map((payment) => (
                <div
                  key={payment.id}
                  className={cn(
                    'p-4 rounded-lg border flex items-center justify-between gap-4',
                    payment.status === 'PENDING_VERIFICATION' && 'border-yellow-200 bg-yellow-50',
                    payment.status === 'VERIFIED' && 'border-green-200 bg-green-50',
                    payment.status === 'REJECTED' && 'border-red-200 bg-red-50',
                    payment.status === 'FAILED' && 'border-gray-200 bg-gray-50'
                  )}
                >
                  <div className="flex-1 grid gap-1 sm:grid-cols-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Method</p>
                      <p className="font-medium">{payment.method}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Amount</p>
                      <p className="font-medium">{formatBDT(payment.amountBDT)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Sender / TrxID</p>
                      <p className="text-sm font-mono">
                        {payment.senderNumber || '—'}
                        {payment.gatewayTransactionId && (
                          <span className="ml-2 text-xs text-muted-foreground">({payment.gatewayTransactionId})</span>
                        )}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Date</p>
                      <p className="text-sm">{formatDateTime(payment.createdAt)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge className={paymentStatusColors[payment.status]}>
                      {paymentStatusLabels[payment.status]}
                    </Badge>
                    {payment.adminNote && (
                      <span className="text-sm text-muted-foreground max-w-[200px] truncate" title={payment.adminNote}>
                        {payment.adminNote}
                      </span>
                    )}
                    {payment.status === 'PENDING_VERIFICATION' && (
                      <>
                        <Button
                          variant="default"
                          size="sm"
                          onClick={() => handleVerify(payment.id)}
                          disabled={verifying === payment.id}
                        >
                          {verifying === payment.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <>
                              <CheckCircle className="w-4 h-4 mr-1" />
                              Verify
                            </>
                          )}
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="destructive" size="sm" disabled={rejecting?.id === payment.id}>
                              <XCircle className="w-4 h-4 mr-1" />
                              Reject
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Reject Payment</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to reject this payment? This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleReject(payment.id, (document.getElementById(`reject-note-${payment.id}`) as HTMLTextAreaElement)?.value || '')}
                                className="bg-destructive text-destructive-foreground"
                              >
                                Reject
                              </AlertDialogAction>
                            </AlertDialogFooter>
                            <Textarea
                              id={`reject-note-${payment.id}`}
                              placeholder="Rejection reason (required)..."
                              rows={3}
                              className="w-full mt-4"
                            />
                          </AlertDialogContent>
                        </AlertDialog>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}