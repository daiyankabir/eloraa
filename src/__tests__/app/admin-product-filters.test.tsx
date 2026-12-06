/** @jest-environment jsdom */

import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import {
  ReadonlyURLSearchParams,
  usePathname,
  useRouter,
  useSearchParams,
} from 'next/navigation'
import { ProductFilters } from '@/app/admin/products/product-filters'

jest.mock('next/navigation', () => ({
  ReadonlyURLSearchParams: URLSearchParams,
  usePathname: jest.fn(),
  useRouter: jest.fn(),
  useSearchParams: jest.fn(),
}))

describe('ProductFilters', () => {
  const push = jest.fn()

  beforeAll(() => {
    window.HTMLElement.prototype.scrollIntoView = jest.fn()
  })

  beforeEach(() => {
    jest.clearAllMocks()
    jest.mocked(usePathname).mockReturnValue('/admin/products')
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
      new ReadonlyURLSearchParams('search=old&category=cat-a&page=3')
    )
  })

  it('submits a search while preserving other filters and resetting pagination', () => {
    render(
      <ProductFilters
        search="old"
        categories={[{ id: 'cat-a', name: 'Cleansers' }]}
      />
    )

    const search = screen.getByPlaceholderText('Search products...')
    fireEvent.change(search, { target: { value: 'cleanser' } })
    fireEvent.keyDown(search, { key: 'Enter' })

    expect(push).toHaveBeenCalledWith(
      '/admin/products?search=cleanser&category=cat-a'
    )
  })

  it('updates status from the client-side filter', async () => {
    render(
      <ProductFilters
        categories={[{ id: 'cat-a', name: 'Cleansers' }]}
      />
    )

    const statusSelect = screen.getAllByRole('combobox')[0]
    fireEvent.keyDown(statusSelect, { key: 'Enter' })
    fireEvent.click(await screen.findByRole('option', { name: 'Published' }))

    await waitFor(() => {
      expect(push).toHaveBeenCalledWith(
        '/admin/products?search=old&category=cat-a&status=PUBLISHED'
      )
    })
  })

  it('clears status when All Statuses is selected', async () => {
    render(
      <ProductFilters
        status="DRAFT"
        categories={[{ id: 'cat-a', name: 'Cleansers' }]}
      />
    )

    fireEvent.keyDown(screen.getAllByRole('combobox')[0], { key: 'Enter' })
    fireEvent.click(await screen.findByRole('option', { name: 'All Statuses' }))

    await waitFor(() => {
      expect(push).toHaveBeenCalledWith(
        '/admin/products?search=old&category=cat-a'
      )
    })
  })

  it('offers the unavailable product status', async () => {
    render(
      <ProductFilters
        categories={[{ id: 'cat-a', name: 'Cleansers' }]}
      />
    )

    fireEvent.keyDown(screen.getAllByRole('combobox')[0], { key: 'Enter' })

    expect(await screen.findByRole('option', { name: 'Currently unavailable' })).toBeTruthy()
  })
})
