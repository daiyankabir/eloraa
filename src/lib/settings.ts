import prisma from './prisma'
import { calculateDeliveryFee, calculatePaymentAmounts, DEFAULT_DELIVERY_FEES } from './utils'

export type BrandSettings = {
  name: string
  tagline: string
  logoUrl: string
}

export type ContactSettings = {
  phone: string
  whatsapp: string
}

export type PaymentSettings = {
  bkashNumber: string
  nagadNumber: string
  deliveryFee: {
    dhakaAmount: number
    outsideDhakaAmount: number
  }
  options: {
    FULL_PAYMENT: { label: string; enabled: boolean; depositPercent: number }
    HALF_PAYMENT: { label: string; enabled: boolean; depositPercent: number }
    TWENTY_PERCENT: { label: string; enabled: boolean; depositPercent: number }
    CASH_ON_DELIVERY: { label: string; enabled: boolean; depositPercent: number }
  }
  onlinePaymentEnabled: boolean
}

export type SEOSettings = {
  siteName: string
  description: string
  ogImage: string
}

const defaultBrandSettings: BrandSettings = {
  name: 'Eloraa',
  tagline: 'Skincare • Beauty • Self-care',
  logoUrl: '',
}

const previousDefaultTagline = 'German skin care, delivered to Bangladesh'

const defaultContactSettings: ContactSettings = {
  phone: '+880 1XXXXXXXXX',
  whatsapp: '+880 1XXXXXXXXX',
}

const defaultPaymentSettings: PaymentSettings = {
  bkashNumber: '01XXXXXXXXX',
  nagadNumber: '01XXXXXXXXX',
  deliveryFee: DEFAULT_DELIVERY_FEES,
  options: {
    FULL_PAYMENT: { label: 'Full Payment (100% now)', enabled: false, depositPercent: 100 },
    HALF_PAYMENT: { label: 'Half Payment (50% now, 50% before delivery)', enabled: false, depositPercent: 50 },
    TWENTY_PERCENT: { label: '20% Now, 80% Before Delivery', enabled: false, depositPercent: 20 },
    CASH_ON_DELIVERY: { label: 'Cash on Delivery (pay on delivery)', enabled: true, depositPercent: 0 },
  },
  onlinePaymentEnabled: false,
}

const defaultSEOSettings: SEOSettings = {
  siteName: 'Eloraa',
  description: 'German skin care products delivered to Bangladesh via pre-order.',
  ogImage: '',
}

async function safeQuery<T>(query: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await query()
  } catch (error) {
    // During build time, database may not be available
    // Check for build environment (Vercel) or if we're in a build context
    const isBuildTime = process.env.NODE_ENV === 'production' && (
      process.env.VERCEL_ENV === 'build' || 
      process.env.NEXT_PHASE === 'phase-production-build' ||
      process.env.NODE_ENV === 'production'
    )
    
    if (isBuildTime || (error as any)?.code === 'P1001') {
      // Can't reach database server - likely build time without DB
      return fallback
    }
    
    // In development, log the error but return fallback
    console.warn('[Settings] Database query failed, using defaults:', error)
    return fallback
  }
}

export async function getBrandSettings(): Promise<BrandSettings> {
  return safeQuery(
    async () => {
      const setting = await prisma.setting.findUnique({ where: { key: 'brand' } })
      const brand = (setting?.value as BrandSettings) ?? defaultBrandSettings

      return brand.tagline === previousDefaultTagline
        ? { ...brand, tagline: defaultBrandSettings.tagline }
        : brand
    },
    defaultBrandSettings
  )
}

export async function getContactSettings(): Promise<ContactSettings> {
  return safeQuery(
    async () => {
      const setting = await prisma.setting.findUnique({ where: { key: 'contact' } })
      return (setting?.value as ContactSettings) ?? defaultContactSettings
    },
    defaultContactSettings
  )
}

export async function getPaymentSettings(): Promise<PaymentSettings> {
  return safeQuery(
    async () => {
      const setting = await prisma.setting.findUnique({ where: { key: 'payment' } })
      const saved = (setting?.value as Partial<PaymentSettings> | null) ?? {}
      return {
        ...defaultPaymentSettings,
        ...saved,
        deliveryFee: {
          ...defaultPaymentSettings.deliveryFee,
          ...saved.deliveryFee,
        },
        options: {
          ...defaultPaymentSettings.options,
          ...saved.options,
        },
      }
    },
    defaultPaymentSettings
  )
}

export async function getSEOSettings(): Promise<SEOSettings> {
  return safeQuery(
    async () => {
      const setting = await prisma.setting.findUnique({ where: { key: 'seo' } })
      return (setting?.value as SEOSettings) ?? defaultSEOSettings
    },
    defaultSEOSettings
  )
}

export async function getAllSettings() {
  const [brand, contact, payment, seo] = await Promise.all([
    getBrandSettings(),
    getContactSettings(),
    getPaymentSettings(),
    getSEOSettings(),
  ])
  return { brand, contact, payment, seo }
}

export async function updateSetting(key: string, value: unknown) {
  return prisma.setting.upsert({
    where: { key },
    update: { value: value as any },
    create: { key, value: value as any },
  })
}

// Re-export utility functions for use in API routes
export { calculateDeliveryFee, calculatePaymentAmounts } from './utils'