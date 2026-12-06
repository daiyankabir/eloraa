import { getAllPaymentProviders, getPaymentProvider } from '@/lib/payments'
import { ManualPaymentProvider } from '@/lib/payments/manual'

describe('Admin Auth & Payment Providers', () => {
  describe('Payment Provider System', () => {
    it('registers manual payment providers', () => {
      const providers = getAllPaymentProviders()
      expect(providers.has('manual_bkash_nagad')).toBe(true)
      expect(providers.has('manual_balance')).toBe(true)
    })

    it('returns correct provider for option key', () => {
      const provider = getPaymentProvider('manual_bkash_nagad')
      expect(provider).toBeDefined()
      expect(provider?.id).toBe('manual_bkash_nagad')
    })

    it('returns undefined for unknown provider', () => {
      const provider = getPaymentProvider('unknown_provider')
      expect(provider).toBeUndefined()
    })
  })

  describe('Manual Payment Provider', () => {
    it('has correct configuration', () => {
      expect(ManualPaymentProvider.id).toBe('manual_bkash_nagad')
      expect(ManualPaymentProvider.name).toBe('Manual bKash/Nagad')
      expect(ManualPaymentProvider.enabled).toBe(true)
    })

    it('generates payment instructions with required fields', () => {
      const mockOrder = {
        orderNumber: 'EL-000123',
      }
      const instructions = ManualPaymentProvider.getInstructions({
        order: mockOrder as any,
        amount: 1000,
        bkashNumber: '01712345678',
        nagadNumber: '01912345678',
      })

      expect(instructions).toContain('EL-000123')
      // formatBDT(1000) returns Bengali numerals "১,০০০" 
      expect(instructions).toContain('১,০০০')
      expect(instructions).toContain('01712345678')
      expect(instructions).toContain('01912345678')
    })

    it('createPayment returns instructions not redirect URL', async () => {
      const result = await ManualPaymentProvider.createPayment({
        order: { orderNumber: 'EL-000123' } as any,
        amount: 1000,
        currency: 'BDT',
        returnUrl: 'http://localhost:3000/return',
        cancelUrl: 'http://localhost:3000/cancel',
        bkashNumber: '01712345678',
        nagadNumber: '01912345678',
      })

      expect(result.success).toBe(true)
      expect(result.providerData).toBeDefined()
      expect(result.paymentUrl).toBeUndefined() // Manual payments don't redirect
    })

    it('verifyPayment returns success for verified payments', async () => {
      const result = await ManualPaymentProvider.verifyPayment({
        order: {} as any,
        payment: { amountBDT: 1000, gatewayTransactionId: 'TXN123' } as any,
      })

      expect(result.success).toBe(true)
      expect(result.status).toBe('VERIFIED')
      expect(result.amountVerified).toBe(1000)
    })
  })
})