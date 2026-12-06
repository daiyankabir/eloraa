import prisma from '@/lib/prisma'
import { notFound } from 'next/navigation'
import { formatDateTime } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { Mail, ArrowLeft, Send, Loader2, XCircle, CheckCircle } from 'lucide-react'
import Link from 'next/link'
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

async function getMessage(id: string) {
  return prisma.message.findUnique({
    where: { id },
    include: {
      replies: {
        orderBy: { createdAt: 'asc' },
        include: { admin: { select: { id: true, name: true, email: true } } },
      },
    },
  })
}

interface MessagePageProps {
  params: Promise<{ id: string }>
}

export default async function MessagePage({ params }: MessagePageProps) {
  const { id } = await params
  const message = await getMessage(id)

  if (!message) notFound()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/admin/messages" className="btn btn-ghost btn-sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Link>
          <div>
            <h1 className="font-display text-2xl lg:text-3xl font-semibold">{message.subject}</h1>
            <p className="text-muted-foreground mt-1">From {message.name} • {formatDateTime(message.createdAt)}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Badge className={statusColors[message.status]}>
            {statusOptions.find((o) => o.value === message.status)?.label || message.status}
          </Badge>
          {message.status === 'NEW' && (
            <form action="/api/admin/messages/mark-read" method="POST">
              <input type="hidden" name="id" value={message.id} />
              <Button type="submit" variant="outline" size="sm">Mark as Read</Button>
            </form>
          )}
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="sm">Delete</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Message</AlertDialogTitle>
                <AlertDialogDescription>This will permanently delete the message and all replies. This cannot be undone.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <form action="/api/admin/messages/delete" method="POST">
                  <input type="hidden" name="id" value={message.id} />
                  <AlertDialogAction type="submit" className="bg-destructive text-destructive-foreground">Delete</AlertDialogAction>
                </form>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      {/* Customer Info */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Customer</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="font-medium">{message.name}</p>
            <p className="text-sm text-muted-foreground">{message.email}</p>
            {message.phone && <p className="text-sm text-muted-foreground">{message.phone}</p>}
            {message.orderNumber && (
              <Link href={`/admin/orders?search=${message.orderNumber}`} className="text-sm text-primary hover:underline inline-block mt-2">
                View Order {message.orderNumber}
              </Link>
            )}
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="text-sm font-medium">Message</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="whitespace-pre-wrap">{message.body}</div>
          </CardContent>
        </Card>
      </div>

      {/* Replies */}
      <Card>
        <CardHeader>
          <CardTitle>Conversation ({message.replies.length} replies)</CardTitle>
        </CardHeader>
        <CardContent>
          {message.replies.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No replies yet</p>
          ) : (
            <div className="space-y-4">
              {message.replies.map((reply) => (
                <div key={reply.id} className="p-4 bg-muted/30 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{reply.admin.name || 'Admin'}</span>
                      <span className="text-xs text-muted-foreground">{reply.admin.email}</span>
                    </div>
                    <span className="text-sm text-muted-foreground">{formatDateTime(reply.createdAt)}</span>
                  </div>
                  <div className="whitespace-pre-wrap">{reply.body}</div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Reply Form */}
      <Card>
        <CardHeader>
          <CardTitle>Send Reply</CardTitle>
        </CardHeader>
        <CardContent>
          <form action="/api/admin/messages/reply" method="POST" className="space-y-4">
            <input type="hidden" name="messageId" value={message.id} />
            <Textarea
              name="body"
              placeholder="Write your reply..."
              rows={5}
              required
            />
            <Input
              name="subject"
              placeholder="Email subject (optional - defaults to Re: original subject)"
            />
            <div className="flex gap-2">
              <Button type="submit" loading={false}>
                <Send className="w-4 h-4 mr-2" />
                Send Reply
              </Button>
              {message.status !== 'REPLIED' && (
                <input type="hidden" name="markReplied" value="true" />
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}