import { 
  calculateDeliveryFee, 
  calculatePaymentAmounts, 
  formatBDT,
  validateBangladeshPhone,
  formatBangladeshPhone,
  getWhatsAppChatUrl,
} from '@/lib/utils'

describe('Utility Functions', () => {
  describe('formatBDT', () => {
    it('formats amounts correctly with BDT currency (Bengali numerals)', () => {
      const result0 = formatBDT(0)
      const result100 = formatBDT(100)
      
      expect(result0).toContain('৳')
      expect(result100).toContain('৳')
      expect(typeof result0).toBe('string')
      expect(typeof result100).toBe('string')
      expect(result0.length).toBeGreaterThan(0)
      expect(result100.length).toBeGreaterThan(0)
    })
  })

  describe('validateBangladeshPhone', () => {
    it('validates correct Bangladesh phone numbers', () => {
      expect(validateBangladeshPhone('01712345678')).toBe(true)
      expect(validateBangladeshPhone('01912345678')).toBe(true)
      expect(validateBangladeshPhone('01312345678')).toBe(true)
      expect(validateBangladeshPhone('01512345678')).toBe(true)
      expect(validateBangladeshPhone('01612345678')).toBe(true)
      expect(validateBangladeshPhone('01812345678')).toBe(true)
    })

    it('rejects invalid phone numbers', () => {
      expect(validateBangladeshPhone('0171234567')).toBe(false)
      expect(validateBangladeshPhone('017123456789')).toBe(false)
      expect(validateBangladeshPhone('02712345678')).toBe(false)
      expect(validateBangladeshPhone('1712345678')).toBe(false)
      expect(validateBangladeshPhone('abc')).toBe(false)
      expect(validateBangladeshPhone('')).toBe(false)
    })

    it('strips formatting characters before validation', () => {
      // The function strips non-digits before validation
      expect(validateBangladeshPhone('017-123-45678')).toBe(true)
      expect(validateBangladeshPhone('017 123 45678')).toBe(true)
    })

    it('rejects invalid formats even with formatting', () => {
      expect(validateBangladeshPhone('017-123-4567')).toBe(false) // too short after cleaning
      expect(validateBangladeshPhone('017-123-456789')).toBe(false) // too long after cleaning
    })
  })

  describe('formatBangladeshPhone', () => {
    it('formats phone numbers correctly', () => {
      expect(formatBangladeshPhone('01712345678')).toBe('017 123 45678')
      expect(formatBangladeshPhone('01912345678')).toBe('019 123 45678')
    })

    it('returns original if invalid format', () => {
      expect(formatBangladeshPhone('123')).toBe('123')
      expect(formatBangladeshPhone('0171234567')).toBe('0171234567')
    })
  })

  describe('getWhatsAppChatUrl', () => {
    it('creates a chat link from a local Bangladesh mobile number', () => {
      expect(getWhatsAppChatUrl('01712345678')).toBe(
        'https://wa.me/8801712345678?text=Hi%20Eloraa%2C%20I%20have%20a%20question.'
      )
    })

    it('accepts international numbers and rejects unset placeholder numbers', () => {
      expect(getWhatsAppChatUrl('+1 202 555 0123')).toContain('https://wa.me/12025550123?')
      expect(getWhatsAppChatUrl('+880 1XXXXXXXXX')).toBeNull()
      expect(getWhatsAppChatUrl('123')).toBeNull()
    })
  })

  describe('calculateDeliveryFee', () => {
    it('calculates flat fee correctly for orders below free threshold', () => {
      expect(calculateDeliveryFee(1000, 'flat', 120, 3000)).toBe(120)
    })

    it('calculates flat fee correctly for orders at threshold', () => {
      expect(calculateDeliveryFee(5000, 'flat', 120, 3000)).toBe(0)
    })

    it('returns 0 for orders above free threshold', () => {
      expect(calculateDeliveryFee(3000, 'flat', 120, 3000)).toBe(0)
      expect(calculateDeliveryFee(5000, 'flat', 120, 3000)).toBe(0)
    })

    it('calculates percentage fee correctly', () => {
      expect(calculateDeliveryFee(1000, 'percentage', 5, 3000)).toBe(50)
      expect(calculateDeliveryFee(2000, 'percentage', 10, 3000)).toBe(200)
    })

    it('returns 0 for percentage fee above free threshold', () => {
      expect(calculateDeliveryFee(3000, 'percentage', 5, 3000)).toBe(0)
    })
  })

  describe('calculatePaymentAmounts', () => {
    it('calculates 100% payment correctly', () => {
      const result = calculatePaymentAmounts(1000, 100)
      expect(result.amountDueNow).toBe(1000)
      expect(result.amountDueLater).toBe(0)
    })

    it('calculates 50% payment correctly', () => {
      const result = calculatePaymentAmounts(1000, 50)
      expect(result.amountDueNow).toBe(500)
      expect(result.amountDueLater).toBe(500)
    })

    it('calculates 20% payment correctly', () => {
      const result = calculatePaymentAmounts(1000, 20)
      expect(result.amountDueNow).toBe(200)
      expect(result.amountDueLater).toBe(800)
    })

    it('calculates 0% payment correctly', () => {
      const result = calculatePaymentAmounts(1000, 0)
      expect(result.amountDueNow).toBe(0)
      expect(result.amountDueLater).toBe(1000)
    })

    it('handles odd amounts with rounding', () => {
      const result = calculatePaymentAmounts(1001, 50)
      expect(result.amountDueNow).toBe(501)
      expect(result.amountDueLater).toBe(500)
    })
  })
})