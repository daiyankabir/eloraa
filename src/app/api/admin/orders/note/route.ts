import { auth } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { NextResponse } from 'next/server'
import { z } from 'zod'

const noteSchema = z.object({
  orderId: z.string().min(1),
  note: z.string().optional(),
})

export async function POST(request: Request) {
  const session = await auth()
  
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const validated = noteSchema.parse(body)

    // Store note in order's notes field (append with timestamp)
    const order = await prisma.order.findUnique({
      where: { id: validated.orderId },
      select: { notes: true },
    })

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    const timestamp = new Date().toISOString()
    const adminName = session.user.name || 'Admin'
    const newNote = validated.note
      ? `${order.notes ? order.notes + '\n\n' : ''}[${timestamp}] ${adminName}: ${validated.note}`
      : order.notes

    await prisma.order.update({
      where: { id: validated.orderId },
      data: { notes: newNote },
    })

    return NextResponse.json({ success: true, note: newNote })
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
    console.error('Note update error:', error)
    return NextResponse.json({ error: 'Failed to save note' }, { status: 500 })
  }
}