/** @jest-environment jsdom */

import { render, screen } from '@testing-library/react'
import { ProductStatus } from '@prisma/client'
import { ProductDetail } from '@/app/product/[slug]/product-detail'

jest.mock('next/image', () => ({
  __esModule: true,
  default: () => null,
}))

jest.mock('@/hooks/use-cart', () => ({
  useCart: () => ({ addItem: jest.fn() }),
}))

describe('ProductDetail availability', () => {
  it('shows the unavailable notice without purchase controls', () => {
    render(
      <ProductDetail
        product={{
          id: 'product-1',
          name: 'Balea Med Wash Gel',
          slug: 'balea-med-wash-gel',
          priceBDT: 850,
          compareAtPriceBDT: null,
          brand: 'Balea',
          description: null,
          weightGrams: null,
          expiryNote: null,
          status: ProductStatus.UNAVAILABLE,
          images: [],
          category: { name: 'Cleansers', slug: 'cleansers' },
        }}
        batch={null}
        isBatchActive
        maxQuantity={10}
      />
    )

    expect(screen.getByRole('status').textContent).toContain('Currently unavailable')
    expect(screen.queryByRole('button', { name: 'Add to Cart' })).toBeNull()
    expect(screen.queryByRole('spinbutton', { name: 'Quantity' })).toBeNull()
  })
})
