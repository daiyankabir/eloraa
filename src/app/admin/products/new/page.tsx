import prisma from '@/lib/prisma'
import { ProductForm } from '@/components/admin/product-form'

export default async function NewProductPage() {
  const categories = await prisma.category.findMany({
    select: { id: true, name: true },
    orderBy: { name: 'asc' },
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl lg:text-3xl font-semibold">Add Product</h1>
          <p className="text-muted-foreground mt-1">Create a new product for your catalog</p>
        </div>
      </div>
      <ProductForm categories={categories} isEditing={false} />
    </div>
  )
}