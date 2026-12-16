import { auth } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { NextResponse } from 'next/server'
import { z } from 'zod'

const statusSchema = z.object({
  orderId: z.string().min(1),
  status: z.enum([
    'PLACED', 'CONFIRMED', 'PURCHASED_IN_GERMANY', 'SHIPPED_BY_AIR',
    'CUSTOMS', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'
  ]),
  note: z.string().optional(),
})

export async function POST(request: Request) {
  const session = await auth()
  
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const isJsonRequest = request.headers.get('content-type')?.includes('application/json') ?? false
    const body = isJsonRequest
      ? await request.json()
      : Object.fromEntries(await request.formData())
    const validated = statusSchema.parse(body)

    // Get current order
    const order = await prisma.order.findUnique({
      where: { id: validated.orderId },
    })

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    // Update order status and create history
    await prisma.$transaction([
      prisma.order.update({
        where: { id: validated.orderId },
        data: { orderStatus: validated.status },
      }),
      prisma.orderStatusHistory.create({
        data: {
          orderId: validated.orderId,
          status: validated.status,
          note: validated.note,
        },
      }),
    ])

    if (!isJsonRequest) {
      return NextResponse.redirect(new URL(`/admin/orders/${validated.orderId}`, request.url), 303)
    }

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
    console.error('Status update error:', error)
    return NextResponse.json({ error: 'Failed to update status' }, { status: 500 })
  }
}