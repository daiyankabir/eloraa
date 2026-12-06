import prisma from '@/lib/prisma'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { Plus, Edit, Trash2, MoreHorizontal } from 'lucide-react'
import Link from 'next/link'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu'

async function getCategories(searchParams: { search?: string; page?: number }) {
  const { search, page = 1 } = searchParams
  const limit = 20
  const skip = (page - 1) * limit

  const where: any = {}
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { slug: { contains: search, mode: 'insensitive' } },
    ]
  }

  const [categories, total] = await Promise.all([
    prisma.category.findMany({
      where,
      include: {
        _count: { select: { products: true } },
      },
      orderBy: { name: 'asc' },
      skip,
      take: limit,
    }),
    prisma.category.count({ where }),
  ])

  return { categories, total, totalPages: Math.ceil(total / limit) }
}

interface CategoriesPageProps {
  searchParams: Promise<{ search?: string; page?: string }>
}

export default async function CategoriesPage({ searchParams }: CategoriesPageProps) {
  const params = await searchParams
  const { categories, total, totalPages } = await getCategories({
    search: params.search,
    page: parseInt(params.page || '1'),
  })

  const currentPage = parseInt(params.page || '1')

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl lg:text-3xl font-semibold">Categories</h1>
          <p className="text-muted-foreground mt-1">Manage product categories</p>
        </div>
        <Link href="/admin/categories/new" className="btn btn-primary">
          <Plus className="w-4 h-4 mr-2" />
          Add Category
        </Link>
      </div>

      <div className="flex gap-4 mb-6">
        <div className="flex-1 relative max-w-md">
          <input
            type="search"
            placeholder="Search categories..."
            defaultValue={params.search}
            className="w-full pl-10 pr-4 py-2 border border-input bg-background rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                const url = new URL(window.location.href)
                if (e.currentTarget.value) url.searchParams.set('search', e.currentTarget.value)
                else url.searchParams.delete('search')
                url.searchParams.delete('page')
                window.location.href = url.toString()
              }
            }}
          />
        </div>
      </div>

      <div className="rounded-lg border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead className="w-48">Products</TableHead>
              <TableHead className="w-60 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.map((category) => (
              <TableRow key={category.id}>
                <TableCell className="font-medium">{category.name}</TableCell>
                <TableCell className="text-muted-foreground">{category.slug}</TableCell>
                <TableCell>
                  <span className="text-sm text-muted-foreground">{category._count.products} product(s)</span>
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild>
                        <Link href={`/admin/categories/${category.id}/edit`}>
                          <Edit className="w-4 h-4 mr-2" />
                          Edit
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-destructive focus:text-destructive" asChild>
                        <form action="/api/admin/categories/delete" method="POST">
                          <input type="hidden" name="id" value={category.id} />
                          <button type="submit" className="w-full text-left flex items-center gap-2">
                            <Trash2 className="w-4 h-4" />
                            Delete
                          </button>
                        </form>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
            {categories.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-12">
                  <p className="text-muted-foreground">No categories found</p>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <nav className="flex items-center justify-center gap-2" aria-label="Pagination">
          {currentPage > 1 && (
            <a
              href={`?${new URLSearchParams({ ...params, page: String(currentPage - 1) }).toString()}`}
              className="btn btn-outline btn-sm"
            >
              Previous
            </a>
          )}
          <span className="px-4 text-sm text-muted-foreground">
            Page {currentPage} of {totalPages}
          </span>
          {currentPage < totalPages && (
            <a
              href={`?${new URLSearchParams({ ...params, page: String(currentPage + 1) }).toString()}`}
              className="btn btn-outline btn-sm"
            >
              Next
            </a>
          )}
        </nav>
      )}
    </div>
  )
}