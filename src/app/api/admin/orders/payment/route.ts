import { auth } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { NextResponse } from 'next/server'
import { z } from 'zod'

const paymentSchema = z.object({
  orderId: z.string().min(1),
  method: z.string().min(1),
  amountBDT: z.number().int().min(1).max(100000000),
  senderNumber: z.string().optional(),
  gatewayTransactionId: z.string().optional(),
  adminNote: z.string().optional(),
})

export async function POST(request: Request) {
  const session = await auth()
  
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const validated = paymentSchema.parse(body)

    // Check for duplicate TrxID
    if (validated.gatewayTransactionId) {
      const existing = await prisma.payment.findUnique({
        where: { gatewayTransactionId: validated.gatewayTransactionId },
      })
      if (existing) {
        return NextResponse.json(
          { error: 'Transaction ID already exists', fieldErrors: { gatewayTransactionId: 'This TrxID has already been used' } },
          { status: 400 }
        )
      }
    }

    const order = await prisma.order.findUnique({
      where: { id: validated.orderId },
    })

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }
    if (validated.amountBDT > order.totalBDT) {
      return NextResponse.json(
        { error: 'Payment amount cannot exceed the order total' },
        { status: 400 }
      )
    }

    // Create payment as VERIFIED (admin recorded)
    const payment = await prisma.payment.create({
      data: {
        orderId: validated.orderId,
        method: validated.method,
        amountBDT: validated.amountBDT,
        senderNumber: validated.senderNumber,
        gatewayTransactionId: validated.gatewayTransactionId,
        status: 'VERIFIED',
        adminNote: validated.adminNote,
      },
    })

    // Recalculate payment status
    const payments = await prisma.payment.findMany({
      where: { orderId: validated.orderId, status: 'VERIFIED' },
    })
    const totalPaid = payments.reduce((sum, p) => sum + p.amountBDT, 0)

    let paymentStatus = order.paymentStatus
    if (totalPaid >= order.totalBDT) {
      paymentStatus = 'PAID'
    } else if (totalPaid > 0) {
      paymentStatus = 'PARTIALLY_PAID'
    } else {
      paymentStatus = 'UNPAID'
    }

    await prisma.order.update({
      where: { id: validated.orderId },
      data: { paymentStatus },
    })

    return NextResponse.json(payment, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      const fieldErrors: Record<string, string> = {}
      error.issues.forEach((e) => {
        const path = e.path.join('.')
        fieldErrors[path] = e.message
      })
      return NextResponse.json(
        { error: 'Validation failed', fieldErrors },
        { status: 400 }
      )
    }
    console.error('Payment creation error:', error)
    return NextResponse.json({ error: 'Failed to record payment' }, { status: 500 })
  }
}