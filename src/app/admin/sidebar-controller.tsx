'use client'

import { useEffect } from 'react'

export function AdminSidebarController() {
  useEffect(() => {
    const sidebar = document.getElementById('sidebar')
    const overlay = document.getElementById('sidebar-overlay')
    const toggle = document.getElementById('sidebar-toggle')
    if (!sidebar || !overlay || !(toggle instanceof HTMLButtonElement)) return

    const previousBodyOverflow = document.body.style.overflow
    const openSidebar = () => {
      sidebar.classList.remove('-translate-x-full')
      overlay.classList.remove('hidden')
      document.body.style.overflow = 'hidden'
      toggle.setAttribute('aria-expanded', 'true')
      toggle.setAttribute('aria-label', 'Close sidebar')
    }
    const closeSidebar = () => {
      sidebar.classList.add('-translate-x-full')
      overlay.classList.add('hidden')
      document.body.style.overflow = previousBodyOverflow
      toggle.setAttribute('aria-expanded', 'false')
      toggle.setAttribute('aria-label', 'Open sidebar')
    }
    const handleToggle = () => {
      if (toggle.getAttribute('aria-expanded') === 'true') {
        closeSidebar()
      } else {
        openSidebar()
      }
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeSidebar()
    }
    const links = sidebar.querySelectorAll('a')

    toggle.addEventListener('click', handleToggle)
    overlay.addEventListener('click', closeSidebar)
    links.forEach((link) => link.addEventListener('click', closeSidebar))
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      toggle.removeEventListener('click', handleToggle)
      overlay.removeEventListener('click', closeSidebar)
      links.forEach((link) => link.removeEventListener('click', closeSidebar))
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousBodyOverflow
    }
  }, [])

  return null
}
