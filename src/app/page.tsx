import { HomePage } from './home-page'
import { createPageMetadata } from '@/lib/seo'

export const metadata = createPageMetadata({
  title: 'German Skincare & Beauty in Bangladesh | Eloraa',
  description:
    'Shop authentic German skincare and beauty products in Bangladesh. Browse trusted brands like Balea with Eloraa pre-order delivery.',
  pathname: '/',
})

export default function Page() {
  return <HomePage />
}