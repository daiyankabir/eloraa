import { HowItWorksPage } from './how-it-works-page'
import { createPageMetadata } from '@/lib/seo'

export const metadata = createPageMetadata({
  title: 'How Eloraa Pre-Orders Work',
  description:
    "Learn how Eloraa's pre-order service works, from ordering German skincare to delivery in Bangladesh.",
  pathname: '/how-it-works',
})

export default function Page() {
  return <HowItWorksPage />
}