import { auth } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { NextResponse } from 'next/server'
import { z } from 'zod'

const productSchema = z.object({
  name: z.string().min(1).max(200),
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/),
  description: z.string().optional().nullable(),
  brand: z.string().optional().nullable(),
  categoryId: z.string().min(1),
  priceBDT: z.number().int().min(0),
  compareAtPriceBDT: z.number().int().min(0).optional().nullable(),
  weightGrams: z.number().int().min(0).optional().nullable(),
  expiryNote: z.string().optional().nullable(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'UNAVAILABLE', 'ARCHIVED']),
  isFeatured: z.boolean().optional(),
  images: z.array(z.object({
    url: z.string().url(),
    sortOrder: z.number().int().min(0),
  })).optional(),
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

  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      category: true,
      images: { orderBy: { sortOrder: 'asc' } },
    },
  })

  if (!product) {
    return NextResponse.json({ error: 'Product not found' }, { status: 404 })
  }

  return NextResponse.json(product)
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
    const validated = productSchema.parse(body)

    // Check slug uniqueness (excluding current product)
    const existing = await prisma.product.findFirst({
      where: { slug: validated.slug, NOT: { id } },
    })
    if (existing) {
      return NextResponse.json(
        { error: 'Slug already exists', fieldErrors: { slug: 'This slug is already in use' } },
        { status: 400 }
      )
    }

    // Update product
    const product = await prisma.$transaction(async (transaction) => {
      if (validated.isFeatured) {
        await transaction.product.updateMany({
          where: { isFeatured: true, id: { not: id } },
          data: { isFeatured: false },
        })
      }

      return transaction.product.update({
        where: { id },
        data: {
          name: validated.name,
          slug: validated.slug,
          description: validated.description,
          brand: validated.brand,
          categoryId: validated.categoryId,
          priceBDT: validated.priceBDT,
          compareAtPriceBDT: validated.compareAtPriceBDT,
          weightGrams: validated.weightGrams,
          expiryNote: validated.expiryNote,
          status: validated.status,
          isFeatured: validated.isFeatured,
        },
        include: { images: true, category: true },
      })
    })

    // Handle images if provided
    if (validated.images !== undefined) {
      // Delete existing images
      await prisma.productImage.deleteMany({ where: { productId: id } })
      
      // Create new images
      if (validated.images.length > 0) {
        await prisma.productImage.createMany({
          data: validated.images.map((img) => ({
            productId: id,
            url: img.url,
            sortOrder: img.sortOrder,
          })),
        })
      }
    }

    // Return updated product with images
    const updated = await prisma.product.findUnique({
      where: { id },
      include: { images: { orderBy: { sortOrder: 'asc' } }, category: true },
    })

    revalidatePath('/', 'layout')
    return NextResponse.json(updated)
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
    console.error('Product update error:', error)
    return NextResponse.json({ error: 'Failed to update product' }, { status: 500 })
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
    // Check if product has order items
    const orderItems = await prisma.orderItem.count({ where: { productId: id } })
    if (orderItems > 0) {
      return NextResponse.json(
        { error: 'Cannot delete product that has been ordered' },
        { status: 400 }
      )
    }

    // Delete product (cascades to images)
    await prisma.product.delete({ where: { id } })
    revalidatePath('/', 'layout')

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Product deletion error:', error)
    return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 })
  }
}