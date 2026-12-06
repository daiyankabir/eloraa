import { Metadata } from 'next'
import { HomePage } from './home-page'
import { LayoutWrapper } from './layout-wrapper'

export const metadata: Metadata = {
  title: 'German Skin Care, Delivered to Bangladesh',
  description: 'Eloraa brings authentic German skin care products to Bangladesh via pre-order. Shop Balea and more.',
}

export default function Page() {
  return (
    <LayoutWrapper>
      <HomePage />
    </LayoutWrapper>
  )
}