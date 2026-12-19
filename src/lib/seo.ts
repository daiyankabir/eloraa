import type { Metadata } from 'next'

export const SITE_URL = new URL(
  process.env.NEXT_PUBLIC_SITE_URL || 'https://eloraa.com'
)
export const SITE_NAME = 'Eloraa'
export const SITE_DESCRIPTION =
  'Shop authentic German skincare and beauty products in Bangladesh. Eloraa brings trusted brands to your door through pre-order.'
export const DEFAULT_SOCIAL_IMAGE = '/images/eloraa-hero.jpg'
export const FACEBOOK_URL = 'https://www.facebook.com/share/1Et1JxhzTL/?mibextid=wwXIfr'
export const INSTAGRAM_URL = 'https://www.instagram.com/elora.ashop/'
export const CONTACT_EMAIL =
  process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'eloraashop6@gmail.com'

interface PageMetadataOptions {
  title: string
  description: string
  pathname: string
  image?: string
}

export function createPageMetadata({
  title,
  description,
  pathname,
  image = DEFAULT_SOCIAL_IMAGE,
}: PageMetadataOptions): Metadata {
  return {
    title,
    description,
    alternates: { canonical: pathname },
    openGraph: {
      type: 'website',
      title,
      description,
      url: pathname,
      siteName: SITE_NAME,
      locale: 'en_BD',
      images: [{ url: image, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
  }
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}
