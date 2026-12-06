import { NextRequest, NextResponse } from 'next/server'
const CSRF_COOKIE_NAME = 'csrf_token'

export async function csrfProtection(
  request: NextRequest,
  exemptPaths: string[] = []
): Promise<NextResponse | null> {
  const pathname = request.nextUrl.pathname

  // Skip CSRF for exempt paths
  if (exemptPaths.some(path => pathname.startsWith(path))) {
    return null
  }

  // Only protect mutating methods
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method)) {
    return null
  }

  // Skip for API routes that use other auth (like webhooks)
  if (pathname.startsWith('/api/webhooks/') || pathname.startsWith('/api/payments/webhook')) {
    return null
  }
  const origin = request.headers.get('origin')
  const referer = request.headers.get('referer')
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host')
  const source = origin || referer

  if (source && host) {
    try {
      const sourceUrl = new URL(source)
      if (sourceUrl.host !== host.replace(/^https?:\/\//, '').split('/')[0]) {
        return NextResponse.json({ error: 'Invalid request origin' }, { status: 403 })
      }
    } catch {
      return NextResponse.json({ error: 'Invalid request origin' }, { status: 403 })
    }
  }
  return null
}

export function setCsrfCookie(response: NextResponse, token: string): void {
  response.cookies.set(CSRF_COOKIE_NAME, token, {
    httpOnly: false,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60, // 1 hour
    path: '/',
  })
}

export function clearCsrfCookie(response: NextResponse): void {
  response.cookies.delete(CSRF_COOKIE_NAME)
}