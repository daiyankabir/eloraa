import { PrivacyPage } from './privacy-page'
import { createPageMetadata } from '@/lib/seo'

export const metadata = createPageMetadata({
  title: 'Privacy Policy',
  description:
    'Read how Eloraa collects, uses, and protects personal information when you browse or order from our website.',
  pathname: '/privacy',
})

export default function Page() {
  return <PrivacyPage />
}