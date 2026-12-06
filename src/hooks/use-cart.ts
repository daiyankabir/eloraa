'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface CartItem {
  productId: string
  name: string
  priceBDT: number
  image: string
  quantity: number
  maxQuantity: number
  slug: string
}

interface CartState {
  items: CartItem[]
  isOpen: boolean
  addItem: (item: Omit<CartItem, 'quantity'> & { quantity?: number }) => void
  removeItem: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
  toggleCart: () => void
  openCart: () => void
  closeCart: () => void
  getSubtotal: () => number
  getItemCount: () => number
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,

      addItem: (item) => {
        const { items } = get()
        const existingIndex = items.findIndex((i) => i.productId === item.productId)
        const quantity = item.quantity || 1

        if (existingIndex >= 0) {
          const newItems = [...items]
          newItems[existingIndex].quantity = Math.min(
            newItems[existingIndex].quantity + quantity,
            newItems[existingIndex].maxQuantity
          )
          set({ items: newItems, isOpen: true })
        } else {
          set({ items: [...items, { ...item, quantity }], isOpen: true })
        }
      },

      removeItem: (productId) => {
        set({ items: get().items.filter((i) => i.productId !== productId) })
      },

      updateQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(productId)
          return
        }
        const { items } = get()
        const item = items.find((i) => i.productId === productId)
        if (!item) return
        const newQuantity = Math.min(quantity, item.maxQuantity)
        set({ items: items.map((i) => (i.productId === productId ? { ...i, quantity: newQuantity } : i)) })
      },

      clearCart: () => set({ items: [] }),

      toggleCart: () => set({ isOpen: !get().isOpen }),
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),

      getSubtotal: () => get().items.reduce((sum, item) => sum + item.priceBDT * item.quantity, 0),
      getItemCount: () => get().items.reduce((sum, item) => sum + item.quantity, 0),
    }),
    {
      name: 'eloraa-cart',
      partialize: (state) => ({ items: state.items }),
    }
  )
)