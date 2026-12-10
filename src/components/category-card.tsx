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
      className="group rounded-xl border border-border bg-card p-6 text-center transition-[border-color,box-shadow] hover:border-primary hover:shadow-md"
      aria-label={`Browse ${category.name}`}
    >
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 transition-colors group-hover:bg-primary/15">
        <svg className="h-7 w-7 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      </div>
      <h3 className="font-medium text-sm mb-1">{category.name}</h3>
      <p className="text-xs text-muted-foreground">{category._count.products} products</p>
    </Link>
  )
}