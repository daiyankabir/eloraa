import { getPaymentSettings } from '@/lib/settings'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const settings = await getPaymentSettings()
    return NextResponse.json(settings)
  } catch (error) {
    console.error('Payment settings error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch payment settings' },
      { status: 500 }
    )
  }
}