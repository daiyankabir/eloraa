import { Metadata } from 'next'
import { HomePage } from './home-page'

export const metadata: Metadata = {
  title: 'Skincare • Beauty • Self-care',
  description: 'Eloraa brings authentic German skin care products to Bangladesh via pre-order. Shop Balea and more.',
}

export default function Page() {
  return <HomePage />
}