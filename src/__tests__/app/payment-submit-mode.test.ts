jest.mock('@/lib/settings', () => ({
  getStoreMode: jest.fn(),
}))

jest.mock('@/lib/prisma', () => ({
  __esModule: true,
  default: {},
}))

import { POST } from '@/app/api/payments/submit/route'
import { getStoreMode } from '@/lib/settings'

describe('payment submission store mode', () => {
  it('blocks customer payment submissions in Messenger mode', async () => {
    jest.mocked(getStoreMode).mockResolvedValue('MESSENGER')

    const response = await POST(new Request('http://localhost/api/payments/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{}',
    }))

    expect(response.status).toBe(403)
  })
})
