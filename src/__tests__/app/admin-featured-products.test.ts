jest.mock('@/lib/auth', () => ({
  auth: jest.fn(),
}))

jest.mock('@/lib/prisma', () => ({
  __esModule: true,
  default: {
    $transaction: jest.fn(),
    product: {
      create: jest.fn(),
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  },
}))

jest.mock('next/cache', () => ({
  revalidatePath: jest.fn(),
}))

import { auth } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { POST } from '@/app/api/admin/products/route'
import { PUT } from '@/app/api/admin/products/[id]/route'

const mockTransactionUpdateMany = jest.fn()
const mockTransactionCreate = jest.fn()
const mockTransactionUpdate = jest.fn()
const transactionProduct = {
  updateMany: mockTransactionUpdateMany,
  create: mockTransactionCreate,
  update: mockTransactionUpdate,
}

const featuredProduct = {
  id: 'featured-product',
  name: 'Featured Product',
  slug: 'featured-product',
  categoryId: 'category-1',
  priceBDT: 100,
  status: 'PUBLISHED',
  isFeatured: true,
  images: [],
  category: { id: 'category-1', name: 'Skincare', slug: 'skincare' },
}

const productInput = {
  name: 'Featured Product',
  slug: 'featured-product',
  categoryId: 'category-1',
  priceBDT: 100,
  status: 'PUBLISHED',
  isFeatured: true,
}

describe('multiple featured products', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    jest.mocked(auth).mockResolvedValue({ user: { role: 'ADMIN' } } as never)
    mockTransactionUpdateMany.mockResolvedValue({ count: 1 })
    mockTransactionCreate.mockResolvedValue(featuredProduct)
    mockTransactionUpdate.mockResolvedValue(featuredProduct)
    jest.mocked(prisma.$transaction).mockImplementation(async (operation) => {
      if (typeof operation !== 'function') {
        throw new Error('Expected an interactive transaction')
      }
      return operation({ product: transactionProduct } as never)
    })
  })

  it('keeps existing featured products when creating another featured product', async () => {
    jest.mocked(prisma.product.findUnique).mockResolvedValue(null)
    jest.mocked(prisma.product.create).mockResolvedValue(featuredProduct as never)

    const response = await POST(
      new Request('http://localhost/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productInput),
      })
    )

    expect(response.status).toBe(201)
    expect(mockTransactionUpdateMany).not.toHaveBeenCalled()
    expect(prisma.product.create).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ isFeatured: true }) })
    )
  })

  it('keeps other featured products when featuring an existing product', async () => {
    jest.mocked(prisma.product.findFirst).mockResolvedValue(null)
    jest.mocked(prisma.product.update).mockResolvedValue(featuredProduct as never)
    jest.mocked(prisma.product.findUnique).mockResolvedValue(featuredProduct as never)

    const response = await PUT(
      new Request('http://localhost/api/admin/products/featured-product', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productInput),
      }),
      { params: Promise.resolve({ id: 'featured-product' }) }
    )

    expect(response.status).toBe(200)
    expect(mockTransactionUpdateMany).not.toHaveBeenCalled()
    expect(prisma.product.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ isFeatured: true }) })
    )
  })
})
