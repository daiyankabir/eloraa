/** @jest-environment jsdom */

import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { ReadonlyURLSearchParams, usePathname, useRouter, useSearchParams } from 'next/navigation'
import { OrderFilters } from '@/app/admin/orders/order-filters'

jest.mock('next/navigation', () => ({
  ReadonlyURLSearchParams: URLSearchParams,
  usePathname: jest.fn(),
  useRouter: jest.fn(),
  useSearchParams: jest.fn(),
}))

describe('OrderFilters', () => {
  const push = jest.fn()

  beforeAll(() => {
    window.HTMLElement.prototype.scrollIntoView = jest.fn()
  })

  beforeEach(() => {
    jest.clearAllMocks()
    jest.mocked(usePathname).mockReturnValue('/admin/orders')
    jest.mocked(useRouter).mockReturnValue({
      back: jest.fn(),
      forward: jest.fn(),
      refresh: jest.fn(),
      push,
      replace: jest.fn(),
      prefetch: jest.fn(),
      bfcacheId: '',
    })
    jest.mocked(useSearchParams).mockReturnValue(
      new ReadonlyURLSearchParams('paymentStatus=PARTIALLY_PAID&page=2')
    )
  })

  it('updates status while preserving the payment filter and resetting pagination', async () => {
    render(<OrderFilters />)

    fireEvent.keyDown(screen.getAllByRole('combobox')[0], { key: 'Enter' })
    fireEvent.click(await screen.findByRole('option', { name: 'Placed' }))

    await waitFor(() => {
      expect(push).toHaveBeenCalledWith('/admin/orders?paymentStatus=PARTIALLY_PAID&status=PLACED')
    })
  })
})
