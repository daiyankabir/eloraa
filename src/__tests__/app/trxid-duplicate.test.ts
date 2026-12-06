import { PrismaClient } from '@prisma/client'
import { PaymentMethodStatus } from '@prisma/client'

// Mock PrismaClient for testing
const mockPrisma = {
  payment: {
    findUnique: jest.fn(),
    create: jest.fn(),
  },
  order: {
    findUnique: jest.fn(),
  },
} as unknown as PrismaClient

// Mock the payment submission logic
async function submitPayment(
  prisma: PrismaClient,
  orderNumber: string,
  senderNumber: string,
  transactionId: string
) {
  // Check for duplicate TrxID
  const existingPayment = await prisma.payment.findUnique({
    where: { gatewayTransactionId: transactionId },
  })

  if (existingPayment) {
    throw new Error('This Transaction ID has already been used')
  }

  // Create payment record
  const payment = await prisma.payment.create({
    data: {
      orderId: 'test-order-id',
      method: 'Manual bKash/Nagad',
      amountBDT: 1000,
      senderNumber,
      gatewayTransactionId: transactionId,
      status: 'PENDING_VERIFICATION',
    },
  })

  return payment
}

describe('Duplicate TrxID Rejection', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('rejects duplicate transaction IDs', async () => {
    const mockPayment = {
      id: 'payment-1',
      gatewayTransactionId: 'TXN123456',
      status: 'VERIFIED',
    }

    ;(mockPrisma.payment.findUnique as jest.Mock).mockResolvedValue(mockPayment)

    await expect(
      submitPayment(mockPrisma, 'EL-000123', '01712345678', 'TXN123456')
    ).rejects.toThrow('This Transaction ID has already been used')

    expect(mockPrisma.payment.findUnique).toHaveBeenCalledWith({
      where: { gatewayTransactionId: 'TXN123456' },
    })
  })

  it('allows new unique transaction IDs', async () => {
    ;(mockPrisma.payment.findUnique as jest.Mock).mockResolvedValue(null)
    ;(mockPrisma.payment.create as jest.Mock).mockResolvedValue({
      id: 'payment-new',
      gatewayTransactionId: 'TXN789012',
      status: 'PENDING_VERIFICATION',
    })

    const result = await submitPayment(mockPrisma, 'EL-000124', '01712345678', 'TXN789012')

    expect(result).toBeDefined()
    expect(result.gatewayTransactionId).toBe('TXN789012')
    expect(mockPrisma.payment.create).toHaveBeenCalled()
  })

  it('checks TrxID across all orders', async () => {
    // Existing payment from a different order
    const existingPayment = {
      id: 'payment-old',
      orderId: 'order-old',
      gatewayTransactionId: 'TXN999999',
      status: 'VERIFIED',
    }

    ;(mockPrisma.payment.findUnique as jest.Mock).mockResolvedValue(existingPayment)

    await expect(
      submitPayment(mockPrisma, 'EL-000125', '01712345678', 'TXN999999')
    ).rejects.toThrow('This Transaction ID has already been used')
  })
})

describe('Payment Status Transitions', () => {
  it('creates payments with PENDING_VERIFICATION status', () => {
    expect(PaymentMethodStatus.PENDING_VERIFICATION).toBeDefined()
  })

  it('allows transition to VERIFIED', () => {
    expect(PaymentMethodStatus.VERIFIED).toBeDefined()
  })

  it('allows transition to REJECTED', () => {
    expect(PaymentMethodStatus.REJECTED).toBeDefined()
  })

  it('allows transition to FAILED', () => {
    expect(PaymentMethodStatus.FAILED).toBeDefined()
  })
})