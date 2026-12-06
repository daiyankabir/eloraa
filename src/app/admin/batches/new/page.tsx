import prisma from '@/lib/prisma'
import { BatchForm } from '@/components/admin/batch-form'

export default async function NewBatchPage() {
  const products = await prisma.product.findMany({
    where: { status: 'PUBLISHED' },
    select: { id: true, name: true, priceBDT: true },
    orderBy: { name: 'asc' },
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl lg:text-3xl font-semibold">Create Batch</h1>
        <p className="text-muted-foreground mt-1">Create a new pre-order batch</p>
      </div>
      <BatchForm products={products} isEditing={false} />
    </div>
  )
}