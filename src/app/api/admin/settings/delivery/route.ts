import { auth } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { NextResponse } from 'next/server'
import { z } from 'zod'

const deliverySchema = z.object({
  dhakaAmount: z.coerce.number().int().min(0),
  outsideDhakaAmount: z.coerce.number().int().min(0),
})

export async function POST(request: Request) {
  const session = await auth()
  
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const contentType = request.headers.get('content-type') || ''
    const body = contentType.includes('application/json')
      ? await request.json()
      : Object.fromEntries(await request.formData())
    const validated = deliverySchema.parse(body)

    // Get current settings to merge
    const current = await prisma.setting.findUnique({ where: { key: 'payment' } })
    const currentValue = (current?.value as any) || {}

    const merged = {
      ...currentValue,
      deliveryFee: validated,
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
      error.issues.forEach((e) => {
        const path = e.path.join('.')
        fieldErrors[path] = e.message
      })
      return NextResponse.json(
        { error: 'Validation failed', fieldErrors },
        { status: 400 }
      )
    }
    console.error('Delivery settings error:', error)
    return NextResponse.json({ error: 'Failed to save delivery settings' }, { status: 500 })
  }
}