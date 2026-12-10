/** @jest-environment jsdom */

import { fireEvent, render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server.node'
import { useTheme } from 'next-themes'
import { ThemeToggle } from '@/components/theme-toggle'

jest.mock('next-themes', () => ({
  useTheme: jest.fn(),
}))

describe('ThemeToggle', () => {
  const setTheme = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('renders a stable default while the saved theme is unavailable to the server', () => {
    jest.mocked(useTheme).mockReturnValue({
      resolvedTheme: 'dark',
      setTheme,
      theme: 'dark',
      themes: ['light', 'dark'],
    })

    const markup = renderToString(<ThemeToggle />)

    expect(markup).toContain('aria-label="Switch to dark mode"')
    expect(markup).toContain('aria-pressed="false"')
  })

  it('switches from light to dark mode', () => {
    jest.mocked(useTheme).mockReturnValue({
      resolvedTheme: 'light',
      setTheme,
      theme: 'light',
      themes: ['light', 'dark'],
    })

    render(<ThemeToggle />)
    fireEvent.click(screen.getByRole('button', { name: 'Switch to dark mode' }))

    expect(setTheme).toHaveBeenCalledWith('dark')
    expect(screen.getByRole('button', { name: 'Switch to dark mode' }).getAttribute('aria-pressed'))
      .toBe('false')
  })

  it('switches from dark to light mode', () => {
    jest.mocked(useTheme).mockReturnValue({
      resolvedTheme: 'dark',
      setTheme,
      theme: 'dark',
      themes: ['light', 'dark'],
    })

    render(<ThemeToggle />)
    fireEvent.click(screen.getByRole('button', { name: 'Switch to light mode' }))

    expect(setTheme).toHaveBeenCalledWith('light')
    expect(screen.getByRole('button', { name: 'Switch to light mode' }).getAttribute('aria-pressed'))
      .toBe('true')
  })
})
