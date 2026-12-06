import prisma from '@/lib/prisma'
import { NextResponse } from 'next/server'
import { z } from 'zod'
import { sendEmail } from '@/lib/email'

const contactSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(11),
  subject: z.string().min(1),
  message: z.string().min(10),
  orderNumber: z.string().optional(),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const validated = contactSchema.parse(body)

    // Create message in database
    const message = await prisma.message.create({
      data: {
        name: validated.name,
        email: validated.email,
        phone: validated.phone,
        subject: validated.subject,
        body: validated.message,
        orderNumber: validated.orderNumber,
        status: 'NEW',
      },
    })

    // Send email notification to admin (optional)
    const adminEmail = process.env.ADMIN_SEED_EMAIL || 'admin@eloraa.com'
    await sendEmail({
      to: adminEmail,
      subject: `New Contact: ${validated.subject} - ${validated.name}`,
      html: `
        <h2>New Contact Message</h2>
        <p><strong>Name:</strong> ${validated.name}</p>
        <p><strong>Email:</strong> ${validated.email}</p>
        <p><strong>Phone:</strong> ${validated.phone}</p>
        <p><strong>Subject:</strong> ${validated.subject}</p>
        ${validated.orderNumber ? `<p><strong>Order:</strong> ${validated.orderNumber}</p>` : ''}
        <p><strong>Message:</strong></p>
        <p>${validated.message.replace(/\n/g, '<br>')}</p>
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