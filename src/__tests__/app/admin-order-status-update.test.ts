import { auth } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { POST } from '@/app/api/admin/orders/status/route'

jest.mock('@/lib/auth', () => ({
  auth: jest.fn(),
}))

jest.mock('@/lib/prisma', () => ({
  __esModule: true,
  default: {
    order: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    orderStatusHistory: {
      create: jest.fn(),
    },
    $transaction: jest.fn(),
  },
}))

describe('admin order status update form', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    jest.mocked(auth).mockResolvedValue({
      user: { id: 'admin-1', role: 'ADMIN' },
    } as never)
    jest.mocked(prisma.order.findUnique).mockResolvedValue({ id: 'order-1' } as never)
    jest.mocked(prisma.order.update).mockReturnValue(Promise.resolve({}) as never)
    jest.mocked(prisma.orderStatusHistory.create).mockReturnValue(Promise.resolve({}) as never)
    jest.mocked(prisma.$transaction).mockResolvedValue([] as never)
  })

  it('updates and redirects after a native form submission', async () => {
    const formData = new FormData()
    formData.set('orderId', 'order-1')
    formData.set('status', 'CONFIRMED')
    formData.set('note', 'Confirmed with customer')

    const response = await POST(new Request('http://localhost/api/admin/orders/status', {
      method: 'POST',
      body: formData,
    }))

    expect(response.status).toBe(303)
    expect(response.headers.get('location')).toBe('http://localhost/admin/orders/order-1')
    expect(prisma.$transaction).toHaveBeenCalledTimes(1)
    expect(prisma.order.update).toHaveBeenCalledWith({
      where: { id: 'order-1' },
      data: { orderStatus: 'CONFIRMED' },
    })
    expect(prisma.orderStatusHistory.create).toHaveBeenCalledWith({
      data: {
        orderId: 'order-1',
        status: 'CONFIRMED',
        note: 'Confirmed with customer',
      },
    })
  })
})
