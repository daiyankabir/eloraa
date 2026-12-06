import { calculatePaymentAmounts } from '@/lib/utils'

describe('Payment Options Calculation', () => {
  const testOrderTotal = 5000

  describe('FULL_PAYMENT (100%)', () => {
    it('requires full payment upfront', () => {
      const result = calculatePaymentAmounts(testOrderTotal, 100)
      expect(result.amountDueNow).toBe(testOrderTotal)
      expect(result.amountDueLater).toBe(0)
    })
  })

  describe('HALF_PAYMENT (50%)', () => {
    it('splits payment 50/50', () => {
      const result = calculatePaymentAmounts(testOrderTotal, 50)
      expect(result.amountDueNow).toBe(2500)
      expect(result.amountDueLater).toBe(2500)
    })
  })

  describe('TWENTY_PERCENT (20%)', () => {
    it('requires 20% now, 80% later', () => {
      const result = calculatePaymentAmounts(testOrderTotal, 20)
      expect(result.amountDueNow).toBe(1000)
      expect(result.amountDueLater).toBe(4000)
    })
  })

  describe('CASH_ON_DELIVERY (0%)', () => {
    it('requires no payment upfront', () => {
      const result = calculatePaymentAmounts(testOrderTotal, 0)
      expect(result.amountDueNow).toBe(0)
      expect(result.amountDueLater).toBe(testOrderTotal)
    })
  })

  describe('Edge cases', () => {
    it('handles zero total', () => {
      const result = calculatePaymentAmounts(0, 50)
      expect(result.amountDueNow).toBe(0)
      expect(result.amountDueLater).toBe(0)
    })

    it('handles large amounts', () => {
      const result = calculatePaymentAmounts(1000000, 20)
      expect(result.amountDueNow).toBe(200000)
      expect(result.amountDueLater).toBe(800000)
    })

    it('sum of amounts equals total', () => {
      const depositPercents = [0, 10, 20, 25, 33, 50, 75, 100]
      depositPercents.forEach(percent => {
        const result = calculatePaymentAmounts(testOrderTotal, percent)
        expect(result.amountDueNow + result.amountDueLater).toBe(testOrderTotal)
      })
    })
  })
})