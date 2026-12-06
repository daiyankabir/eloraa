import prisma from '@/lib/prisma'
import { NextResponse } from 'next/server'
import { z } from 'zod'

const submitSchema = z.object({
  orderNumber: z.string().min(1),
  senderNumber: z.string().min(11).refine(
    (phone) => /^01\d{9}$/.test(phone.replace(/\D/g, '')),
    'Invalid Bangladesh phone format'
  ),
  transactionId: z.string().min(1, 'Transaction ID is required'),
  isBalancePayment: z.boolean().optional(),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const validated = submitSchema.parse(body)

    // Find order
    const order = await prisma.order.findUnique({
      where: { orderNumber: validated.orderNumber },
      include: { payments: true },
    })

    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      )
    }

    // Check if order is in a state that accepts payment
    if (!['UNPAID', 'PARTIALLY_PAID'].includes(order.paymentStatus)) {
      return NextResponse.json(
        { error: 'Order is not in a state that accepts payment' },
        { status: 400 }
      )
    }

    // Check for duplicate TrxID
    const existingPayment = await prisma.payment.findUnique({
      where: { gatewayTransactionId: validated.transactionId },
    })

    if (existingPayment) {
      return NextResponse.json(
        { error: 'This Transaction ID has already been used' },
        { status: 400 }
      )
    }

    // Determine amount based on payment type
    const isBalancePayment = validated.isBalancePayment === true
    const amount = isBalancePayment ? order.amountDueLaterBDT : order.amountDueNowBDT

    if (amount <= 0) {
      return NextResponse.json(
        { error: 'No payment due for this type' },
        { status: 400 }
      )
    }

    // Create payment record with PENDING_VERIFICATION status
    const payment = await prisma.payment.create({
      data: {
        orderId: order.id,
        method: isBalancePayment ? 'Manual bKash/Nagad (Balance)' : 'Manual bKash/Nagad',
        amountBDT: amount,
        senderNumber: validated.senderNumber,
        gatewayTransactionId: validated.transactionId,
        status: 'PENDING_VERIFICATION',
      },
    })

    return NextResponse.json({
      success: true,
      paymentId: payment.id,
      message: 'Payment submitted for verification. Our team will verify within 1-2 business hours.',
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      const fieldErrors: Record<string, string> = {}
      error.errors.forEach((e) => {
        const path = e.path.join('.')
        fieldErrors[path] = e.message
      })
      return NextResponse.json(
        { error: 'Validation failed', fieldErrors },
        { status: 400 }
      )
    }
    console.error('Payment submission error:', error)
    return NextResponse.json({ error: 'Failed to submit payment' }, { status: 500 })
  }
}