/** @jest-environment jsdom */

import { fireEvent, render, screen } from '@testing-library/react'
import { ReadonlyURLSearchParams, usePathname, useRouter, useSearchParams } from 'next/navigation'
import { AdminSearchInput } from '@/components/admin/admin-search-input'

jest.mock('next/navigation', () => ({
  ReadonlyURLSearchParams: URLSearchParams,
  usePathname: jest.fn(),
  useRouter: jest.fn(),
  useSearchParams: jest.fn(),
}))

describe('AdminSearchInput', () => {
  const push = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    jest.mocked(usePathname).mockReturnValue('/admin/categories')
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
      new ReadonlyURLSearchParams('sort=popular&page=3')
    )
  })

  it('updates search while preserving other filters and resetting pagination', () => {
    render(<AdminSearchInput search="" placeholder="Search categories..." />)
    const search = screen.getByPlaceholderText('Search categories...')

    fireEvent.change(search, { target: { value: 'cleansers' } })
    fireEvent.keyDown(search, { key: 'Enter' })

    expect(push).toHaveBeenCalledWith('/admin/categories?sort=popular&search=cleansers')
  })

  it('clears the search query when submitted empty', () => {
    jest.mocked(useSearchParams).mockReturnValue(
      new ReadonlyURLSearchParams('search=spring&page=2')
    )
    render(<AdminSearchInput search="cleansers" placeholder="Search categories..." />)
    const search = screen.getByPlaceholderText('Search categories...')

    fireEvent.change(search, { target: { value: '' } })
    fireEvent.keyDown(search, { key: 'Enter' })

    expect(push).toHaveBeenCalledWith('/admin/categories')
  })
})
