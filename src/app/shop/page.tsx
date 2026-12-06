import { Metadata } from 'next'
import { ShopPage } from './shop-page'

export const metadata: Metadata = {
  title: 'Shop',
  description: 'Browse German skin care products available for pre-order.',
}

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