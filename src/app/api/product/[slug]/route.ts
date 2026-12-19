import { NextRequest, NextResponse } from 'next/server'
import { getProductBySlug } from '@/lib/products'
import { getStoreMode } from '@/lib/settings'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params

  const product = await getProductBySlug(slug, (await getStoreMode()) === 'ECOMMERCE')

  if (!product) {
    return NextResponse.json({ error: 'Product not found' }, { status: 404 })
  }

  return NextResponse.json(product)
}