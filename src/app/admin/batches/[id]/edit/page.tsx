import prisma from '@/lib/prisma'
import { notFound } from 'next/navigation'
import { BatchForm } from '@/components/admin/batch-form'

interface EditPageProps {
  params: Promise<{ id: string }>
}

export default async function EditBatchPage({ params }: EditPageProps) {
  const { id } = await params

  const [batch, products, activeBatch] = await Promise.all([
    prisma.preorderBatch.findUnique({
      where: { id },
      include: { batchProducts: { select: { productId: true } } },
    }),
    prisma.product.findMany({
      where: {
        OR: [
          { status: 'PUBLISHED' },
          { batchProducts: { some: { batchId: id } } },
        ],
      },
      select: { id: true, name: true, priceBDT: true },
      orderBy: { name: 'asc' },
    }),
    prisma.preorderBatch.findFirst({
      where: { isActive: true },
      select: { id: true },
    }),
  ])

  if (!batch) notFound()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl lg:text-3xl font-semibold">Edit Batch</h1>
        <p className="text-muted-foreground mt-1">Update batch details</p>
      </div>
      <BatchForm
        initialData={{
          id: batch.id,
          name: batch.name,
          openDate: batch.openDate.toISOString(),
          closeDate: batch.closeDate.toISOString(),
          estimatedDeliveryText: batch.estimatedDeliveryText,
          isActive: batch.isActive,
          productIds: batch.batchProducts.map((bp) => bp.productId),
        }}
        products={products}
        isEditing={true}
        activeBatchId={activeBatch?.id}
      />
    </div>
  )
}