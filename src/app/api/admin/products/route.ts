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

export async function POST(request: Request) {
  const session = await auth()
  
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const validated = productSchema.parse(body)

    // Check slug uniqueness
    const existing = await prisma.product.findUnique({ where: { slug: validated.slug } })
    if (existing) {
      return NextResponse.json(
        { error: 'Slug already exists', fieldErrors: { slug: 'This slug is already in use' } },
        { status: 400 }
      )
    }

    // Create product with images
    const product = await prisma.$transaction(async (transaction) => {
      if (validated.isFeatured) {
        await transaction.product.updateMany({
          where: { isFeatured: true },
          data: { isFeatured: false },
        })
      }

      return transaction.product.create({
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
          isFeatured: validated.isFeatured ?? false,
          images: validated.images?.length
            ? {
                create: validated.images.map((img) => ({
                  url: img.url,
                  sortOrder: img.sortOrder,
                })),
              }
            : undefined,
        },
        include: { images: true, category: true },
      })
    })

    revalidatePath('/', 'layout')
    return NextResponse.json(product, { status: 201 })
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
    console.error('Product creation error:', error)
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 })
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
  const status = searchParams.get('status')
  const category = searchParams.get('category')

  const where: any = {}

  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { slug: { contains: search, mode: 'insensitive' } },
      { brand: { contains: search, mode: 'insensitive' } },
    ]
  }
  if (status) where.status = status
  if (category) where.categoryId = category

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: {
        category: true,
        images: { orderBy: { sortOrder: 'asc' }, take: 1 },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.product.count({ where }),
  ])

  return NextResponse.json({
    products,
    total,
    totalPages: Math.ceil(total / limit),
    page,
  })
}