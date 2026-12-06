import { auth } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { NextResponse } from 'next/server'
import { z } from 'zod'
import { PaymentStatus } from '@prisma/client'

const verifySchema = z.object({
  paymentId: z.string().min(1),
  orderId: z.string().min(1),
})

export async function POST(request: Request) {
  const session = await auth()
  
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const validated = verifySchema.parse(body)

    const payment = await prisma.payment.findUnique({
      where: { id: validated.paymentId },
      include: { order: true },
    })

    if (!payment) {
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 })
    }

    if (payment.orderId !== validated.orderId) {
      return NextResponse.json({ error: 'Payment does not belong to this order' }, { status: 400 })
    }

    if (payment.status !== 'PENDING_VERIFICATION') {
      return NextResponse.json({ error: 'Payment is not pending verification' }, { status: 400 })
    }

    // Verify payment
    await prisma.$transaction([
      prisma.payment.update({
        where: { id: validated.paymentId },
        data: { status: 'VERIFIED' },
      }),
      // Recalculate order payment status
      prisma.order.update({
        where: { id: validated.orderId },
        data: {
          paymentStatus: 'PARTIALLY_PAID', // Will be recalculated below
        },
      }),
    ])

    // Recalculate total paid
    const verifiedPayments = await prisma.payment.findMany({
      where: { orderId: validated.orderId, status: 'VERIFIED' },
    })
    const totalPaid = verifiedPayments.reduce((sum, p) => sum + p.amountBDT, 0)

    const order = await prisma.order.findUnique({
      where: { id: validated.orderId },
    })

    let paymentStatus: PaymentStatus = 'UNPAID'
    if (totalPaid >= (order?.totalBDT || 0)) {
      paymentStatus = 'PAID'
    } else if (totalPaid > 0) {
      paymentStatus = 'PARTIALLY_PAID'
    }

    await prisma.order.update({
      where: { id: validated.orderId },
      data: { paymentStatus },
    })

    return NextResponse.json({ success: true })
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
    console.error('Payment verification error:', error)
    return NextResponse.json({ error: 'Failed to verify payment' }, { status: 500 })
  }
}