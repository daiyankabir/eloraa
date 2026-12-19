'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useCart } from '@/hooks/use-cart'
import { CartDrawer } from '@/components/cart-drawer'
import { ShoppingCart, Menu, X, Search } from 'lucide-react'
import { useState } from 'react'
import { ThemeToggle } from '@/components/theme-toggle'
import type { StoreMode } from '@/lib/settings'
import { DEFAULT_MESSENGER_PAGE_USERNAME } from '@/lib/messenger'

export function Header({
  storeMode = 'ECOMMERCE',
  messengerPageUsername = DEFAULT_MESSENGER_PAGE_USERNAME,
}: {
  storeMode?: StoreMode
  messengerPageUsername?: string
}) {
  const { getItemCount, openCart } = useCart()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const itemCount = getItemCount()

  return (
    <>
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 supports-[backdrop-filter]:bg-background/90">
      {/* Top Bar - Announcement */}
      <div className="hidden bg-brand py-2 text-center text-sm text-brand-foreground sm:block">
        Products sourced from Germany
      </div>

      {/* Main Header */}
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 flex-shrink-0" aria-label="Eloraa Home">
            <Image
              src="/images/eloraa-logo.png"
              alt="Eloraa logo"
              width={415}
              height={150}
              priority
              className="h-10 w-auto sm:h-11"
            />
          </Link>

          <nav className="hidden items-center gap-5 lg:flex" aria-label="Primary">
            <Link href="/shop" className="text-sm font-medium text-foreground transition-colors hover:text-primary">
              Shop
            </Link>
            <Link href="/about" className="text-sm font-medium text-foreground transition-colors hover:text-primary">
              About
            </Link>
          </nav>

          {/* Search */}
          <div className="hidden min-w-0 max-w-sm flex-1 md:flex">
            <Link
              href="/shop"
              className="flex min-h-11 w-full items-center gap-2 rounded-md bg-muted px-4 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted/80"
            >
              <Search className="w-4 h-4" />
              <span>Search products</span>
            </Link>
          </div>

          {/* Mobile Search */}
          <button
            onClick={() => setSearchOpen(!searchOpen)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
            aria-label="Search"
          >
            <Search className="w-5 h-5" />
          </button>

          {/* Actions */}
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Account Link */}
            <Link
              href="/account/orders"
              className="hidden items-center px-3 py-2 text-sm font-medium text-foreground transition-colors hover:text-primary sm:flex"
            >
              Account
            </Link>

            <ThemeToggle />

            {storeMode === 'ECOMMERCE' && (
              <button
                onClick={openCart}
                className="relative inline-flex h-11 w-11 items-center justify-center rounded-md text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label={`Cart ${itemCount > 0 ? `with ${itemCount} items` : 'empty'}`}
              >
                <ShoppingCart className="w-6 h-6" />
                {itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-primary text-primary-foreground text-xs font-medium flex items-center justify-center">
                    {itemCount > 99 ? '99+' : itemCount}
                  </span>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Mobile Search Bar */}
        {searchOpen && (
          <div className="py-4 border-t lg:hidden">
            <Link
              href="/shop"
              className="flex min-h-11 w-full items-center gap-2 rounded-md bg-muted px-4 py-2 text-sm text-muted-foreground"
            >
              <Search className="w-4 h-4" />
              <span>Search products</span>
            </Link>
          </div>
        )}

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <nav className="space-y-1 border-t py-4 lg:hidden" aria-label="Mobile menu">
            <Link href="/shop" className="block rounded-md px-3 py-3 text-sm font-medium hover:bg-muted" onClick={() => setMobileMenuOpen(false)}>
              Shop
            </Link>
            <Link href="/about" className="block rounded-md px-3 py-3 text-sm font-medium hover:bg-muted" onClick={() => setMobileMenuOpen(false)}>
              About Eloraa
            </Link>
            <Link href="/shipping" className="block rounded-md px-3 py-3 text-sm font-medium hover:bg-muted" onClick={() => setMobileMenuOpen(false)}>
              Shipping & Delivery
            </Link>
            <Link href="/contact" className="block rounded-md px-3 py-3 text-sm font-medium hover:bg-muted" onClick={() => setMobileMenuOpen(false)}>
              Contact
            </Link>
            <Link href="/account/orders" className="block rounded-md px-3 py-3 text-sm font-medium hover:bg-muted" onClick={() => setMobileMenuOpen(false)}>
              My Account
            </Link>
          </nav>
        )}
      </div>

    </header>
    {storeMode === 'ECOMMERCE' && <CartDrawer />}
    </>
  )
}