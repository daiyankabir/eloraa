import type { Prisma } from '@prisma/client'
import prisma from '@/lib/prisma'

const productDetailsInclude = {
  images: { orderBy: { sortOrder: 'asc' } },
  category: true,
  batchProducts: {
    include: {
      batch: true,
    },
  },
} satisfies Prisma.ProductInclude

export type ProductWithDetails = Prisma.ProductGetPayload<{
  include: typeof productDetailsInclude
}>

export function getProductBySlug(slug: string) {
  return prisma.product.findUnique({
    where: { slug },
    include: productDetailsInclude,
  })
}
