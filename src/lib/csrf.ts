import { NextRequest, NextResponse } from 'next/server'
import { SignJWT, jwtVerify } from 'jose'

const CSRF_SECRET = new TextEncoder().encode(
  process.env.CSRF_SECRET || 'your-csrf-secret-change-in-production-at-least-32-chars'
)

const CSRF_COOKIE_NAME = 'csrf_token'
const CSRF_HEADER_NAME = 'x-csrf-token'

export async function generateCsrfToken(): Promise<string> {
  return new SignJWT({})
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('1h')
    .sign(CSRF_SECRET)
}

export async function verifyCsrfToken(token: string): Promise<boolean> {
  try {
    await jwtVerify(token, CSRF_SECRET)
    return true
  } catch {
    return false
  }
}

export function getCsrfTokenFromRequest(request: NextRequest): string | null {
  // Check header first
  const headerToken = request.headers.get('x-csrf-token') || request.headers.get('x-xsrf-token')
  if (headerToken) return headerToken

  // Check cookie
  const cookieToken = request.cookies.get(CSRF_COOKIE_NAME)?.value
  if (cookieToken) return cookieToken

  // Check form data (for POST requests)
  // Note: This would require parsing the body, which we can't do in middleware
  return null
}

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

  const token = getCsrfTokenFromRequest(request)
  
  if (!token) {
    return NextResponse.json(
      { error: 'CSRF token missing' },
      { status: 403 }
    )
  }

  const isValid = await verifyCsrfToken(token)
  
  if (!isValid) {
    return NextResponse.json(
      { error: 'Invalid CSRF token' },
      { status: 403 }
    )
  }

  return null
}

export function setCsrfCookie(response: NextResponse, token: string): void {
  response.cookies.set(CSRF_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60, // 1 hour
    path: '/',
  })
}

export function clearCsrfCookie(response: NextResponse): void {
  response.cookies.delete(CSRF_COOKIE_NAME)
}