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
})
