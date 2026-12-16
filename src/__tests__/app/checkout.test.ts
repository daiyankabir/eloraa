import { validateBangladeshPhone } from '@/lib/utils'

describe('Guest Checkout Validation', () => {
  describe('Phone validation for Bangladesh', () => {
    it('accepts valid Bangladesh phone numbers', () => {
      const validPhones = [
        '01712345678',
        '01912345678',
        '01312345678',
        '01512345678',
        '01612345678',
        '01812345678',
      ]
      validPhones.forEach(phone => {
        expect(validateBangladeshPhone(phone)).toBe(true)
      })
    })

    it('rejects invalid formats', () => {
      const invalidPhones = [
        '1234567890',
        '0171234567',
        '017123456789',
        '01012345678',
        '01212345678',
        '+8801712345678',
        '8801712345678',
        'abcdefghijk',
        '',
      ]
      invalidPhones.forEach(phone => {
        expect(validateBangladeshPhone(phone)).toBe(false)
      })
    })

    // The validator strips formatting characters before validation
    it('accepts formatted numbers (hyphens/spaces stripped)', () => {
      expect(validateBangladeshPhone('017-123-45678')).toBe(true)
      expect(validateBangladeshPhone('017 123 45678')).toBe(true)
    })

    it('rejects international format', () => {
      expect(validateBangladeshPhone('+8801712345678')).toBe(false)
      expect(validateBangladeshPhone('8801712345678')).toBe(false)
    })

    it('rejects formatted but invalid length', () => {
      expect(validateBangladeshPhone('017-123-4567')).toBe(false)
      expect(validateBangladeshPhone('017-123-456789')).toBe(false)
    })
  })
})