import type { Metadata, Viewport } from 'next'
import { connection } from 'next/server'
import { Inter, Playfair_Display } from 'next/font/google'
import './globals.css'
import { Providers } from './providers'
import { Footer } from '@/components/footer'
import { StorefrontChrome } from '@/components/storefront-chrome'
import {
  DEFAULT_SOCIAL_IMAGE,
  FACEBOOK_URL,
  INSTAGRAM_URL,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
  serializeJsonLd,
} from '@/lib/seo'
import { getStoreSettings } from '@/lib/settings'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: SITE_URL,
  title: {
    default: 'German Skincare & Beauty in Bangladesh',
    template: '%s | Eloraa',
  },
  description: SITE_DESCRIPTION,
  keywords: [
    'German skincare Bangladesh',
    'authentic skincare Bangladesh',
    'Balea Bangladesh',
    'German beauty products',
    'skincare pre-order Bangladesh',
  ],
  authors: [{ name: 'Eloraa' }],
  creator: 'Eloraa',
  publisher: 'Eloraa',
  robots: 'index, follow',
  openGraph: {
    type: 'website',
    locale: 'en_BD',
    url: '/',
    siteName: SITE_NAME,
    title: 'German Skincare & Beauty in Bangladesh | Eloraa',
    description: SITE_DESCRIPTION,
    images: [
      {
        url: DEFAULT_SOCIAL_IMAGE,
        alt: 'Eloraa German skincare and beauty products',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'German Skincare & Beauty in Bangladesh | Eloraa',
    description: SITE_DESCRIPTION,
    images: [DEFAULT_SOCIAL_IMAGE],
  },
  ...(process.env.GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } }
    : {}),
}

const organizationId = `${SITE_URL.href}#organization`
const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': organizationId,
      name: SITE_NAME,
      url: SITE_URL.href,
      logo: new URL('/images/eloraa-logo.png', SITE_URL).href,
      sameAs: [FACEBOOK_URL, INSTAGRAM_URL],
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL.href}#website`,
      name: SITE_NAME,
      url: SITE_URL.href,
      publisher: { '@id': organizationId },
    },
  ],
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#1a1d1a' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await connection()
  const storeSettings = await getStoreSettings()

  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://res.cloudinary.com" />
        <link rel="dns-prefetch" href="https://res.cloudinary.com" />
      </head>
      <body className="font-sans min-h-screen flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
        />
        <Providers>
          <StorefrontChrome
            footer={<Footer />}
            storeMode={storeSettings.mode}
            messengerPageUsername={storeSettings.messengerPageUsername}
          >
            {children}
          </StorefrontChrome>
        </Providers>
      </body>
    </html>
  )
}