jest.mock('@/lib/settings', () => ({
  getStoreMode: jest.fn().mockResolvedValue('MESSENGER'),
}))

jest.mock('@/lib/products', () => ({
  getProductBySlug: jest.fn().mockResolvedValue({
    id: 'product-1',
    name: 'Balea Med Wash Gel',
    slug: 'balea-med-wash-gel',
    status: 'PUBLISHED',
  }),
}))

import { GET } from '@/app/api/product/[slug]/route'
import { getProductBySlug } from '@/lib/products'
import { NextRequest } from 'next/server'

describe('public product API store mode', () => {
  it('requests a redacted product when Messenger mode is active', async () => {
    const response = await GET(
      new NextRequest('http://localhost/api/product/balea-med-wash-gel'),
      { params: Promise.resolve({ slug: 'balea-med-wash-gel' }) }
    )

    expect(response.status).toBe(200)
    expect(getProductBySlug).toHaveBeenCalledWith('balea-med-wash-gel', false)
    expect(await response.text()).not.toContain('priceBDT')
  })
})
