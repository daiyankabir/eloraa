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
    return NextResponse.json({ error: 'Batch ID required' }, { status: 400 })
  }

  try {
    await prisma.preorderBatch.update({
      where: { id },
      data: { isActive: false },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Batch deactivation error:', error)
    return NextResponse.json({ error: 'Failed to deactivate batch' }, { status: 500 })
  }
}