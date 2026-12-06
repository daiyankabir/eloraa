import { auth } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { NextResponse } from 'next/server'
import { z } from 'zod'

const paymentOptionSchema = z.object({
  label: z.string(),
  enabled: z.boolean(),
  depositPercent: z.number().int().min(0).max(100),
})

const paymentSchema = z.object({
  bkashNumber: z.string().max(20).optional(),
  nagadNumber: z.string().max(20).optional(),
  options: z.object({
    FULL_PAYMENT: paymentOptionSchema,
    HALF_PAYMENT: paymentOptionSchema,
    TWENTY_PERCENT: paymentOptionSchema,
    CASH_ON_DELIVERY: paymentOptionSchema,
  }),
  onlinePaymentEnabled: z.boolean(),
})

export async function POST(request: Request) {
  const session = await auth()
  
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const validated = paymentSchema.parse(body)

    // Get current settings to merge
    const current = await prisma.setting.findUnique({ where: { key: 'payment' } })
    const currentValue = (current?.value as any) || {}

    const merged = {
      ...currentValue,
      bkashNumber: validated.bkashNumber,
      nagadNumber: validated.nagadNumber,
      options: validated.options,
      onlinePaymentEnabled: validated.onlinePaymentEnabled,
    }

    await prisma.setting.upsert({
      where: { key: 'payment' },
      update: { value: merged },
      create: { key: 'payment', value: merged },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof z.ZodError) {
      const fieldErrors: Record<string, string> = {}
      error.errors.forEach((e) => {
        const path = e.path.join('.')
        fieldErrors[path] = e.message
      })
      return NextResponse.json(
        { error: 'Validation failed', fieldErrors },
        { status: 400 }
      )
    }
    console.error('Payment settings error:', error)
    return NextResponse.json({ error: 'Failed to save payment settings' }, { status: 500 })
  }
}