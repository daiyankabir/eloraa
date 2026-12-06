import { Metadata } from 'next'
import { ShippingPage } from './shipping-page'

export const metadata: Metadata = {
  title: 'Shipping & Delivery',
  description: 'Eloraa shipping and delivery information - from Germany to Bangladesh.',
}

export default function Page() {
  return <ShippingPage />
}