jest.mock('@/lib/auth', () => ({
  auth: jest.fn().mockResolvedValue(null),
}))

jest.mock('@/lib/prisma', () => ({
  __esModule: true,
  default: {
    product: {
      findMany: jest.fn(),
    },
    order: {
      findFirst: jest.fn(),
      create: jest.fn(),
    },
  },
}))

jest.mock('@/lib/settings', () => ({
  getStoreMode: jest.fn().mockResolvedValue('ECOMMERCE'),
  getPaymentSettings: jest.fn().mockResolvedValue({
    options: {
      FULL_PAYMENT: { enabled: true, depositPercent: 100 },
      CASH_ON_DELIVERY: { enabled: true, depositPercent: 0 },
    },
    deliveryFee: { dhakaAmount: 60, outsideDhakaAmount: 120 },
  }),
  calculatePaymentAmounts: jest.fn((total: number, depositPercent: number) => {
    const amountDueNow = Math.round(total * (depositPercent / 100))
    return { amountDueNow, amountDueLater: total - amountDueNow }
  }),
}))

import { ProductStatus } from '@prisma/client'
import prisma from '@/lib/prisma'
import { POST } from '@/app/api/orders/route'
import { getStoreMode } from '@/lib/settings'

const product = {
  id: 'product-1',
  name: 'Balea Med Wash Gel',
  slug: 'balea-med-wash-gel',
  description: null,
  brand: 'Balea',
  categoryId: 'category-1',
  priceBDT: 850,
  compareAtPriceBDT: null,
  weightGrams: null,
  expiryNote: null,
  status: ProductStatus.PUBLISHED,
  isFeatured: false,
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  updatedAt: new Date('2026-01-01T00:00:00.000Z'),
}

function createRequest(
  items: Array<{ productId: string; quantity: number }>,
  district = 'Dhaka',
  paymentOption = 'CASH_ON_DELIVERY',
  phone = '01712345678',
  email?: string
) {
  return new Request('http://localhost/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Test Customer',
      phone,
      email,
      address: '123 Test Road, Dhaka',
      district,
      paymentOption,
      items,
    }),
  })
}

describe('order creation', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    jest.mocked(prisma.product.findMany).mockResolvedValue([product])
    jest.mocked(prisma.order.findFirst).mockResolvedValue(null)
    jest.mocked(prisma.order.create).mockResolvedValue({
      id: 'order-1',
      orderNumber: 'EL-000001',
      items: [],
    } as never)
  })

  it('creates an order for a published product with cash on delivery', async () => {
    const response = await POST(createRequest([{ productId: product.id, quantity: 1 }]))

    expect(response.status).toBe(201)
    expect(prisma.product.findMany).toHaveBeenCalledWith({
      where: { id: { in: [product.id] }, status: 'PUBLISHED' },
    })

    const createArgs = jest.mocked(prisma.order.create).mock.calls[0][0]
    expect(createArgs.data).not.toHaveProperty('batchId')
    expect(createArgs.include).toEqual({ items: true })
    expect(createArgs.data.deliveryFeeBDT).toBe(60)
    expect(createArgs.data.totalBDT).toBe(910)
    expect(createArgs.data.paymentOption).toBe('CASH_ON_DELIVERY')
    expect(createArgs.data.amountDueNowBDT).toBe(0)
    expect(createArgs.data.amountDueLaterBDT).toBe(910)
  })

  it('blocks new order creation in Messenger mode', async () => {
    jest.mocked(getStoreMode).mockResolvedValueOnce('MESSENGER')

    const response = await POST(createRequest([{ productId: product.id, quantity: 1 }]))

    expect(response.status).toBe(403)
    expect(prisma.order.create).not.toHaveBeenCalled()
  })

  it('charges the outside-Dhaka fee for cash on delivery', async () => {
    const response = await POST(createRequest([{ productId: product.id, quantity: 1 }], 'Sylhet', 'CASH_ON_DELIVERY'))

    expect(response.status).toBe(201)
    const createArgs = jest.mocked(prisma.order.create).mock.calls[0][0]
    expect(createArgs.data.deliveryFeeBDT).toBe(120)
    expect(createArgs.data.totalBDT).toBe(970)
    expect(createArgs.data.paymentOption).toBe('CASH_ON_DELIVERY')
    expect(createArgs.data.amountDueNowBDT).toBe(0)
    expect(createArgs.data.amountDueLaterBDT).toBe(970)
  })

  it('allows an empty optional email address', async () => {
    const response = await POST(createRequest([{ productId: product.id, quantity: 1 }], 'Dhaka', 'CASH_ON_DELIVERY', '01712345678', ''))

    expect(response.status).toBe(201)
    const createArgs = jest.mocked(prisma.order.create).mock.calls[0][0]
    expect(createArgs.data.guestEmail).toBeNull()
  })

  it.each([
    ['10-digit number', '0171234567'],
    ['12-digit number', '017123456789'],
    ['invalid mobile prefix', '01012345678'],
  ])('rejects a %s', async (_description, phone) => {
    const response = await POST(createRequest([{ productId: product.id, quantity: 1 }], 'Dhaka', 'CASH_ON_DELIVERY', phone))

    expect(response.status).toBe(400)
    expect(prisma.order.create).not.toHaveBeenCalled()
  })

  it('rejects other payment methods', async () => {
    const response = await POST(createRequest([{ productId: product.id, quantity: 1 }], 'Dhaka', 'FULL_PAYMENT'))

    expect(response.status).toBe(400)
    expect(prisma.order.create).not.toHaveBeenCalled()
  })

  it('enforces the per-product limit after combining duplicate cart lines', async () => {
    const response = await POST(createRequest([
      { productId: product.id, quantity: 100 },
      { productId: product.id, quantity: 1 },
    ]))

    expect(response.status).toBe(400)
    expect(prisma.order.create).not.toHaveBeenCalled()
  })
})
