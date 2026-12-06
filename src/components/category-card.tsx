import Link from 'next/link'
import { Category } from '@prisma/client'

interface CategoryCardProps {
  category: Category & {
    _count: { products: number }
  }
}

export function CategoryCard({ category }: CategoryCardProps) {
  return (
    <Link
      href={`/shop?category=${category.slug}`}
      className="group bg-card rounded-xl border border-border p-6 text-center transition-all hover:border-primary hover:shadow-md"
      aria-label={`Browse ${category.name}`}
    >
      <div className="w-14 h-14 rounded-xl bg-sage-100 flex items-center justify-center mx-auto mb-4 group-hover:bg-sage-200 transition-colors">
        <svg className="w-7 h-7 text-sage-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      </div>
      <h3 className="font-medium text-sm mb-1">{category.name}</h3>
      <p className="text-xs text-muted-foreground">{category._count.products} products</p>
    </Link>
  )
}