import { Metadata } from 'next'
import { AboutPage } from './about-page'

export const metadata: Metadata = {
  title: 'About Eloraa',
  description: 'Learn about Eloraa - bringing authentic German skin care products to Bangladesh via pre-order.',
}

export default function Page() {
  return <AboutPage />
}