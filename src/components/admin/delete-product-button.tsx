'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, Trash2 } from 'lucide-react'
import { DropdownMenuItem } from '@/components/ui/dropdown-menu'

interface DeleteProductButtonProps {
  productId: string
}

export function DeleteProductButton({ productId }: DeleteProductButtonProps) {
  const router = useRouter()
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const deleteProduct = async () => {
    setError(null)
    setDeleting(true)

    try {
      const response = await fetch(`/api/admin/products/${encodeURIComponent(productId)}`, {
        method: 'DELETE',
      })
      const result = await response.json() as { error?: string }

      if (!response.ok) {
        throw new Error(result.error || 'Failed to delete product')
      }

      router.refresh()
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to delete product')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      <DropdownMenuItem
        className="text-destructive focus:text-destructive"
        disabled={deleting}
        onSelect={(event) => {
          event.preventDefault()
          if (!deleting) void deleteProduct()
        }}
      >
        {deleting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Trash2 className="w-4 h-4 mr-2" />}
        {deleting ? 'Deleting...' : 'Delete'}
      </DropdownMenuItem>
      {error && (
        <p role="alert" className="max-w-64 px-2 py-1 text-xs text-destructive">
          {error}
        </p>
      )}
    </>
  )
}
