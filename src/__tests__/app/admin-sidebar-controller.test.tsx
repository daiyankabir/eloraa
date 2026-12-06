/** @jest-environment jsdom */

import { fireEvent, render } from '@testing-library/react'
import { AdminSidebarController } from '@/app/admin/sidebar-controller'

describe('AdminSidebarController', () => {
  it('opens the mobile sidebar and closes it on Escape', () => {
    render(
      <>
        <button id="sidebar-toggle" aria-expanded="false" aria-label="Open sidebar" />
        <button id="sidebar-overlay" className="hidden" aria-label="Close sidebar" />
        <aside id="sidebar" className="-translate-x-full">
          <a href="/admin/products">Products</a>
        </aside>
        <AdminSidebarController />
      </>
    )

    const sidebar = document.getElementById('sidebar')!
    const overlay = document.getElementById('sidebar-overlay')!
    const toggle = document.getElementById('sidebar-toggle')!

    fireEvent.click(toggle)
    expect(sidebar.classList.contains('-translate-x-full')).toBe(false)
    expect(overlay.classList.contains('hidden')).toBe(false)
    expect(toggle.getAttribute('aria-expanded')).toBe('true')
    expect(document.body.style.overflow).toBe('hidden')

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(sidebar.classList.contains('-translate-x-full')).toBe(true)
    expect(overlay.classList.contains('hidden')).toBe(true)
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    expect(document.body.style.overflow).toBe('')
  })

  it('closes the mobile sidebar after selecting a navigation link', () => {
    render(
      <>
        <button id="sidebar-toggle" aria-expanded="false" aria-label="Open sidebar" />
        <button id="sidebar-overlay" className="hidden" aria-label="Close sidebar" />
        <aside id="sidebar" className="-translate-x-full">
          <a href="/admin/products">Products</a>
        </aside>
        <AdminSidebarController />
      </>
    )

    const sidebar = document.getElementById('sidebar')!
    const overlay = document.getElementById('sidebar-overlay')!

    fireEvent.click(document.getElementById('sidebar-toggle')!)
    fireEvent.click(document.querySelector('#sidebar a')!)

    expect(sidebar.classList.contains('-translate-x-full')).toBe(true)
    expect(overlay.classList.contains('hidden')).toBe(true)
  })
})
