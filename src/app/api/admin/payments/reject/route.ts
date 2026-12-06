import { auth } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { NextResponse } from 'next/server'
import { z } from 'zod'

const rejectSchema = z.object({
  paymentId: z.string().min(1),
  orderId: z.string().min(1),
  note: z.string().min(1, 'Rejection reason is required'),
})

export async function POST(request: Request) {
  const session = await auth()
  
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const validated = rejectSchema.parse(body)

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

    // Reject payment
    await prisma.payment.update({
      where: { id: validated.paymentId },
      data: {
        status: 'REJECTED',
        adminNote: (payment.adminNote ? payment.adminNote + '\n\n' : '') + `[REJECTED] ${validated.note}`,
      },
    })

    return NextResponse.json({ success: true })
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
    console.error('Payment rejection error:', error)
    return NextResponse.json({ error: 'Failed to reject payment' }, { status: 500 })
  }
}