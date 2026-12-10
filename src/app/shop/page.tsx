import { ShopPage } from './shop-page'
import { createPageMetadata } from '@/lib/seo'

export const metadata = createPageMetadata({
  title: 'Shop German Skincare in Bangladesh',
  description:
    'Browse authentic German skincare and beauty products available to order in Bangladesh from Eloraa.',
  pathname: '/shop',
})

interface PageProps {
  searchParams: Promise<{
    category?: string
    search?: string
    sort?: string
    page?: string
  }>
}

export default function Page({ searchParams }: PageProps) {
  return <ShopPage searchParams={searchParams} />
}