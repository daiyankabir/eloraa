'use client'

import { ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { Header } from '@/components/header'

export function StorefrontChrome({
  children,
  footer,
}: {
  children: ReactNode
  footer: ReactNode
}) {
  const pathname = usePathname()
  const isAdminRoute = pathname?.startsWith('/admin') ?? false

  return (
    <>
      {!isAdminRoute && <Header />}
      {children}
      {!isAdminRoute && footer}
    </>
  )
}
