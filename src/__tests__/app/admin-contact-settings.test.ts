jest.mock('@/lib/auth', () => ({
  auth: jest.fn().mockResolvedValue({ user: { role: 'ADMIN' } }),
}))

jest.mock('@/lib/prisma', () => ({
  __esModule: true,
  default: {
    setting: {
      upsert: jest.fn().mockResolvedValue({}),
    },
  },
}))

jest.mock('next/cache', () => ({
  revalidatePath: jest.fn(),
}))

import { POST } from '@/app/api/admin/settings/contact/route'
import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

describe('admin contact settings', () => {
  it('saves a WhatsApp number submitted by the settings form', async () => {
    const request = new Request('http://localhost/api/admin/settings/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        phone: '+8801712345678',
        whatsapp: '+8801712345678',
      }),
    })

    const response = await POST(request)

    expect(response.status).toBe(303)
    expect(response.headers.get('location')).toBe(
      'http://localhost/admin/settings?tab=contact'
    )
    expect(prisma.setting.upsert).toHaveBeenCalledWith({
      where: { key: 'contact' },
      update: { value: { phone: '+8801712345678', whatsapp: '+8801712345678' } },
      create: {
        key: 'contact',
        value: { phone: '+8801712345678', whatsapp: '+8801712345678' },
      },
    })
    expect(revalidatePath).toHaveBeenCalledWith('/', 'layout')
  })
})
