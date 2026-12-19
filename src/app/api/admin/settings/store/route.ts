import { auth } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { NextResponse } from 'next/server'
import { z } from 'zod'
import { storeModeSchema } from '@/lib/settings'

const storeSettingsSchema = z.object({
  mode: storeModeSchema,
  messengerPageUsername: z.string().trim().min(1).max(100).regex(
    /^[A-Za-z0-9._]+$/,
    'Enter a valid Facebook Page username'
  ),
})

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const contentType = request.headers.get('content-type') ?? ''
    const isBrowserForm = contentType.includes('application/x-www-form-urlencoded')
    const body = isBrowserForm
      ? Object.fromEntries(await request.formData())
      : await request.json()
    const validated = storeSettingsSchema.parse(body)

    await prisma.setting.upsert({
      where: { key: 'store' },
      update: { value: validated },
      create: { key: 'store', value: validated },
    })
    revalidatePath('/', 'layout')

    if (isBrowserForm) {
      return NextResponse.redirect(new URL('/admin/settings?tab=store', request.url), 303)
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof z.ZodError) {
      const fieldErrors: Record<string, string> = {}
      error.issues.forEach((issue) => {
        fieldErrors[issue.path.join('.')] = issue.message
      })
      return NextResponse.json(
        { error: 'Validation failed', fieldErrors },
        { status: 400 }
      )
    }
    console.error('Store settings error:', error)
    return NextResponse.json({ error: 'Failed to save store settings' }, { status: 500 })
  }
}
