import { getStoreMode } from '@/lib/settings'
import { redirect } from 'next/navigation'
import type { ReactNode } from 'react'

export default async function CheckoutLayout({ children }: { children: ReactNode }) {
  if (await getStoreMode() === 'MESSENGER') redirect('/shop')
  return children
}
