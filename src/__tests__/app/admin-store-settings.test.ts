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

import { POST } from '@/app/api/admin/settings/store/route'
import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

describe('admin store settings', () => {
  it.each(['MESSENGER', 'ECOMMERCE'])(
    'saves %s mode and the Messenger Page username',
    async (mode) => {
      const request = new Request('http://localhost/api/admin/settings/store', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          mode,
          messengerPageUsername: 'eloraashop',
        }),
      })

      const response = await POST(request)

      expect(response.status).toBe(303)
      expect(response.headers.get('location')).toBe(
        'http://localhost/admin/settings?tab=store'
      )
      expect(prisma.setting.upsert).toHaveBeenCalledWith({
        where: { key: 'store' },
        update: { value: { mode, messengerPageUsername: 'eloraashop' } },
        create: {
          key: 'store',
          value: { mode, messengerPageUsername: 'eloraashop' },
        },
      })
      expect(revalidatePath).toHaveBeenCalledWith('/', 'layout')
    }
  )
})
