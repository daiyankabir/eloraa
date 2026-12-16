import prisma from '@/lib/prisma'
import { notFound } from 'next/navigation'
import { ProductForm } from '@/components/admin/product-form'

interface EditPageProps {
  params: Promise<{ id: string }>
}

export default async function EditProductPage({ params }: EditPageProps) {
  const { id } = await params

  const [product, categories] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: { images: { orderBy: { sortOrder: 'asc' } } },
    }),
    prisma.category.findMany({
      select: { id: true, name: true },
      orderBy: { name: 'asc' },
    }),
  ])

  if (!product) notFound()

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl lg:text-3xl font-semibold">Edit Product</h1>
          <p className="text-muted-foreground mt-1">Update product details</p>
        </div>
      </div>
      <ProductForm
        initialData={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          description: product.description ?? undefined,
          brand: product.brand ?? undefined,
          categoryId: product.categoryId,
          priceBDT: product.priceBDT,
          compareAtPriceBDT: product.compareAtPriceBDT ?? undefined,
          weightGrams: product.weightGrams ?? undefined,
          expiryNote: product.expiryNote ?? undefined,
          status: product.status,
          isFeatured: product.isFeatured,
          images: product.images,
        }}
        categories={categories}
        isEditing={true}
      />
    </div>
  )
}