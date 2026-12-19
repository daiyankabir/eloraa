import type { Prisma } from '@prisma/client'
import prisma from '@/lib/prisma'

const productDetailsInclude = {
  images: { orderBy: { sortOrder: 'asc' } },
  category: true,
} satisfies Prisma.ProductInclude

export type ProductWithDetails = Prisma.ProductGetPayload<{
  include: typeof productDetailsInclude
}>

export type PublicProductDetails = Pick<
  ProductWithDetails,
  'id' | 'name' | 'slug' | 'brand' | 'description' | 'weightGrams' | 'expiryNote' | 'status'
> & {
  priceBDT?: ProductWithDetails['priceBDT']
  compareAtPriceBDT?: ProductWithDetails['compareAtPriceBDT']
  images: Pick<ProductWithDetails['images'][number], 'id' | 'url' | 'sortOrder'>[]
  category: Pick<ProductWithDetails['category'], 'name' | 'slug'>
}

export async function getProductBySlug(
  slug: string,
  includePricing = true
): Promise<PublicProductDetails | null> {
  if (includePricing) {
    return prisma.product.findUnique({
      where: { slug },
      include: productDetailsInclude,
    })
  }

  return prisma.product.findUnique({
    where: { slug },
    select: {
      id: true,
      name: true,
      slug: true,
      brand: true,
      description: true,
      weightGrams: true,
      expiryNote: true,
      status: true,
      images: {
        orderBy: { sortOrder: 'asc' },
        select: { id: true, url: true, sortOrder: true },
      },
      category: { select: { name: true, slug: true } },
    },
  })
}
