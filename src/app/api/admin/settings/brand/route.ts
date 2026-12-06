import { auth } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { NextResponse } from 'next/server'
import { z } from 'zod'

const brandSchema = z.object({
  name: z.string().min(1).max(100),
  tagline: z.string().max(200).optional(),
  logoUrl: z.string().url().optional().or(z.literal('')),
})

export async function POST(request: Request) {
  const session = await auth()
  
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const validated = brandSchema.parse(body)

    await prisma.setting.upsert({
      where: { key: 'brand' },
      update: { value: validated },
      create: { key: 'brand', value: validated },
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
    console.error('Brand settings error:', error)
    return NextResponse.json({ error: 'Failed to save brand settings' }, { status: 500 })
  }
}