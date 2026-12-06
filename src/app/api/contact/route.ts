import prisma from '@/lib/prisma'
import { NextResponse } from 'next/server'
import { z } from 'zod'
import { sendEmail } from '@/lib/email'
import { sanitizeText } from '@/lib/sanitize'

const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().min(11).max(20),
  subject: z.string().trim().min(1).max(200),
  message: z.string().trim().min(10).max(5000),
  orderNumber: z.string().trim().max(20).optional(),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const validated = contactSchema.parse(body)
    const safeName = sanitizeText(validated.name)
    const safeEmail = sanitizeText(validated.email)
    const safePhone = sanitizeText(validated.phone)
    const safeSubject = sanitizeText(validated.subject)
    const safeMessage = sanitizeText(validated.message)
    const safeOrderNumber = validated.orderNumber ? sanitizeText(validated.orderNumber) : undefined

    // Create message in database
    const message = await prisma.message.create({
      data: {
        name: safeName,
        email: safeEmail,
        phone: safePhone,
        subject: safeSubject,
        body: safeMessage,
        orderNumber: safeOrderNumber,
        status: 'NEW',
      },
    })

    // Send email notification to admin (optional)
    const adminEmail = process.env.ADMIN_SEED_EMAIL || 'admin@eloraa.com'
    await sendEmail({
      to: adminEmail,
      subject: `New Contact: ${safeSubject} - ${safeName}`,
      html: `
        <h2>New Contact Message</h2>
        <p><strong>Name:</strong> ${safeName}</p>
        <p><strong>Email:</strong> ${safeEmail}</p>
        <p><strong>Phone:</strong> ${safePhone}</p>
        <p><strong>Subject:</strong> ${safeSubject}</p>
        ${safeOrderNumber ? `<p><strong>Order:</strong> ${safeOrderNumber}</p>` : ''}
        <p><strong>Message:</strong></p>
        <p>${safeMessage.replace(/\n/g, '<br>')}</p>
      `,
    })

    return NextResponse.json({ success: true, messageId: message.id }, { status: 201 })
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
    console.error('Contact form error:', error)
    return NextResponse.json({ error: 'Failed to send message' }, { status: 500 })
  }
}