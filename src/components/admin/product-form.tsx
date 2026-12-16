'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, Controller } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Upload, X, Image as ImageIcon, Loader2, GripVertical } from 'lucide-react'
import { cn } from '@/lib/utils'
import { arrayMove } from '@dnd-kit/sortable'
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { ImageUpload } from './image-upload'

const productSchema = z.object({
  name: z.string().min(1, 'Name is required').max(200),
  slug: z.string().min(1, 'Slug is required').regex(/^[a-z0-9-]+$/, 'Slug must be lowercase with hyphens only'),
  description: z.string().optional(),
  brand: z.string().optional(),
  categoryId: z.string().min(1, 'Category is required'),
  priceBDT: z.number().int().min(0, 'Price must be a positive integer'),
  compareAtPriceBDT: z.number().int().min(0).optional().nullable(),
  weightGrams: z.number().int().min(0).optional().nullable(),
  expiryNote: z.string().optional(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'UNAVAILABLE', 'ARCHIVED']),
  isFeatured: z.boolean(),
})

type ProductFormData = z.infer<typeof productSchema>

interface ProductFormProps {
  initialData?: Partial<ProductFormData> & { id?: string; images?: { id: string; url: string; sortOrder: number }[] }
  categories: { id: string; name: string }[]
  isEditing: boolean
}

export function ProductForm({ initialData, categories, isEditing }: ProductFormProps) {
  const router = useRouter()
  const [images, setImages] = useState<{ id: string; url: string; sortOrder: number }[]>(
    initialData?.images?.sort((a, b) => a.sortOrder - b.sortOrder).map((img, index) => ({
      ...img,
      sortOrder: index,
    })) || []
  )
  const [uploading, setUploading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const form = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: '',
      slug: '',
      description: '',
      brand: '',
      categoryId: '',
      priceBDT: 0,
      compareAtPriceBDT: null,
      weightGrams: null,
      expiryNote: '',
      status: 'DRAFT',
      isFeatured: false,
      ...initialData,
    },
  })

  useEffect(() => {
    if (initialData) {
      form.reset({
        name: initialData.name || '',
        slug: initialData.slug || '',
        description: initialData.description || '',
        brand: initialData.brand || '',
        categoryId: initialData.categoryId || '',
        priceBDT: initialData.priceBDT || 0,
        compareAtPriceBDT: initialData.compareAtPriceBDT ?? null,
        weightGrams: initialData.weightGrams ?? null,
        expiryNote: initialData.expiryNote || '',
        status: initialData.status || 'DRAFT',
        isFeatured: initialData.isFeatured ?? false,
      })
    }
  }, [initialData, form])

  const handleImageUpload = async (newImages: { url: string; publicId: string }[]) => {
    setImages((prev) => [
      ...prev,
      ...newImages.map((img, index) => ({
        id: img.publicId,
        url: img.url,
        sortOrder: prev.length + index,
      })),
    ])
  }

  const handleImageDelete = (imageId: string) => {
    setImages((prev) => prev.filter((img) => img.id !== imageId))
  }

  const handleImageReorder = (oldIndex: number, newIndex: number) => {
    setImages((prev) => arrayMove(prev, oldIndex, newIndex).map((img, index) => ({ ...img, sortOrder: index })))
  }

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const handleDragEnd = (event: any) => {
    const { active, over } = event
    if (active.id !== over?.id) {
      const oldIndex = images.findIndex((img) => img.id === active.id)
      const newIndex = images.findIndex((img) => img.id === over.id)
      handleImageReorder(oldIndex, newIndex)
    }
  }

  const onSubmit = async (data: ProductFormData) => {
    setErrors({})
    const submitData = {
      ...data,
      compareAtPriceBDT: data.compareAtPriceBDT || null,
      weightGrams: data.weightGrams || null,
      images: images.map((img, index) => ({
        url: img.url,
        sortOrder: index,
      })),
    }

    try {
      const productId = isEditing ? initialData!.id : undefined
      const response = await fetch(productId ? `/api/admin/products/${productId}` : '/api/admin/products', {
        method: isEditing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submitData),
      })

      if (!response.ok) {
        const error = await response.json()
        if (error.fieldErrors) {
          setErrors(error.fieldErrors)
        }
        throw new Error(error.message || 'Failed to save product')
      }

      router.push('/admin/products')
      router.refresh()
    } catch (error) {
      if (!errors.general) {
        setErrors({ general: error instanceof Error ? error.message : 'Failed to save product' })
      }
    }
  }

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '')
  }

  const handleNameChange = (value: string) => {
    form.setValue('name', value)
    if (!form.watch('slug') || form.getFieldState('slug').isDirty === false) {
      form.setValue('slug', generateSlug(value))
    }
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
          <CardTitle>Basic Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Controller
              name="name"
              control={form.control}
              render={({ field }) => (
                <Input
                  label="Product Name"
                  placeholder="Balea Med Ultra Sensitive Wash Gel"
                  {...field}
                  onChange={(e) => {
                    field.onChange(e.target.value)
                    handleNameChange(e.target.value)
                  }}
                  error={errors.name}
                />
              )}
            />
            <Controller
              name="slug"
              control={form.control}
              render={({ field }) => (
                <Input
                  label="Slug (URL)"
                  placeholder="balea-med-ultra-sensitive-wash-gel"
                  {...field}
                  error={errors.slug}
                  helperText="Auto-generated from name. Lowercase, hyphens only."
                />
              )}
            />
          </div>

          <Controller
            name="brand"
            control={form.control}
            render={({ field }) => (
              <Input
                label="Brand"
                placeholder="Balea"
                {...field}
              />
            )}
          />

          <Controller
            name="categoryId"
            control={form.control}
            render={({ field }) => (
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />

          <Controller
            name="description"
            control={form.control}
            render={({ field }) => (
              <Textarea
                label="Description"
                placeholder="Product description for customers..."
                {...field}
                rows={4}
              />
            )}
          />
        </CardContent>
      </Card>

      {/* Pricing & Details */}
      <Card>
        <CardHeader>
          <CardTitle>Pricing & Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Controller
              name="priceBDT"
              control={form.control}
              render={({ field }) => (
                <Input
                  label="Price (BDT)"
                  type="number"
                  min="0"
                  step="1"
                  {...field}
                  value={field.value?.toString() || ''}
                  onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : 0)}
                  error={errors.priceBDT}
                />
              )}
            />
            <Controller
              name="compareAtPriceBDT"
              control={form.control}
              render={({ field }) => (
                <Input
                  label="Compare At Price (BDT)"
                  type="number"
                  min="0"
                  step="1"
                  {...field}
                  value={field.value?.toString() || ''}
                  onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : null)}
                  helperText="Original price for discount display"
                />
              )}
            />
            <Controller
              name="weightGrams"
              control={form.control}
              render={({ field }) => (
                <Input
                  label="Weight (grams)"
                  type="number"
                  min="0"
                  step="1"
                  {...field}
                  value={field.value?.toString() || ''}
                  onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : null)}
                />
              )}
            />
            <Controller
              name="expiryNote"
              control={form.control}
              render={({ field }) => (
                <Input
                  label="Expiry Note"
                  placeholder="e.g., 12 months after opening"
                  {...field}
                />
              )}
            />
          </div>

          <Controller
            name="status"
            control={form.control}
            render={({ field }) => (
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="DRAFT">Draft</SelectItem>
                  <SelectItem value="PUBLISHED">Published</SelectItem>
                  <SelectItem value="UNAVAILABLE">Currently unavailable</SelectItem>
                  <SelectItem value="ARCHIVED">Archived</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
          <p className="text-xs text-muted-foreground">
            Published products appear in the storefront and can be ordered. Choose Currently unavailable to show the product without purchase controls.
          </p>
          <Controller
            name="isFeatured"
            control={form.control}
            render={({ field }) => (
              <label className="flex items-start gap-3 rounded-lg border p-4">
                <Checkbox
                  id="isFeatured"
                  checked={field.value}
                  onCheckedChange={(checked) => field.onChange(checked === true)}
                />
                <span>
                  <span className="block text-sm font-medium">Feature on homepage</span>
                  <span className="mt-1 block text-xs text-muted-foreground">
                    Feature this product alongside any others you select.
                  </span>
                </span>
              </label>
            )}
          />
        </CardContent>
      </Card>

      {/* Images */}
      <Card>
        <CardHeader>
          <CardTitle>Product Images</CardTitle>
        </CardHeader>
        <CardContent>
          <ImageUpload
            images={images}
            onUpload={handleImageUpload}
            onDelete={handleImageDelete}
            onReorder={handleImageReorder}
            uploading={uploading}
            maxImages={10}
          />
          <p className="text-xs text-muted-foreground mt-2">
            Drag to reorder. First image is the main product image. Max 10 images, 5MB each (JPG, PNG, WebP).
          </p>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex justify-end gap-3 pt-4 border-t">
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" loading={uploading}>
          {isEditing ? 'Update Product' : 'Create Product'}
        </Button>
      </div>
    </form>
  )
}

