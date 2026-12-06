import { auth } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { NextResponse } from 'next/server'
import { z } from 'zod'

const batchSchema = z.object({
  name: z.string().min(1).max(100),
  openDate: z.string().datetime(),
  closeDate: z.string().datetime(),
  estimatedDeliveryText: z.string().min(1),
  isActive: z.boolean().default(false),
  productIds: z.array(z.string()).default([]),
})

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params

  const batch = await prisma.preorderBatch.findUnique({
    where: { id },
    include: {
      batchProducts: {
        include: { product: { select: { id: true, name: true, priceBDT: true } } },
      },
      _count: { select: { orders: true } },
    },
  })

  if (!batch) {
    return NextResponse.json({ error: 'Batch not found' }, { status: 404 })
  }

  return NextResponse.json(batch)
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params

  try {
    const body = await request.json()
    const validated = batchSchema.parse(body)
    const openDate = new Date(validated.openDate)
    const closeDate = new Date(validated.closeDate)
    if (closeDate <= openDate) {
      return NextResponse.json(
        { error: 'Close date must be after open date' },
        { status: 400 }
      )
    }

    // If setting as active, deactivate other batches
    if (validated.isActive) {
      await prisma.preorderBatch.updateMany({
        where: { isActive: true, NOT: { id } },
        data: { isActive: false },
      })
    }

    // Update batch
    await prisma.preorderBatch.update({
      where: { id },
      data: {
        name: validated.name,
        openDate: new Date(validated.openDate),
        closeDate: new Date(validated.closeDate),
        estimatedDeliveryText: validated.estimatedDeliveryText,
        isActive: validated.isActive,
      },
    })

    // Update batch products
    await prisma.batchProduct.deleteMany({ where: { batchId: id } })
    if (validated.productIds.length > 0) {
      await prisma.batchProduct.createMany({
        data: validated.productIds.map((productId) => ({
          batchId: id,
          productId,
        })),
      })
    }

    // Return updated batch
    const updated = await prisma.preorderBatch.findUnique({
      where: { id },
      include: { batchProducts: true },
    })

    return NextResponse.json(updated)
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
    console.error('Batch update error:', error)
    return NextResponse.json({ error: 'Failed to update batch' }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params

  try {
    const orderCount = await prisma.order.count({ where: { batchId: id } })
    if (orderCount > 0) {
      return NextResponse.json(
        { error: `Cannot delete batch with ${orderCount} orders` },
        { status: 400 }
      )
    }

    await prisma.preorderBatch.delete({ where: { id } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Batch deletion error:', error)
    return NextResponse.json({ error: 'Failed to delete batch' }, { status: 500 })
  }
}