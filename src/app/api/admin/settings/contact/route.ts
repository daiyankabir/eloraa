import { auth } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { NextResponse } from 'next/server'
import { z } from 'zod'

const contactSchema = z.object({
  phone: z.string().max(50).optional(),
  whatsapp: z.string().max(50).optional(),
})

export async function POST(request: Request) {
  const session = await auth()
  
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const contentType = request.headers.get('content-type') ?? ''
    const isBrowserForm = contentType.includes('application/x-www-form-urlencoded')
    let body: unknown

    if (isBrowserForm) {
      const formData = await request.formData()
      body = {
        phone: formData.get('phone')?.toString(),
        whatsapp: formData.get('whatsapp')?.toString(),
      }
    } else {
      body = await request.json()
    }

    const validated = contactSchema.parse(body)

    await prisma.setting.upsert({
      where: { key: 'contact' },
      update: { value: validated },
      create: { key: 'contact', value: validated },
    })
    revalidatePath('/', 'layout')

    if (isBrowserForm) {
      return NextResponse.redirect(new URL('/admin/settings?tab=contact', request.url), 303)
    }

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
    console.error('Contact settings error:', error)
    return NextResponse.json({ error: 'Failed to save contact settings' }, { status: 500 })
  }
}