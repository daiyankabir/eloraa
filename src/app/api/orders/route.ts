import { auth } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getPaymentSettings, calculatePaymentAmounts, getStoreMode } from '@/lib/settings'
import { calculateDistrictDeliveryFee, validateBangladeshPhone } from '@/lib/utils'

const orderItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(1).max(100),
})

const orderSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().refine(validateBangladeshPhone, 'Enter a valid 11-digit Bangladesh mobile number'),
  email: z.string().trim().email().max(254).optional().nullable().or(z.literal('')),
  address: z.string().trim().min(10).max(500),
  district: z.string().trim().min(2).max(100),
  notes: z.string().trim().max(1000).optional().nullable(),
  paymentOption: z.literal('CASH_ON_DELIVERY'),
  items: z.array(orderItemSchema).min(1).max(50),
})

export async function POST(request: Request) {
  try {
    if (await getStoreMode() === 'MESSENGER') {
      return NextResponse.json(
        { error: 'Online ordering is temporarily unavailable. Please contact us on Messenger.' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const validated = orderSchema.parse(body)

    // Delivery fees are configurable; checkout only accepts cash on delivery.
    const paymentSettings = await getPaymentSettings()

    // Verify products and calculate totals
    const quantitiesByProduct = new Map<string, number>()
    for (const item of validated.items) {
      quantitiesByProduct.set(item.productId, (quantitiesByProduct.get(item.productId) ?? 0) + item.quantity)
    }
    const productIds = Array.from(quantitiesByProduct.keys())
    const products = await prisma.product.findMany({
      where: {
        id: { in: productIds },
        status: 'PUBLISHED',
      },
    })

    if (products.length !== productIds.length) {
      return NextResponse.json(
        { error: 'One or more products are unavailable' },
        { status: 400 }
      )
    }

    for (const [productId, quantity] of quantitiesByProduct) {
      const product = products.find(p => p.id === productId)
      if (quantity > 100) {
        return NextResponse.json(
          { error: `Maximum quantity per product is 100${product ? ` (${product.name})` : ''}` },
          { status: 400 }
        )
      }
    }

    // Calculate totals
    let subtotalBDT = 0
    const orderItems = Array.from(quantitiesByProduct.entries()).map(([productId, quantity]) => {
      const product = products.find(p => p.id === productId)!
      const itemTotal = product.priceBDT * quantity
      subtotalBDT += itemTotal
      return {
        productId,
        nameSnapshot: product.name,
        priceSnapshotBDT: product.priceBDT,
        quantity,
      }
    })

    const deliveryFeeBDT = calculateDistrictDeliveryFee(validated.district, paymentSettings.deliveryFee)

    const totalBDT = subtotalBDT + deliveryFeeBDT
    const { amountDueNow, amountDueLater } = calculatePaymentAmounts(totalBDT, 0)
    const amountDueNowBDT = amountDueNow
    const amountDueLaterBDT = amountDueLater

    // Generate order number
    const lastOrder = await prisma.order.findFirst({
      orderBy: { createdAt: 'desc' },
      select: { orderNumber: true },
    })
    const sequence = lastOrder ? parseInt(lastOrder.orderNumber.split('-')[1]) + 1 : 1
    const orderNumber = `EL-${sequence.toString().padStart(6, '0')}`

    // Get user if logged in
    const session = await auth()
    const userId = session?.user?.id

    // Create order
    const order = await prisma.order.create({
      data: {
        orderNumber,
        userId,
        guestName: validated.name,
        guestPhone: validated.phone,
        guestEmail: validated.email || null,
        shippingAddress: validated.address,
        district: validated.district,
        notes: validated.notes,
        subtotalBDT,
        deliveryFeeBDT,
        totalBDT,
        paymentOption: 'CASH_ON_DELIVERY',
        amountDueNowBDT,
        amountDueLaterBDT,
        items: {
          create: orderItems,
        },
      },
      include: {
        items: true,
      },
    })

    return NextResponse.json(order, { status: 201 })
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
    console.error('Order creation error:', error)
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 })
  }
}

export async function GET(request: Request) {
  const session = await auth()
  
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const orderNumber = searchParams.get('orderNumber')
  const phone = searchParams.get('phone')

  const where: any = {}

  if (session.user.role === 'ADMIN') {
    // Admin can see all orders
  } else {
    // Customers can only see their own orders
    where.userId = session.user.id
  }

  if (orderNumber) where.orderNumber = orderNumber
  if (phone) where.guestPhone = phone

  const orders = await prisma.order.findMany({
    where,
    include: {
      items: { include: { product: { select: { name: true, images: { take: 1, orderBy: { sortOrder: 'asc' } } } } } },
      payments: true,
      statusHistory: { orderBy: { changedAt: 'desc' } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json(orders)
}