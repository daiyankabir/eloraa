/** @jest-environment jsdom */

import { render, screen } from '@testing-library/react'
import { ProductStatus } from '@prisma/client'
import { ProductCard } from '@/components/product-card'

jest.mock('next/image', () => ({
  __esModule: true,
  default: () => null,
}))

describe('ProductCard availability', () => {
  it('shows an unavailable label while keeping the product details link', () => {
    render(
      <ProductCard
        product={{
          id: 'product-1',
          name: 'Balea Med Wash Gel',
          slug: 'balea-med-wash-gel',
          priceBDT: 850,
          compareAtPriceBDT: null,
          status: ProductStatus.UNAVAILABLE,
          images: [],
        }}
      />
    )

    expect(screen.getByText('Currently unavailable')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'View Balea Med Wash Gel' }).getAttribute('href'))
      .toBe('/product/balea-med-wash-gel')
  })

  it('hides current and promotional prices and links to Messenger in Messenger mode', () => {
    render(
      <ProductCard
        product={{
          id: 'product-1',
          name: 'Balea Med Wash Gel',
          slug: 'balea-med-wash-gel',
          priceBDT: 850,
          compareAtPriceBDT: 1000,
          status: ProductStatus.PUBLISHED,
          images: [],
        }}
        storeMode="MESSENGER"
        messengerPageUsername="eloraashop"
      />
    )

    expect(screen.queryByText(/850|1,000|Save/)).toBeNull()
    const messageLink = screen.getByRole('link', { name: 'Message for Price' })
    expect(messageLink.getAttribute('href')).toContain('https://m.me/eloraashop?')
    const message = new URL(messageLink.getAttribute('href') ?? '').searchParams.get('ref')
    expect(message).toContain('Product ID: product-1')
    expect(message).toContain('https://eloraa.com/product/balea-med-wash-gel')
  })
})
