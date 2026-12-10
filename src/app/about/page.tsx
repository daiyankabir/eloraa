import { AboutPage } from './about-page'
import { createPageMetadata } from '@/lib/seo'

export const metadata = createPageMetadata({
  title: 'About Eloraa',
  description:
    'Learn about Eloraa and our service bringing authentic German skincare and beauty products to customers in Bangladesh.',
  pathname: '/about',
})

export default function Page() {
  return <AboutPage />
}