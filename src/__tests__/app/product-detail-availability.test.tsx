/** @jest-environment jsdom */

import { fireEvent, render, screen } from '@testing-library/react'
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
  const product = (status: ProductStatus) => ({
    id: 'product-1',
    name: 'Balea Med Wash Gel',
    slug: 'balea-med-wash-gel',
    priceBDT: 850,
    compareAtPriceBDT: null,
    brand: 'Balea',
    description: null,
    weightGrams: null,
    expiryNote: null,
    status,
    images: [],
    category: { name: 'Cleansers', slug: 'cleansers' },
  })

  it('shows the unavailable notice without purchase controls', () => {
    render(
      <ProductDetail
        product={product(ProductStatus.UNAVAILABLE)}
      />
    )

    expect(screen.getByRole('status').textContent).toContain('Currently unavailable')
    expect(screen.queryByRole('button', { name: 'Add to Cart' })).toBeNull()
    expect(screen.queryByRole('spinbutton', { name: 'Quantity' })).toBeNull()
  })

  it('allows a published product to be added to cart', () => {
    render(<ProductDetail product={product(ProductStatus.PUBLISHED)} />)

    expect(screen.getByRole('spinbutton', { name: 'Quantity' }).getAttribute('max')).toBe('100')
    fireEvent.click(screen.getByRole('button', { name: 'Add to Cart' }))

    expect(screen.getByRole('button', { name: 'Added to Cart' })).not.toBeNull()
  })

  it('hides prices and replaces cart controls with a product-specific Messenger link', () => {
    const messengerProduct = product(ProductStatus.PUBLISHED)
    Reflect.deleteProperty(messengerProduct, 'priceBDT')
    Reflect.deleteProperty(messengerProduct, 'compareAtPriceBDT')

    render(
      <ProductDetail
        product={messengerProduct}
        storeMode="MESSENGER"
        messengerPageUsername="eloraashop"
        productUrl="https://eloraa.com/product/balea-med-wash-gel"
      />
    )

    expect(screen.queryByText(/850|BDT/)).toBeNull()
    expect(screen.queryByRole('button', { name: 'Add to Cart' })).toBeNull()
    const messageLink = screen.getByRole('link', { name: 'Message for Price' })
    const message = new URL(messageLink.getAttribute('href') ?? '').searchParams.get('ref')
    expect(message).toContain('Product ID: product-1')
    expect(message).toContain('https://eloraa.com/product/balea-med-wash-gel')
  })
})
