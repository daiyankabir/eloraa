import type { Metadata, Viewport } from 'next'
import { Inter, Playfair_Display } from 'next/font/google'
import './globals.css'
import { Providers } from './providers'
import { Footer } from '@/components/footer'
import { StorefrontChrome } from '@/components/storefront-chrome'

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
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: {
    default: 'Eloraa | Skincare • Beauty • Self-care',
    template: '%s | Eloraa',
  },
  description: 'German skin care products delivered to Bangladesh via pre-order. Authentic Balea and more.',
  keywords: ['skin care', 'German cosmetics', 'Balea', 'Bangladesh', 'pre-order', 'beauty'],
  authors: [{ name: 'Eloraa' }],
  creator: 'Eloraa',
  publisher: 'Eloraa',
  robots: 'index, follow',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://eloraa.com',
    siteName: 'Eloraa',
    title: 'Eloraa | Skincare • Beauty • Self-care',
    description: 'German skin care products delivered to Bangladesh via pre-order.',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Eloraa - German Skin Care',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Eloraa | Skincare • Beauty • Self-care',
    description: 'German skin care products delivered to Bangladesh via pre-order.',
    images: ['/og-image.jpg'],
  },
  verification: {
    google: 'google-site-verification-code',
  },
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

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://res.cloudinary.com" />
        <link rel="dns-prefetch" href="https://res.cloudinary.com" />
      </head>
      <body className="font-sans min-h-screen flex flex-col">
        <Providers>
          <StorefrontChrome footer={<Footer />}>{children}</StorefrontChrome>
        </Providers>
      </body>
    </html>
  )
}