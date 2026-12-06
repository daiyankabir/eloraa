'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  MessageSquare,
  Package,
  Settings,
  ShoppingCart,
  Tags,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navigation = [
  { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { name: 'Products', href: '/admin/products', icon: Package },
  { name: 'Categories', href: '/admin/categories', icon: Tags },
  { name: 'Orders', href: '/admin/orders', icon: ShoppingCart },
  { name: 'Messages', href: '/admin/messages', icon: MessageSquare },
  { name: 'Settings', href: '/admin/settings', icon: Settings },
]

export function AdminNavigation() {
  const pathname = usePathname()

  return (
    <nav className="flex-1" aria-label="Main navigation">
      <p className="mb-3 px-3 text-xs font-medium text-muted-foreground">Workspace</p>
      <ul className="space-y-1">
        {navigation.map((item) => {
          const isActive = item.href === '/admin'
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`)

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'flex h-10 items-center gap-3 rounded-md border-l-2 px-3 text-sm font-medium transition-colors',
                  isActive
                    ? 'border-primary bg-accent text-accent-foreground'
                    : 'border-transparent text-muted-foreground hover:bg-accent/70 hover:text-foreground'
                )}
              >
                <item.icon className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                <span>{item.name}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
