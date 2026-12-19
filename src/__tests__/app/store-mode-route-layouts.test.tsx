/** @jest-environment jsdom */

jest.mock('@/lib/settings', () => ({
  getStoreMode: jest.fn(),
}))

jest.mock('next/navigation', () => ({
  redirect: jest.fn(),
}))

import CheckoutLayout from '@/app/checkout/layout'
import PaymentLayout from '@/app/payment/layout'
import { getStoreMode } from '@/lib/settings'
import { redirect } from 'next/navigation'

describe('store mode purchase route layouts', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it.each([
    ['checkout', CheckoutLayout],
    ['payment', PaymentLayout],
  ])('redirects direct %s access in Messenger mode', async (_name, Layout) => {
    jest.mocked(getStoreMode).mockResolvedValue('MESSENGER')

    await Layout({ children: null })

    expect(redirect).toHaveBeenCalledWith('/shop')
  })

  it('keeps checkout accessible in e-commerce mode', async () => {
    const children = <div>Checkout</div>
    jest.mocked(getStoreMode).mockResolvedValue('ECOMMERCE')

    await expect(CheckoutLayout({ children })).resolves.toBe(children)
    expect(redirect).not.toHaveBeenCalled()
  })
})
