import prisma from '@/lib/prisma'
import { formatDate, formatBDT } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { Plus, MoreHorizontal, Calendar, Check, X } from 'lucide-react'
import Link from 'next/link'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu'

async function getBatches(searchParams: { search?: string; page?: number }) {
  const { search, page = 1 } = searchParams
  const limit = 20
  const skip = (page - 1) * limit

  const where: any = {}
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
    ]
  }

  const [batches, total] = await Promise.all([
    prisma.preorderBatch.findMany({
      where,
      include: {
        _count: { select: { batchProducts: true, orders: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.preorderBatch.count({ where }),
  ])

  return { batches, total, totalPages: Math.ceil(total / limit) }
}

interface BatchesPageProps {
  searchParams: Promise<{ search?: string; page?: string }>
}

export default async function BatchesPage({ searchParams }: BatchesPageProps) {
  const params = await searchParams
  const { batches, total, totalPages } = await getBatches({
    search: params.search,
    page: parseInt(params.page || '1'),
  })

  const currentPage = parseInt(params.page || '1')
  const now = new Date()

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl lg:text-3xl font-semibold">Pre-order Batches</h1>
          <p className="text-muted-foreground mt-1">Manage pre-order batches and their products</p>
        </div>
        <Link href="/admin/batches/new" className="btn btn-primary">
          <Plus className="w-4 h-4 mr-2" />
          Create Batch
        </Link>
      </div>

      <div className="flex gap-4 mb-6">
        <div className="flex-1 relative max-w-md">
          <input
            type="search"
            placeholder="Search batches..."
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
              <TableHead className="hidden md:table-cell">Period</TableHead>
              <TableHead className="hidden lg:table-cell">Est. Delivery</TableHead>
              <TableHead className="w-36">Products</TableHead>
              <TableHead className="w-36">Orders</TableHead>
              <TableHead className="w-40">Status</TableHead>
              <TableHead className="w-60 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {batches.map((batch) => (
              <TableRow key={batch.id}>
                <TableCell className="font-medium">{batch.name}</TableCell>
                <TableCell className="hidden md:table-cell">
                  <div className="text-sm">
                    <div>{formatDate(batch.openDate)} → {formatDate(batch.closeDate)}</div>
                  </div>
                </TableCell>
                <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
                  {batch.estimatedDeliveryText}
                </TableCell>
                <TableCell>
                  <span className="text-sm text-muted-foreground">{batch._count.batchProducts} product(s)</span>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-muted-foreground">{batch._count.orders} order(s)</span>
                </TableCell>
                <TableCell>
                  <Badge
                    variant={
                      batch.isActive && batch.openDate <= now && batch.closeDate >= now ? 'success'
                      : batch.closeDate < now ? 'destructive'
                      : batch.openDate > now ? 'info'
                      : 'secondary'
                    }
                  >
                    {batch.isActive
                      ? batch.openDate <= now && batch.closeDate >= now
                        ? 'Active'
                        : batch.openDate > now
                        ? 'Scheduled'
                        : 'Closed'
                      : 'Inactive'}
                  </Badge>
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
                        <Link href={`/admin/batches/${batch.id}/edit`}>
                          <Calendar className="w-4 h-4 mr-2" />
                          Edit
                        </Link>
                      </DropdownMenuItem>
                      {batch.isActive ? (
                        <DropdownMenuItem className="text-destructive focus:text-destructive" asChild>
                          <form action="/api/admin/batches/deactivate" method="POST">
                            <input type="hidden" name="id" value={batch.id} />
                            <button type="submit" className="w-full text-left flex items-center gap-2">
                              <X className="w-4 h-4" />
                              Deactivate
                            </button>
                          </form>
                        </DropdownMenuItem>
                      ) : (
                        <DropdownMenuItem asChild>
                          <form action="/api/admin/batches/activate" method="POST">
                            <input type="hidden" name="id" value={batch.id} />
                            <button type="submit" className="w-full text-left flex items-center gap-2">
                              <Check className="w-4 h-4" />
                              Activate
                            </button>
                          </form>
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-destructive focus:text-destructive" asChild>
                        <form action="/api/admin/batches/delete" method="POST">
                          <input type="hidden" name="id" value={batch.id} />
                          <button type="submit" className="w-full text-left flex items-center gap-2">
                            <X className="w-4 h-4" />
                            Delete
                          </button>
                        </form>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
            {batches.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-12">
                  <p className="text-muted-foreground">No batches found</p>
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