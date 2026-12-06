import { Metadata } from 'next'
import { HowItWorksPage } from './how-it-works-page'

export const metadata: Metadata = {
  title: 'How Pre-Order Works',
  description: 'Learn how Eloraa\'s pre-order system works - order now, we ship from Germany to Bangladesh.',
}

export default function Page() {
  return <HowItWorksPage />
}