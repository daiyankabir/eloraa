/** @jest-environment jsdom */

import { render, screen } from '@testing-library/react'
import { OrderConfirmationPage } from '@/app/order/[id]/order-confirmation'

jest.mock('next/link', () => ({
  __esModule: true,
  default: ({ href, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>{children}</a>
  ),
}))

describe('OrderConfirmationPage', () => {
  const fetchMock = jest.fn()

  beforeEach(() => {
    sessionStorage.clear()
    fetchMock.mockReset()
    global.fetch = fetchMock
    sessionStorage.setItem('eloraa-order-confirmation', JSON.stringify({
      orderNumber: 'EL-000001',
      createdAt: '2026-12-16T12:00:00.000Z',
      orderStatus: 'PLACED',
      paymentStatus: 'UNPAID',
      paymentOption: 'CASH_ON_DELIVERY',
      guestName: 'Test Customer',
      guestPhone: '01712345678',
      guestEmail: null,
      shippingAddress: '123 Test Road, Dhaka',
      district: 'Dhaka',
      subtotalBDT: 850,
      deliveryFeeBDT: 60,
      totalBDT: 910,
      amountDueLaterBDT: 910,
      items: [],
    }))
  })

  it('shows the cash-on-delivery confirmation from the placed order', async () => {
    render(<OrderConfirmationPage orderNumber="EL-000001" />)

    expect(await screen.findByRole('heading', { name: 'Thank you for your order!' })).toBeTruthy()
    expect(screen.getByText('Pay to delivery person')).toBeTruthy()
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
