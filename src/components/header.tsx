'use client'

import Link from 'next/link'
import { useCart } from '@/hooks/use-cart'
import { formatBDT } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { CartDrawer } from '@/components/cart-drawer'
import { ShoppingCart, Menu, X, Search } from 'lucide-react'
import { useState } from 'react'
import { getBrandSettings } from '@/lib/settings'

export function Header() {
  const { items, getItemCount, getSubtotal, toggleCart, openCart } = useCart()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const itemCount = getItemCount()
  const subtotal = getSubtotal()

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      {/* Top Bar - Announcement */}
      <div className="bg-sage-900 text-white py-2 text-center text-sm hidden sm:block">
        Free delivery on orders over ৳3,000 • Pre-order batches close every 2 weeks
      </div>

      {/* Main Header */}
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-muted transition-colors"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 flex-shrink-0" aria-label="Eloraa Home">
            <span className="font-display text-xl font-semibold text-foreground">Eloraa</span>
            <span className="hidden sm:inline text-xs text-muted-foreground uppercase tracking-wider">German Skin Care</span>
          </Link>

          {/* Search */}
          <div className="hidden md:flex flex-1 max-w-md mx-8">
            <Link
              href="/shop"
              className="flex w-full items-center gap-2 px-4 py-2 bg-muted rounded-lg text-sm text-muted-foreground hover:bg-muted/80 transition-colors"
            >
              <Search className="w-4 h-4" />
              <span>Search products...</span>
            </Link>
          </div>

          {/* Mobile Search */}
          <button
            onClick={() => setSearchOpen(!searchOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-muted transition-colors"
            aria-label="Search"
          >
            <Search className="w-5 h-5" />
          </button>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {/* Account Link */}
            <Link
              href="/account"
              className="hidden sm:flex items-center gap-1 px-3 py-2 text-sm font-medium text-foreground hover:text-primary transition-colors"
            >
              Account
            </Link>

            {/* Cart Button */}
            <button
              onClick={openCart}
              className="relative p-2 rounded-lg hover:bg-muted transition-colors"
              aria-label={`Cart ${itemCount > 0 ? `with ${itemCount} items` : 'empty'}`}
            >
              <ShoppingCart className="w-6 h-6" />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-primary text-primary-foreground text-xs font-medium flex items-center justify-center">
                  {itemCount > 99 ? '99+' : itemCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        {searchOpen && (
          <div className="md:hidden py-4 border-t">
            <Link
              href="/shop"
              className="flex w-full items-center gap-2 px-4 py-2 bg-muted rounded-lg text-sm text-muted-foreground"
            >
              <Search className="w-4 h-4" />
              <span>Search products...</span>
            </Link>
          </div>
        )}

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <nav className="md:hidden py-4 border-t space-y-1" role="navigation" aria-label="Mobile menu">
            <Link href="/shop" className="block px-3 py-2 text-sm font-medium hover:bg-muted rounded-lg" onClick={() => setMobileMenuOpen(false)}>
              Shop
            </Link>
            <Link href="/about" className="block px-3 py-2 text-sm font-medium hover:bg-muted rounded-lg" onClick={() => setMobileMenuOpen(false)}>
              About Eloraa
            </Link>
            <Link href="/how-it-works" className="block px-3 py-2 text-sm font-medium hover:bg-muted rounded-lg" onClick={() => setMobileMenuOpen(false)}>
              How Pre-Order Works
            </Link>
            <Link href="/shipping" className="block px-3 py-2 text-sm font-medium hover:bg-muted rounded-lg" onClick={() => setMobileMenuOpen(false)}>
              Shipping & Delivery
            </Link>
            <Link href="/contact" className="block px-3 py-2 text-sm font-medium hover:bg-muted rounded-lg" onClick={() => setMobileMenuOpen(false)}>
              Contact
            </Link>
            <Link href="/account" className="block px-3 py-2 text-sm font-medium hover:bg-muted rounded-lg" onClick={() => setMobileMenuOpen(false)}>
              My Account
            </Link>
          </nav>
        )}
      </div>

      {/* Cart Drawer */}
      <CartDrawer />
    </header>
  )
}