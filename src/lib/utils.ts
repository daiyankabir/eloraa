import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatBDT(amount: number): string {
  return new Intl.NumberFormat('bn-BD', {
    style: 'currency',
    currency: 'BDT',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date))
}

export function formatDateTime(date: Date | string): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date))
}

export function generateOrderNumber(sequence: number): string {
  return `EL-${sequence.toString().padStart(6, '0')}`
}

export function validateBangladeshPhone(phone: string): boolean {
  // Bangladesh mobile prefixes 013–019, followed by eight digits.
  const cleaned = phone.replace(/\D/g, '')
  return /^01[3-9]\d{8}$/.test(cleaned)
}

export function formatBangladeshPhone(phone: string): string {
  const cleaned = phone.replace(/\D/g, '')
  if (cleaned.length === 11 && cleaned.startsWith('01')) {
    return `${cleaned.slice(0, 3)} ${cleaned.slice(3, 6)} ${cleaned.slice(6)}`
  }
  return phone
}

export function getWhatsAppChatUrl(phone: string): string | null {
  const digits = phone.replace(/\D/g, '')
  const internationalNumber = /^01\d{9}$/.test(digits) ? `88${digits}` : digits

  if (!/^[1-9]\d{7,14}$/.test(internationalNumber)) return null

  const message = encodeURIComponent('Hi Eloraa, I have a question.')
  return `https://wa.me/${internationalNumber}?text=${message}`
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export function calculateDeliveryFee(
  subtotal: number,
  feeType: 'flat' | 'percentage',
  feeAmount: number,
  freeAbove: number
): number {
  if (subtotal >= freeAbove) return 0
  if (feeType === 'percentage') {
    return Math.round(subtotal * (feeAmount / 100))
  }
  return feeAmount
}

export const DEFAULT_DELIVERY_FEES = {
  dhakaAmount: 60,
  outsideDhakaAmount: 120,
}

export function calculateDistrictDeliveryFee(
  district: string,
  fees: { dhakaAmount: number; outsideDhakaAmount: number }
): number {
  return district.trim().toLowerCase() === 'dhaka'
    ? fees.dhakaAmount
    : fees.outsideDhakaAmount
}

export function calculatePaymentAmounts(
  total: number,
  depositPercent: number
): { amountDueNow: number; amountDueLater: number } {
  const amountDueNow = Math.round(total * (depositPercent / 100))
  const amountDueLater = total - amountDueNow
  return { amountDueNow, amountDueLater }
}
