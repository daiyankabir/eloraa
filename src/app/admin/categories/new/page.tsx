'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { slugify } from '@/lib/utils'

const categorySchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  slug: z.string().min(1, 'Slug is required').regex(/^[a-z0-9-]+$/, 'Slug must be lowercase with hyphens only'),
})

type CategoryFormData = z.infer<typeof categorySchema>

export default function NewCategoryPage() {
  const router = useRouter()
  const [errors, setErrors] = useState<Record<string, string>>({})

  const form = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: '', slug: '' },
  })

  const handleNameChange = (value: string) => {
    form.setValue('name', value)
    if (!form.watch('slug') || form.getFieldState('slug').isDirty === false) {
      form.setValue('slug', slugify(value))
    }
  }

  const onSubmit = async (data: CategoryFormData) => {
    setErrors({})
    try {
      const response = await fetch('/api/admin/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        const error = await response.json()
        if (error.fieldErrors) setErrors(error.fieldErrors)
        throw new Error(error.message || 'Failed to create category')
      }

      router.push('/admin/categories')
      router.refresh()
    } catch (error) {
      if (!errors.general) {
        setErrors({ general: error instanceof Error ? error.message : 'Failed to create category' })
      }
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl lg:text-3xl font-semibold">Add Category</h1>
        <p className="text-muted-foreground mt-1">Create a new product category</p>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {errors.general && (
          <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm" role="alert">
            {errors.general}
          </div>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Category Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Controller
              name="name"
              control={form.control}
              render={({ field }) => (
                <Input
                  label="Name"
                  placeholder="Cleansers"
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
                  placeholder="cleansers"
                  {...field}
                  error={errors.slug}
                  helperText="Auto-generated from name. Lowercase, hyphens only."
                />
              )}
            />
          </CardContent>
        </Card>

        <div className="flex justify-end gap-3 pt-4 border-t">
          <Link href="/admin/categories" className="btn btn-outline">
            Cancel
          </Link>
          <Button type="submit">Create Category</Button>
        </div>
      </form>
    </div>
  )
}

// Need Controller import
import { Controller } from 'react-hook-form'