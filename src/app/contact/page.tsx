import ContactPage from './contact-page'
import { createPageMetadata } from '@/lib/seo'

export const metadata = createPageMetadata({
  title: 'Contact Us',
  description:
    'Contact Eloraa for help with German skincare orders, pre-orders, payments, shipping, and customer support in Bangladesh.',
  pathname: '/contact',
})

export default function Page() {
  return <ContactPage />
}