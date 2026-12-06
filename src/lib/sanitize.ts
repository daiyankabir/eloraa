import DOMPurify from 'isomorphic-dompurify'

/**
 * Sanitize HTML input to prevent XSS
 * Only allows safe tags and attributes
 */
export function sanitizeHtml(input: string): string {
  if (!input) return ''
  return DOMPurify.sanitize(input, {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'p', 'br', 'ul', 'ol', 'li', 'a'],
    ALLOWED_ATTR: ['href', 'target', 'rel'],
  })
}

/**
 * Sanitize plain text - strip all HTML tags
 */
export function sanitizeText(input: string): string {
  if (!input) return ''
  return DOMPurify.sanitize(input, {
    ALLOWED_TAGS: [],
    ALLOWED_ATTR: [],
  })
}

/**
 * Sanitize input for safe use in SQL-like contexts
 * Note: Always use parameterized queries with Prisma!
 */
export function sanitizeForSearch(input: string): string {
  if (!input) return ''
  return input
    .replace(/[%_]/g, '\\$&') // Escape SQL wildcards
    .trim()
}

/**
 * Validate and sanitize email
 */
export function sanitizeEmail(email: string): string {
  if (!email) return ''
  const sanitized = email.toLowerCase().trim()
  // Basic email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(sanitized)) {
    throw new Error('Invalid email format')
  }
  return sanitized
}

/**
 * Validate and sanitize phone number (Bangladesh format)
 */
export function sanitizePhone(phone: string): string {
  if (!phone) return ''
  const cleaned = phone.replace(/\D/g, '')
  // Bangladesh format: 01XXXXXXXXX (11 digits)
  if (!/^01\d{9}$/.test(cleaned)) {
    throw new Error('Invalid Bangladesh phone format (01XXXXXXXXX)')
  }
  return cleaned
}

/**
 * Sanitize filename for safe storage
 */
export function sanitizeFilename(filename: string): string {
  if (!filename) return ''
  return filename
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/\.+/g, '.')
    .substring(0, 255)
}

/**
 * Sanitize order number format
 */
export function sanitizeOrderNumber(orderNumber: string): string {
  if (!orderNumber) return ''
  const cleaned = orderNumber.toUpperCase().replace(/[^A-Z0-9-]/g, '')
  // Expected format: EL-XXXXXX
  if (!/^EL-\d{6}$/.test(cleaned)) {
    throw new Error('Invalid order number format')
  }
  return cleaned
}

/**
 * Sanitize transaction ID
 */
export function sanitizeTransactionId(trxId: string): string {
  if (!trxId) return ''
  return trxId.replace(/[^a-zA-Z0-9]/g, '').substring(0, 50)
}

/**
 * Validate and sanitize URL
 */
export function sanitizeUrl(url: string): string {
  if (!url) return ''
  try {
    const parsed = new URL(url)
    // Only allow http/https
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      throw new Error('Invalid URL protocol')
    }
    return parsed.toString()
  } catch {
    throw new Error('Invalid URL')
  }
}

/**
 * Strip dangerous characters from string
 * For use in log messages, error messages, etc.
 */
export function sanitizeForLog(input: string): string {
  if (!input) return ''
  return input
    .replace(/[\r\n\t]/g, ' ') // Replace control chars
    .replace(/[<>]/g, '') // Remove angle brackets
    .substring(0, 1000) // Limit length
}

/**
 * Zod transform for sanitized string
 */
import { z } from 'zod'

export const sanitizedString = (maxLength?: number) => 
  z.string().transform(val => {
    const sanitized = DOMPurify.sanitize(val, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] })
    return maxLength ? sanitized.substring(0, maxLength) : sanitized
  })

export const sanitizedHtml = (maxLength?: number) =>
  z.string().transform(val => {
    const sanitized = DOMPurify.sanitize(val, {
      ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'p', 'br', 'ul', 'ol', 'li', 'a'],
      ALLOWED_ATTR: ['href', 'target', 'rel'],
    })
    return maxLength ? sanitized.substring(0, maxLength) : sanitized
  })

export const emailSchema = z.string().email().transform(val => val.toLowerCase().trim())

export const bangladeshPhoneSchema = z.string().regex(/^01\d{9}$/, 'Invalid Bangladesh phone format (01XXXXXXXXX)')

export const orderNumberSchema = z.string().regex(/^EL-\d{6}$/, 'Invalid order number format (EL-XXXXXX)')