function SortableImageItem({ image, index, onDelete, onDragStart }: {
  image: { id: string; url: string; sortOrder: number }
  index: number
  onDelete: (id: string) => void
  onDragStart: any
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: image.id, data: { index } })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div ref={setNodeRef} style={style} className="relative group">
      <div
        {...attributes}
        {...listeners}
        className="absolute inset-y-0 left-0 w-8 flex items-center justify-center cursor-grab bg-muted/50 hover:bg-muted text-muted-foreground"
        aria-label="Drag to reorder"
      >
        <GripVertical className="w-5 h-5" />
      </div>
      <div className="relative aspect-square rounded-lg overflow-hidden bg-muted pl-8">
        <img src={image.url} alt={`Image ${index + 1}`} className="w-full h-full object-cover" />
        {index === 0 && (
          <span className="absolute top-2 left-2 bg-primary text-primary-foreground text-xs px-1.5 py-0.5 rounded">Main</span>
        )}
      </div>
      <button
        type="button"
        onClick={() => onDelete(image.id)}
        className="absolute top-1 right-1 p-1 rounded-full bg-destructive/90 text-destructive-foreground opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive"
        aria-label={`Delete image ${index + 1}`}
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  )
}

function sortableKeyboardCoordinates(event: KeyboardEvent) {
  const { active, items } = event.currentTarget as any
  // Simplified - in real implementation use @dnd-kit's built-in coordinate getter
  return { x: 0, y: 0 }
}