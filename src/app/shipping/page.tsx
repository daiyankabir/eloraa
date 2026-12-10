import { ShippingPage } from './shipping-page'
import { createPageMetadata } from '@/lib/seo'

export const metadata = createPageMetadata({
  title: 'Shipping & Delivery',
  description:
    'Learn about Eloraa shipping, delivery estimates, and how German skincare orders are delivered to Bangladesh.',
  pathname: '/shipping',
})

export default function Page() {
  return <ShippingPage />
}