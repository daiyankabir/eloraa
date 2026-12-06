import prisma from '@/lib/prisma'
import { formatDate } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { MoreHorizontal, Mail, Search } from 'lucide-react'
import Link from 'next/link'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'

const statusOptions = [
  { value: 'NEW', label: 'New' },
  { value: 'READ', label: 'Read' },
  { value: 'REPLIED', label: 'Replied' },
]

const statusColors: Record<string, string> = {
  NEW: 'bg-blue-100 text-blue-800',
  READ: 'bg-green-100 text-green-800',
  REPLIED: 'bg-gray-100 text-gray-800',
}

async function getMessages(searchParams: {
  search?: string
  status?: string
  page?: number
}) {
  const { search, status, page = 1 } = searchParams
  const limit = 20
  const skip = (page - 1) * limit

  const where: any = {}
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
      { subject: { contains: search, mode: 'insensitive' } },
      { orderNumber: { contains: search, mode: 'insensitive' } },
    ]
  }
  if (status) where.status = status

  const [messages, total] = await Promise.all([
    prisma.message.findMany({
      where,
      include: {
        replies: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          include: { admin: { select: { name: true } } },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.message.count({ where }),
  ])

  return { messages, total, totalPages: Math.ceil(total / limit) }
}

interface MessagesPageProps {
  searchParams: Promise<{ search?: string; status?: string; page?: string }>
}

export default async function MessagesPage({ searchParams }: MessagesPageProps) {
  const params = await searchParams
  const { messages, total, totalPages } = await getMessages({
    search: params.search,
    status: params.status,
    page: parseInt(params.page || '1'),
  })

  const currentPage = parseInt(params.page || '1')

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl lg:text-3xl font-semibold">Messages</h1>
          <p className="text-muted-foreground mt-1">Customer inquiries and messages</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="search"
            placeholder="Search name, email, subject, order #..."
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

        <Select value={params.status || ''} onValueChange={(value) => updateUrl('status', value)}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All Statuses</SelectItem>
            {statusOptions.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="text-sm text-muted-foreground">
        Showing {total === 0 ? 0 : (currentPage - 1) * 20 + 1}–{Math.min(currentPage * 20, total)} of {total} message{total !== 1 ? 's' : ''}
      </div>

      <div className="rounded-lg border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Subject</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead className="hidden md:table-cell">Order #</TableHead>
              <TableHead className="w-40">Status</TableHead>
              <TableHead className="w-36">Date</TableHead>
              <TableHead className="w-60 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {messages.map((message) => (
              <TableRow key={message.id}>
                <TableCell>
                  <div className="font-medium">{message.subject}</div>
                  <div className="text-xs text-muted-foreground line-clamp-1">{message.body}</div>
                </TableCell>
                <TableCell>
                  <div className="font-medium">{message.name}</div>
                  <div className="text-xs text-muted-foreground">{message.email}</div>
                  {message.phone && <div className="text-xs text-muted-foreground">{message.phone}</div>}
                </TableCell>
                <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                  {message.orderNumber || '—'}
                </TableCell>
                <TableCell>
                  <Badge className={statusColors[message.status]}>
                    {statusOptions.find((o) => o.value === message.status)?.label || message.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">{formatDate(message.createdAt)}</TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild>
                        <Link href={`/admin/messages/${message.id}`}>
                          <Mail className="w-4 h-4 mr-2" />
                          View & Reply
                        </Link>
                      </DropdownMenuItem>
                      {message.status === 'NEW' && (
                        <DropdownMenuItem asChild>
                          <form action="/api/admin/messages/mark-read" method="POST">
                            <input type="hidden" name="id" value={message.id} />
                            <button type="submit" className="w-full text-left flex items-center gap-2">
                              Mark as Read
                            </button>
                          </form>
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-destructive focus:text-destructive" asChild>
                        <form action="/api/admin/messages/delete" method="POST">
                          <input type="hidden" name="id" value={message.id} />
                          <button type="submit" className="w-full text-left flex items-center gap-2">
                            Delete
                          </button>
                        </form>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
            {messages.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12">
                  <p className="text-muted-foreground">No messages found</p>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <nav className="flex items-center justify-center gap-2" aria-label="Pagination">
          {currentPage > 1 && (
            <a href={`?${buildQueryString(params, currentPage - 1)}`} className="btn btn-outline btn-sm">
              Previous
            </a>
          )}
          <span className="px-4 text-sm text-muted-foreground">Page {currentPage} of {totalPages}</span>
          {currentPage < totalPages && (
            <a href={`?${buildQueryString(params, currentPage + 1)}`} className="btn btn-outline btn-sm">
              Next
            </a>
          )}
        </nav>
      )}
    </div>
  )
}

function updateUrl(key: string, value: string) {
  const url = new URL(window.location.href)
  if (value) url.searchParams.set(key, value)
  else url.searchParams.delete(key)
  url.searchParams.delete('page')
  window.location.href = url.toString()
}

function buildQueryString(params: any, page: number) {
  const searchParams = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value) searchParams.set(key, value as string)
  })
  searchParams.set('page', String(page))
  return searchParams.toString()
}