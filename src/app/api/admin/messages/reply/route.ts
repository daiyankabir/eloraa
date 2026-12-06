import { auth } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { NextResponse } from 'next/server'
import { sendMessageReplyEmail } from '@/lib/email'

export async function POST(request: Request) {
  const session = await auth()
  
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const formData = await request.formData()
  const messageId = formData.get('messageId') as string
  const body = formData.get('body') as string
  const subject = formData.get('subject') as string
  const markReplied = formData.get('markReplied') === 'true'

  if (!messageId || !body) {
    return NextResponse.json({ error: 'Message ID and body required' }, { status: 400 })
  }

  try {
    const message = await prisma.message.findUnique({
      where: { id: messageId },
    })

    if (!message) {
      return NextResponse.json({ error: 'Message not found' }, { status: 404 })
    }

    // Create reply
    await prisma.messageReply.create({
      data: {
        messageId,
        adminId: session.user.id,
        body,
      },
    })

    // Update message status
    if (markReplied || message.status !== 'REPLIED') {
      await prisma.message.update({
        where: { id: messageId },
        data: { status: 'REPLIED' },
      })
    }

    // Send email notification
    const emailSubject = subject || `Re: ${message.subject}`
    await sendMessageReplyEmail(message.email, message.name, message.subject, body)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Reply error:', error)
    return NextResponse.json({ error: 'Failed to send reply' }, { status: 500 })
  }
}