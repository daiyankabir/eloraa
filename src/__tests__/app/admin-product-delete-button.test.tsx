/** @jest-environment jsdom */

import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useRouter } from 'next/navigation'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { DeleteProductButton } from '@/components/admin/delete-product-button'

jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
}))

describe('DeleteProductButton', () => {
  const refresh = jest.fn()
  const fetchMock = jest.fn()
  const router = {
    back: jest.fn(),
    forward: jest.fn(),
    refresh,
    push: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn(),
    bfcacheId: '',
  }

  beforeEach(() => {
    jest.clearAllMocks()
    Object.defineProperty(globalThis, 'fetch', {
      configurable: true,
      value: fetchMock,
    })
    jest.mocked(useRouter).mockReturnValue(router)
  })

  const renderButton = () => render(
    <DropdownMenu>
      <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DeleteProductButton productId="product-123" />
      </DropdownMenuContent>
    </DropdownMenu>
  )

  it('deletes the product through its id route and refreshes the list', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ success: true }),
    })
    renderButton()

    fireEvent.keyDown(screen.getByRole('button', { name: 'Actions' }), { key: 'Enter' })
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Delete' }))

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        '/api/admin/products/product-123',
        { method: 'DELETE' }
      )
      expect(refresh).toHaveBeenCalled()
    })
  })

  it('shows why deletion was rejected by the server', async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      json: async () => ({ error: 'Cannot delete product that is in active batches' }),
    })
    renderButton()

    fireEvent.keyDown(screen.getByRole('button', { name: 'Actions' }), { key: 'Enter' })
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Delete' }))

    expect((await screen.findByRole('alert')).textContent).toContain(
      'Cannot delete product that is in active batches'
    )
    expect(refresh).not.toHaveBeenCalled()
  })
})
