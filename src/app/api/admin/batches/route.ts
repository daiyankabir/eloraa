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

export async function POST(request: Request) {
  const session = await auth()
  
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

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
        where: { isActive: true },
        data: { isActive: false },
      })
    }

    const batch = await prisma.preorderBatch.create({
      data: {
        name: validated.name,
        openDate: new Date(validated.openDate),
        closeDate: new Date(validated.closeDate),
        estimatedDeliveryText: validated.estimatedDeliveryText,
        isActive: validated.isActive,
        batchProducts: validated.productIds.length > 0
          ? {
              create: validated.productIds.map((productId) => ({
                productId,
              })),
            }
          : undefined,
      },
      include: { batchProducts: true },
    })

    return NextResponse.json(batch, { status: 201 })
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
    console.error('Batch creation error:', error)
    return NextResponse.json({ error: 'Failed to create batch' }, { status: 500 })
  }
}

export async function GET(request: Request) {
  const session = await auth()
  
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const page = parseInt(searchParams.get('page') || '1')
  const limit = parseInt(searchParams.get('limit') || '20')
  const search = searchParams.get('search')

  const where: any = {}
  if (search) {
    where.OR = [{ name: { contains: search, mode: 'insensitive' } }]
  }

  const [batches, total] = await Promise.all([
    prisma.preorderBatch.findMany({
      where,
      include: {
        _count: { select: { batchProducts: true, orders: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.preorderBatch.count({ where }),
  ])

  return NextResponse.json({
    batches,
    total,
    totalPages: Math.ceil(total / limit),
    page,
  })
}