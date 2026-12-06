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
    const orderCount = await prisma.order.count({ where: { batchId: id } })
    if (orderCount > 0) {
      return NextResponse.json(
        { error: `Cannot delete batch with ${orderCount} orders` },
        { status: 400 }
      )
    }

    await prisma.preorderBatch.delete({ where: { id } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Batch deletion error:', error)
    return NextResponse.json({ error: 'Failed to delete batch' }, { status: 500 })
  }
}