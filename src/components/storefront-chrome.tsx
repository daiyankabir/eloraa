'use client'

import { ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { Header } from '@/components/header'
import type { StoreMode } from '@/lib/settings'
import { DEFAULT_MESSENGER_PAGE_USERNAME } from '@/lib/messenger'

export function StorefrontChrome({
  children,
  footer,
  storeMode = 'ECOMMERCE',
  messengerPageUsername = DEFAULT_MESSENGER_PAGE_USERNAME,
}: {
  children: ReactNode
  footer: ReactNode
  storeMode?: StoreMode
  messengerPageUsername?: string
}) {
  const pathname = usePathname()
  const isAdminRoute = pathname?.startsWith('/admin') ?? false

  return (
    <>
      {!isAdminRoute && (
        <Header storeMode={storeMode} messengerPageUsername={messengerPageUsername} />
      )}
      {children}
      {!isAdminRoute && footer}
    </>
  )
}
