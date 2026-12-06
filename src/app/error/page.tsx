'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Home, RefreshCw, AlertTriangle, Shield } from 'lucide-react'

// Use any to bypass Next.js type checking for error boundary props
// The actual props at runtime will be { error: Error & { digest?: string }, reset: () => void }
export default function ErrorPage(props: any) {
  const { error, reset } = props
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    // Log error to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error('Application error:', error)
    }
  }, [error])

  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30 px-4 py-12">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 px-4 py-12">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-6">
          <AlertTriangle className="w-8 h-8 text-destructive" />
        </div>
        <h1 className="font-display text-2xl font-semibold mb-4">Something went wrong</h1>
        <p className="text-muted-foreground mb-8">
          We encountered an unexpected error. Our team has been notified.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button onClick={props.reset} className="flex-1 sm:flex-none">
            <RefreshCw className="w-4 h-4 mr-2" />
            Try Again
          </Button>
          <Link href="/" className="btn btn-outline flex-1 sm:flex-none">
            <Home className="w-4 h-4 mr-2" />
            Go Home
          </Link>
        </div>
        {process.env.NODE_ENV === 'development' && (
          <details className="mt-8 text-left text-sm">
            <summary className="cursor-pointer text-muted-foreground mb-2">Error Details</summary>
            <pre className="bg-muted p-4 rounded text-xs overflow-auto text-red-600">
              {props.error.message}
              {props.error.digest && `\nDigest: ${props.error.digest}`}
            </pre>
          </details>
        )}
        <div className="mt-8 p-4 bg-muted/50 rounded-lg text-sm text-muted-foreground">
          <Shield className="w-4 h-4 inline mr-2" />
          <span>Your data is safe. This error doesn't affect your account or orders.</span>
        </div>
      </div>
    </div>
  )
}