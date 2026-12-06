import { auth } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const session = await auth()
  
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const search = searchParams.get('search')
  const status = searchParams.get('status')
  const paymentStatus = searchParams.get('paymentStatus')
  const pendingPayments = searchParams.get('pendingPayments')
  const dateFrom = searchParams.get('dateFrom')
  const dateTo = searchParams.get('dateTo')

  const where: any = {}

  if (search) {
    where.OR = [
      { orderNumber: { contains: search, mode: 'insensitive' } },
      { guestName: { contains: search, mode: 'insensitive' } },
      { guestPhone: { contains: search, mode: 'insensitive' } },
      { user: { name: { contains: search, mode: 'insensitive' } } },
    ]
  }
  if (status) where.orderStatus = status
  if (paymentStatus) where.paymentStatus = paymentStatus
  if (pendingPayments === 'true') {
    where.payments = { some: { status: 'PENDING_VERIFICATION' } }
  }
  if (dateFrom || dateTo) {
    where.createdAt = {}
    if (dateFrom) where.createdAt.gte = new Date(dateFrom)
    if (dateTo) where.createdAt.lte = new Date(dateTo)
  }

  const orders = await prisma.order.findMany({
    where,
    include: {
      user: { select: { id: true, name: true, email: true } },
      items: { include: { product: { select: { name: true } } } },
      payments: true,
    },
    orderBy: { createdAt: 'desc' },
  })

  // Generate CSV
  const headers = [
    'Order Number',
    'Date',
    'Customer Name',
    'Customer Phone',
    'Customer Email',
    'User ID',
    'Shipping Address',
    'District',
    'Notes',
    'Original Fulfillment Name',
    'Original Fulfillment Start',
    'Original Fulfillment End',
    'Original Delivery Estimate',
    'Subtotal (BDT)',
    'Delivery Fee (BDT)',
    'Total (BDT)',
    'Payment Option',
    'Amount Due Now (BDT)',
    'Amount Due Later (BDT)',
    'Payment Status',
    'Order Status',
    'Items',
    'Payments',
  ]

  const rows = orders.map((order) => [
    order.orderNumber,
    order.createdAt.toISOString(),
    order.guestName || order.user?.name || '',
    order.guestPhone || '',
    order.guestEmail || order.user?.email || '',
    order.userId || '',
    order.shippingAddress.replace(/\n/g, ' '),
    order.district,
    (order.notes || '').replace(/\n/g, ' '),
    order.legacyFulfillmentName || '',
    order.legacyFulfillmentStartAt?.toISOString() || '',
    order.legacyFulfillmentEndAt?.toISOString() || '',
    order.legacyDeliveryEstimate || '',
    order.subtotalBDT.toString(),
    order.deliveryFeeBDT.toString(),
    order.totalBDT.toString(),
    order.paymentOption,
    order.amountDueNowBDT.toString(),
    order.amountDueLaterBDT.toString(),
    order.paymentStatus,
    order.orderStatus,
    order.items.map((i) => `${i.nameSnapshot} x${i.quantity}`).join('; '),
    order.payments.map((p) => `${p.method} ${p.amountBDT} ${p.status}`).join('; '),
  ])

  const csv = [headers.join(','), ...rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))].join('\n')

  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': `attachment; filename="orders-${new Date().toISOString().split('T')[0]}.csv"`,
    },
  })
}