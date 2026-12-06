import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ReactNode } from 'react'
import { LogOut, Eye, Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { AdminSidebarController } from './sidebar-controller'
import { AdminNavigation } from './admin-navigation'

export default async function AdminLayout({
  children,
}: {
  children: ReactNode
}) {
  const session = await auth()

  if (!session?.user || session.user.role !== 'ADMIN') {
    redirect('/login?callbackUrl=/admin')
  }

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between gap-4">
            {/* Sidebar Toggle (Mobile) */}
            <button
              type="button"
              id="sidebar-toggle"
              className="btn btn-ghost btn-icon md:hidden"
              aria-label="Open sidebar"
              aria-controls="sidebar"
              aria-expanded="false"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            {/* Logo */}
            <Link href="/admin" className="flex items-center gap-2 flex-shrink-0" aria-label="Eloraa Admin Home">
              <span className="font-display text-xl font-semibold text-foreground">Eloraa</span>
              <span className="hidden sm:inline text-sm text-muted-foreground">Store admin</span>
            </Link>

            {/* Desktop Actions */}
            <div className="hidden md:flex items-center gap-3">
              <Link href="/" target="_blank" className="btn btn-outline btn-sm" rel="noopener noreferrer">
                <Eye className="w-4 h-4 mr-2" />
                Preview Website
              </Link>
              <form action="/api/auth/signout" method="POST">
                <Button variant="ghost" size="sm" type="submit">
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </Button>
              </form>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Sidebar Overlay */}
      <button
        id="sidebar-overlay"
        type="button"
        className="fixed inset-0 z-40 hidden border-0 bg-black/50 p-0 md:hidden"
        aria-label="Close sidebar"
      />

      <div className="flex">
        {/* Sidebar */}
        <aside
          id="sidebar"
          className="fixed inset-y-0 left-0 z-50 w-64 -translate-x-full transform border-r bg-background transition-transform duration-300 ease-in-out md:sticky md:top-16 md:h-[calc(100vh-4rem)] md:translate-x-0 md:bg-card"
          aria-label="Admin navigation"
        >
          <div className="flex h-full flex-col p-4">
            <AdminNavigation />
            <div className="mt-auto border-t pt-4">
              <form action="/api/auth/signout" method="POST">
                <Button variant="outline" className="w-full justify-start" type="submit">
                  <LogOut className="mr-3 h-4 w-4" />
                  Sign Out
                </Button>
              </form>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0 lg:pl-0">
          <div className="container mx-auto px-4 py-6 lg:py-8">{children}</div>
        </main>
      </div>

      <AdminSidebarController />
    </div>
  )
}