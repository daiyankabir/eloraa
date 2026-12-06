'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, Controller } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import Link from 'next/link'
import { AlertCircle, Loader2, Package } from 'lucide-react'
import { cn } from '@/lib/utils'

const batchSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  openDate: z.string().min(1, 'Open date is required'),
  closeDate: z.string().min(1, 'Close date is required'),
  estimatedDeliveryText: z.string().min(1, 'Estimated delivery text is required'),
  isActive: z.boolean().default(false),
  productIds: z.array(z.string()).default([]),
})

type BatchFormInput = z.input<typeof batchSchema>
type BatchFormData = z.output<typeof batchSchema>

interface BatchFormProps {
  initialData?: Partial<BatchFormData> & { id?: string }
  products: { id: string; name: string; priceBDT: number }[]
  isEditing: boolean
  activeBatchId?: string
}

export function BatchForm({ initialData, products, isEditing, activeBatchId }: BatchFormProps) {
  const router = useRouter()
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [selectedProducts, setSelectedProducts] = useState<string[]>(initialData?.productIds || [])

  const form = useForm<BatchFormInput, undefined, BatchFormData>({
    resolver: zodResolver(batchSchema),
    defaultValues: {
      name: '',
      openDate: '',
      closeDate: '',
      estimatedDeliveryText: '',
      isActive: false,
      productIds: [],
      ...initialData,
    },
  })

  useEffect(() => {
    if (initialData) {
      form.reset({
        name: initialData.name || '',
        openDate: initialData.openDate || '',
        closeDate: initialData.closeDate || '',
        estimatedDeliveryText: initialData.estimatedDeliveryText || '',
        isActive: initialData.isActive || false,
        productIds: initialData.productIds || [],
      })
    }
  }, [initialData, form])

  const handleProductToggle = (productId: string) => {
    setSelectedProducts((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    )
  }

  const onSubmit = async (data: BatchFormData) => {
    setErrors({})
    const submitData = {
      ...data,
      productIds: selectedProducts,
    }

    try {
      const batchId = isEditing ? initialData!.id : undefined
      const response = await fetch(batchId ? `/api/admin/batches/${batchId}` : '/api/admin/batches', {
        method: isEditing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submitData),
      })

      if (!response.ok) {
        const error = await response.json()
        if (error.fieldErrors) setErrors(error.fieldErrors)
        throw new Error(error.message || 'Failed to save batch')
      }

      router.push('/admin/batches')
      router.refresh()
    } catch (error) {
      if (!errors.general) {
        setErrors({ general: error instanceof Error ? error.message : 'Failed to save batch' })
      }
    }
  }

  // Format date for datetime-local input
  const formatDateForInput = (dateString: string) => {
    if (!dateString) return ''
    const date = new Date(dateString)
    return date.toISOString().slice(0, 16)
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      {errors.general && (
        <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm" role="alert">
          {errors.general}
        </div>
      )}

      {/* Basic Info */}
      <Card>
        <CardHeader>
          <CardTitle>Batch Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Controller
            name="name"
            control={form.control}
            render={({ field }) => (
              <Input
                label="Batch Name"
                placeholder="Spring Collection 2024"
                {...field}
                error={errors.name}
              />
            )}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Controller
              name="openDate"
              control={form.control}
              render={({ field }) => (
                <Input
                  label="Open Date & Time"
                  type="datetime-local"
                  {...field}
                  value={field.value ? formatDateForInput(field.value) : ''}
                  onChange={(e) => field.onChange(e.target.value)}
                  error={errors.openDate}
                />
              )}
            />
            <Controller
              name="closeDate"
              control={form.control}
              render={({ field }) => (
                <Input
                  label="Close Date & Time"
                  type="datetime-local"
                  {...field}
                  value={field.value ? formatDateForInput(field.value) : ''}
                  onChange={(e) => field.onChange(e.target.value)}
                  error={errors.closeDate}
                />
              )}
            />
          </div>

          <Controller
            name="estimatedDeliveryText"
            control={form.control}
            render={({ field }) => (
              <Input
                label="Estimated Delivery Text"
                placeholder="Estimated delivery: Late May 2024"
                {...field}
                error={errors.estimatedDeliveryText}
              />
            )}
          />

          <Controller
            name="isActive"
            control={form.control}
            render={({ field }) => (
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={Boolean(field.value)}
                  onCheckedChange={(checked) => field.onChange(checked)}
                  disabled={!!(isEditing && activeBatchId && activeBatchId !== initialData!.id)}
                />
                <Label htmlFor={field.name}>
                  Set as active batch
                  {isEditing && activeBatchId && activeBatchId !== initialData!.id && (
                    <span className="ml-2 text-xs text-muted-foreground">
                      (Only one batch can be active at a time)
                    </span>
                  )}
                </Label>
              </div>
            )}
          />
        </CardContent>
      </Card>

      {/* Product Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Products in this Batch</CardTitle>
          <CardDescription>Select which products are available in this pre-order batch</CardDescription>
        </CardHeader>
        <CardContent>
          {products.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No products available. Create products first.</p>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {products.map((product) => (
                <label
                  key={product.id}
                  className={cn(
                    'flex items-center justify-between p-3 rounded-lg border transition-colors cursor-pointer',
                    selectedProducts.includes(product.id)
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:bg-muted/50'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Checkbox
                      checked={selectedProducts.includes(product.id)}
                      onCheckedChange={() => handleProductToggle(product.id)}
                    />
                    <div>
                      <div className="font-medium">{product.name}</div>
                      <div className="text-sm text-muted-foreground">{product.priceBDT.toLocaleString()} BDT</div>
                    </div>
                  </div>
                  <Package className="w-5 h-5 text-muted-foreground" />
                </label>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex justify-end gap-3 pt-4 border-t">
        <Link href="/admin/batches" className="btn btn-outline">
          Cancel
        </Link>
        <Button type="submit" loading={false}>
          {isEditing ? 'Update Batch' : 'Create Batch'}
        </Button>
      </div>
    </form>
  )
}

function formatDateForInput(dateString: string): string {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toISOString().slice(0, 16)
}