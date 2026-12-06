import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Home, Search, Package, ArrowLeft } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 px-4 py-12">
      <div className="text-center max-w-md">
        <div className="mb-8">
          <span className="text-9xl font-bold text-muted-foreground/20">404</span>
        </div>
        <h1 className="font-display text-3xl font-semibold mb-4">Page Not Found</h1>
        <p className="text-muted-foreground mb-8">
          Sorry, we couldn't find the page you're looking for. It might have been moved or doesn't exist.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/" className="btn btn-primary">
            <Home className="w-4 h-4 mr-2" />
            Go Home
          </Link>
          <Link href="/shop" className="btn btn-outline">
            <Package className="w-4 h-4 mr-2" />
            Browse Products
          </Link>
        </div>
        <div className="mt-8 flex items-center justify-center gap-4">
          <Search className="w-5 h-5 text-muted-foreground" />
          <Link href="/shop" className="text-primary hover:underline">
            Search products instead
          </Link>
        </div>
      </div>
    </div>
  )
}