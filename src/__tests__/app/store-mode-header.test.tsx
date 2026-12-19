/** @jest-environment jsdom */

import { render, screen } from '@testing-library/react'
import { Header } from '@/components/header'

jest.mock('next/image', () => ({
  __esModule: true,
  default: () => null,
}))

jest.mock('@/hooks/use-cart', () => ({
  useCart: () => ({
    getItemCount: () => 3,
    openCart: jest.fn(),
  }),
}))

jest.mock('@/components/cart-drawer', () => ({
  CartDrawer: () => <div data-testid="cart-drawer" />,
}))

jest.mock('@/components/theme-toggle', () => ({
  ThemeToggle: () => null,
}))

describe('store mode header', () => {
  it('hides cart controls in Messenger mode', () => {
    render(<Header storeMode="MESSENGER" />)

    expect(screen.queryByRole('button', { name: 'Cart with 3 items' })).toBeNull()
    expect(screen.queryByTestId('cart-drawer')).toBeNull()
  })

  it('restores cart controls in e-commerce mode', () => {
    render(<Header storeMode="ECOMMERCE" />)

    expect(screen.getByRole('button', { name: 'Cart with 3 items' })).not.toBeNull()
    expect(screen.getByTestId('cart-drawer')).not.toBeNull()
  })
})
