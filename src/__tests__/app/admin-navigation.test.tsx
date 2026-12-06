/** @jest-environment jsdom */

import { render, screen } from '@testing-library/react'
import { usePathname } from 'next/navigation'
import { AdminNavigation } from '@/app/admin/admin-navigation'

jest.mock('next/navigation', () => ({
  usePathname: jest.fn(),
}))

describe('AdminNavigation', () => {
  it('marks the active section and omits batch navigation', () => {
    jest.mocked(usePathname).mockReturnValue('/admin/products/123/edit')

    render(<AdminNavigation />)

    expect(screen.getByRole('link', { name: 'Products' }).getAttribute('aria-current')).toBe('page')
    expect(screen.queryByRole('link', { name: 'Batches' })).toBeNull()
  })
})
