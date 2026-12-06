'use client'

import { useCart } from '@/hooks/use-cart'
import { formatBDT, calculateDeliveryFee } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { X } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { getPaymentSettings } from '@/lib/settings'

export function CartDrawer() {
  const { items, isOpen, closeCart, removeItem, updateQuantity, getSubtotal, getItemCount } = useCart()
  const subtotal = getSubtotal()

  // We need to get payment settings for delivery fee calculation
  // For now, use default values - in production this would come from server
  const deliveryFee = subtotal >= 3000 ? 0 : 120
  const total = subtotal + deliveryFee

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex flex-col md:flex-row" role="dialog" aria-label="Shopping Cart">
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/50 md:hidden"
        onClick={closeCart}
        aria-hidden="true"
      />

      {/* Cart Panel */}
      <aside className="relative w-full max-w-md bg-card flex flex-col shadow-xl md:ml-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="font-semibold text-lg">Cart ({getItemCount()})</h2>
          <button onClick={closeCart} className="p-2 hover:bg-muted rounded-lg transition-colors" aria-label="Close cart">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {items.length === 0 ? (
            <div className="text-center py-12">
              <svg className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 11H4" />
              </svg>
              <p className="text-muted-foreground">Your cart is empty</p>
              <Link href="/shop" className="btn btn-primary mt-4 inline-block">Continue Shopping</Link>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.productId} className="flex gap-3">
                <Link href={`/product/${item.slug}`} className="relative h-20 w-20 flex-shrink-0 rounded-lg overflow-hidden bg-muted">
                  <Image src={item.image} alt={item.name} fill className="object-cover" sizes="80px" />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link href={`/product/${item.slug}`} className="font-medium text-sm line-clamp-2 block mb-1 hover:text-primary transition-colors">
                    {item.name}
                  </Link>
                  <p className="text-sm font-semibold text-foreground">{formatBDT(item.priceBDT)}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <button
                      onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                      className="p-1 rounded hover:bg-muted transition-colors"
                      aria-label="Decrease quantity"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                      </svg>
                    </button>
                    <span className="text-sm font-medium w-8 text-center">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                      className="p-1 rounded hover:bg-muted transition-colors"
                      aria-label="Increase quantity"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                    </button>
                    <button
                      onClick={() => removeItem(item.productId)}
                      className="ml-auto text-xs text-muted-foreground hover:text-destructive transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Summary */}
        {items.length > 0 && (
          <div className="border-t p-4 space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatBDT(subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Delivery Fee</span>
              <span>{deliveryFee === 0 ? 'Free' : formatBDT(deliveryFee)}</span>
            </div>
            {subtotal < 3000 && (
              <p className="text-xs text-muted-foreground text-center">
                Add {formatBDT(3000 - subtotal)} more for free delivery
              </p>
            )}
            <div className="flex justify-between text-lg font-semibold pt-2 border-t">
              <span>Total</span>
              <span>{formatBDT(total)}</span>
            </div>
            <Link href="/checkout" className="btn btn-primary btn-xl w-full" onClick={closeCart}>
              Proceed to Checkout
            </Link>
            <p className="text-xs text-center text-muted-foreground">
              Delivery fee calculated at checkout based on your address
            </p>
          </div>
        )}
      </aside>
    </div>
  )
}