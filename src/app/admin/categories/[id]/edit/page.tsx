import prisma from '@/lib/prisma'
import { notFound } from 'next/navigation'
import { EditCategoryForm } from './edit-form'

interface EditPageProps {
  params: Promise<{ id: string }>
}

export default async function EditCategoryPage({ params }: EditPageProps) {
  const { id } = await params

  const category = await prisma.category.findUnique({
    where: { id },
  })

  if (!category) notFound()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl lg:text-3xl font-semibold">Edit Category</h1>
        <p className="text-muted-foreground mt-1">Update category details</p>
      </div>
      <EditCategoryForm initialData={category} />
    </div>
  )
}