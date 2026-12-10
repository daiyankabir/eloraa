jest.mock('@/lib/auth', () => ({
  auth: jest.fn().mockResolvedValue({ user: { role: 'ADMIN' } }),
}))

jest.mock('@/lib/prisma', () => ({
  __esModule: true,
  default: {
    orderItem: {
      count: jest.fn(),
    },
    product: {
      delete: jest.fn(),
    },
  },
}))

jest.mock('next/cache', () => ({
  revalidatePath: jest.fn(),
}))

import { DELETE } from '@/app/api/admin/products/[id]/route'
import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

describe('admin product deletion', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    jest.mocked(prisma.orderItem.count).mockResolvedValue(0)
    jest.mocked(prisma.product.delete).mockResolvedValue({} as never)
  })

  it('invalidates the storefront after successfully deleting a product', async () => {
    const response = await DELETE(
      new Request('http://localhost/api/admin/products/product-1', { method: 'DELETE' }),
      { params: Promise.resolve({ id: 'product-1' }) }
    )

    expect(response.status).toBe(200)
    expect(prisma.product.delete).toHaveBeenCalledWith({ where: { id: 'product-1' } })
    expect(revalidatePath).toHaveBeenCalledWith('/', 'layout')
  })
})
