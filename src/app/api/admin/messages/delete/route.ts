import { auth } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const session = await auth()
  
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const formData = await request.formData()
  const id = formData.get('id') as string

  if (!id) {
    return NextResponse.json({ error: 'Message ID required' }, { status: 400 })
  }

  try {
    await prisma.message.delete({ where: { id } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Message deletion error:', error)
    return NextResponse.json({ error: 'Failed to delete message' }, { status: 500 })
  }
}