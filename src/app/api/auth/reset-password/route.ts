import prisma from '@/lib/prisma'
import { NextResponse } from 'next/server'
import { z } from 'zod'
import crypto from 'crypto'
import { hashPassword } from '@/lib/auth'

const resetPasswordSchema = z.object({
  token: z.string().min(1),
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(8).max(128),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const validated = resetPasswordSchema.parse(body)

    const user = await prisma.user.findUnique({
      where: { email: validated.email },
    })

    if (!user || !user.resetToken || !user.resetTokenExpiry) {
      return NextResponse.json(
        { error: 'Invalid or expired reset token', fieldErrors: { token: 'Invalid or expired reset link' } },
        { status: 400 }
      )
    }

    // Check token expiry
    if (new Date() > user.resetTokenExpiry) {
      return NextResponse.json(
        { error: 'Reset token has expired', fieldErrors: { token: 'This reset link has expired' } },
        { status: 400 }
      )
    }

    // Verify token
    const tokenHash = crypto.createHash('sha256').update(validated.token).digest('hex')
    if (tokenHash !== user.resetToken) {
      return NextResponse.json(
        { error: 'Invalid reset token', fieldErrors: { token: 'Invalid reset link' } },
        { status: 400 }
      )
    }

    const passwordHash = await hashPassword(validated.password)

    const updated = await prisma.user.updateMany({
      where: {
        id: user.id,
        resetToken: user.resetToken,
        resetTokenExpiry: { gt: new Date() },
      },
      data: {
        passwordHash,
        resetToken: null,
        resetTokenExpiry: null,
      },
    })
    if (updated.count !== 1) {
      return NextResponse.json({ error: 'Reset token has already been used' }, { status: 400 })
    }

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
    console.error('Reset password error:', error)
    return NextResponse.json({ error: 'Failed to reset password' }, { status: 500 })
  }
}