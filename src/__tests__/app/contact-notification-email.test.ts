jest.mock('@/lib/prisma', () => ({
  __esModule: true,
  default: {
    message: {
      create: jest.fn().mockResolvedValue({ id: 'message-1' }),
    },
  },
}))

jest.mock('@/lib/email', () => ({
  sendEmail: jest.fn().mockResolvedValue(true),
}))

jest.mock('@/lib/sanitize', () => ({
  sanitizeText: (value: string) => value,
}))

import { POST } from '@/app/api/contact/route'
import prisma from '@/lib/prisma'
import { sendEmail } from '@/lib/email'
import { CONTACT_EMAIL } from '@/lib/seo'

describe('contact notification email', () => {
  it('sends contact form notifications to the official contact email', async () => {
    const request = new Request('http://localhost/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Customer Name',
        email: 'customer@example.com',
        phone: '01712345678',
        subject: 'Product question',
        message: 'Please tell me more about this product.',
      }),
    })

    const response = await POST(request)

    expect(response.status).toBe(201)
    expect(prisma.message.create).toHaveBeenCalled()
    expect(sendEmail).toHaveBeenCalledWith(
      expect.objectContaining({ to: CONTACT_EMAIL })
    )
  })
})
