import prisma from '@/lib/prisma'
import { NextResponse } from 'next/server'
import { getActiveBatch } from '@/lib/utils'

export async function GET() {
  try {
    const batch = await getActiveBatch()
    
    if (!batch) {
      return NextResponse.json({ isActive: false })
    }

    const now = new Date()
    const isOpen = batch.openDate <= now && batch.closeDate >= now

    return NextResponse.json({
      isActive: batch.isActive && isOpen,
      name: batch.name,
      closeDate: batch.closeDate,
      estimatedDeliveryText: batch.estimatedDeliveryText,
    })
  } catch (error) {
    console.error('Batch status error:', error)
    return NextResponse.json({ isActive: false }, { status: 500 })
  }
}