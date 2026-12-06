import { auth } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getPaymentSettings, calculateDeliveryFee, calculatePaymentAmounts } from '@/lib/settings'
import { getActiveBatch } from '@/lib/utils'

const orderItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(1).max(100),
})

const orderSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(11).max(20),
  email: z.string().email().max(254).optional().nullable(),
  address: z.string().trim().min(10).max(500),
  district: z.string().trim().min(2).max(100),
  notes: z.string().trim().max(1000).optional().nullable(),
  paymentOption: z.string().min(1),
  items: z.array(orderItemSchema).min(1).max(50),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const validated = orderSchema.parse(body)

    // Get active batch
    const batch = await getActiveBatch()
    if (!batch) {
      return NextResponse.json(
        { error: 'No active pre-order batch' },
        { status: 400 }
      )
    }

    // Check batch is open
    const now = new Date()
    if (batch.openDate > now || batch.closeDate < now) {
      return NextResponse.json(
        { error: 'Pre-order batch is not currently accepting orders' },
        { status: 400 }
      )
    }

    // Get payment settings
    const paymentSettings = await getPaymentSettings()
    const paymentOption = paymentSettings.options[validated.paymentOption as keyof typeof paymentSettings.options]

    if (!paymentOption || !paymentOption.enabled) {
      return NextResponse.json(
        { error: 'Invalid or disabled payment option' },
        { status: 400 }
      )
    }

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
      include: { batchProducts: { where: { batchId: batch.id } } },
    })

    if (products.length !== productIds.length) {
      return NextResponse.json(
        { error: 'One or more products not available in current batch' },
        { status: 400 }
      )
    }

    // Check product quantities against batch limits
    for (const [productId, quantity] of quantitiesByProduct) {
      const product = products.find(p => p.id === productId)
      const batchProduct = product?.batchProducts[0]
      if (batchProduct?.maxQuantity && quantity > batchProduct.maxQuantity) {
        return NextResponse.json(
          { error: `Quantity exceeds maximum allowed for ${product?.name}` },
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

    const deliveryFeeBDT = calculateDeliveryFee(
      subtotalBDT,
      paymentSettings.deliveryFee.type,
      paymentSettings.deliveryFee.amount,
      paymentSettings.deliveryFee.freeAbove
    )

    const totalBDT = subtotalBDT + deliveryFeeBDT
    const { amountDueNow, amountDueLater } = calculatePaymentAmounts(totalBDT, paymentOption.depositPercent)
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
        guestEmail: validated.email,
        shippingAddress: validated.address,
        district: validated.district,
        notes: validated.notes,
        batchId: batch.id,
        subtotalBDT,
        deliveryFeeBDT,
        totalBDT,
        paymentOption: validated.paymentOption,
        amountDueNowBDT,
        amountDueLaterBDT,
        items: {
          create: orderItems,
        },
      },
      include: {
        items: true,
        batch: true,
      },
    })

    return NextResponse.json(order, { status: 201 })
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
      batch: true,
      payments: true,
      statusHistory: { orderBy: { changedAt: 'desc' } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json(orders)
}