import { auth } from '@/lib/auth'
import { NextResponse } from 'next/server'
import { loginRateLimiter, contactRateLimiter, orderRateLimiter, paymentRateLimiter, apiRateLimiter, trxIdRateLimiter } from '@/lib/ratelimit'
import { csrfProtection } from '@/lib/csrf'

export default auth(async (req) => {
  const { nextUrl, method } = req
  const isLoggedIn = !!req.auth
  const isAdmin = req.auth?.user?.role === 'ADMIN'

  // Admin routes protection
  if (nextUrl.pathname.startsWith('/admin')) {
    if (!isLoggedIn) {
      const signInUrl = new URL('/login', nextUrl)
      signInUrl.searchParams.set('callbackUrl', nextUrl.pathname)
      return NextResponse.redirect(signInUrl)
    }
    if (!isAdmin) {
      return NextResponse.redirect(new URL('/', nextUrl))
    }
  }

  // API admin routes protection
  if (nextUrl.pathname.startsWith('/api/admin')) {
    if (!isLoggedIn || !isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
  }

  // Rate limiting for specific routes
  const pathname = nextUrl.pathname

  // Login rate limiting
  if (pathname === '/api/auth/callback/credentials' || pathname === '/login') {
    const rateLimitResult = await loginRateLimiter(req)
    if (rateLimitResult instanceof NextResponse) return rateLimitResult
  }

  // Contact form rate limiting
  if (pathname === '/api/contact') {
    const rateLimitResult = await contactRateLimiter(req)
    if (rateLimitResult instanceof NextResponse) return rateLimitResult
  }

  // Order creation rate limiting
  if (pathname === '/api/orders' && req.method === 'POST') {
    const rateLimitResult = await orderRateLimiter(req)
    if (rateLimitResult instanceof NextResponse) return rateLimitResult
  }

  // Payment submission rate limiting
  if (pathname === '/api/payments/submit') {
    const rateLimitResult = await paymentRateLimiter(req)
    if (rateLimitResult instanceof NextResponse) return rateLimitResult
  }

  // TrxID submission rate limiting
  if (pathname === '/api/payments/submit' && req.method === 'POST') {
    const rateLimitResult = await trxIdRateLimiter(req)
    if (rateLimitResult instanceof NextResponse) return rateLimitResult
  }

  // General API rate limiting
  if (pathname.startsWith('/api/') && !pathname.startsWith('/api/auth/')) {
    const rateLimitResult = await apiRateLimiter(req)
    if (rateLimitResult instanceof NextResponse) return rateLimitResult
  }

  // CSRF protection for mutating requests
  const csrfExemptPaths = [
    '/api/auth/',
    '/api/webhooks/',
    '/api/payments/webhook',
    '/api/contact', // Contact form has its own validation
  ]
  
  const csrfResult = await csrfProtection(req, [
    '/api/auth/',
    '/api/webhooks/',
    '/api/payments/webhook',
    '/api/contact',
  ])
  
  if (csrfResult) return csrfResult

  return NextResponse.next()
})

export const config = {
  matcher: [
    '/admin/:path*',
    '/api/admin/:path*',
    '/api/:path*',
    '/login',
    '/api/contact',
    '/api/orders',
    '/api/payments/:path*',
  ],
}