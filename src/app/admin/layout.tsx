import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ReactNode } from 'react'
import {
  LayoutDashboard,
  Package,
  Tag,
  Calendar,
  ShoppingCart,
  MessageSquare,
  Settings,
  LogOut,
  Eye,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { getBrandSettings } from '@/lib/settings'

const navigation = [
  { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { name: 'Products', href: '/admin/products', icon: Package },
  { name: 'Categories', href: '/admin/categories', icon: Tag },
  { name: 'Batches', href: '/admin/batches', icon: Calendar },
  { name: 'Orders', href: '/admin/orders', icon: ShoppingCart },
  { name: 'Messages', href: '/admin/messages', icon: MessageSquare },
  { name: 'Settings', href: '/admin/settings', icon: Settings },
]

export default async function AdminLayout({
  children,
}: {
  children: ReactNode
}) {
  const session = await auth()
  const brand = await getBrandSettings()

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
              id="sidebar-toggle"
              className="md:hidden p-2 rounded-lg hover:bg-muted transition-colors"
              aria-label="Open sidebar"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            {/* Logo */}
            <Link href="/admin" className="flex items-center gap-2 flex-shrink-0" aria-label="Eloraa Admin Home">
              <span className="font-display text-xl font-semibold text-foreground">Eloraa</span>
              <span className="hidden sm:inline text-xs text-muted-foreground uppercase tracking-wider">Admin</span>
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
      <div id="sidebar-overlay" className="fixed inset-0 z-40 bg-black/50 hidden md:hidden" aria-hidden="true"></div>

      <div className="flex">
        {/* Sidebar */}
        <aside
          id="sidebar"
          className="fixed inset-y-0 left-0 z-50 w-64 bg-card border-r transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0"
          aria-label="Admin navigation"
        >
          <nav className="flex h-full flex-col p-4" role="navigation" aria-label="Main navigation">
            <ul className="flex-1 space-y-1" role="list">
              {navigation.map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
                  >
                    <item.icon className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
                    <span>{item.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="border-t pt-4">
              <form action="/api/auth/signout" method="POST">
                <Button variant="outline" className="w-full justify-start" type="submit">
                  <LogOut className="w-5 h-5 mr-3" />
                  Sign Out
                </Button>
              </form>
            </div>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0 lg:pl-0">
          <div className="container mx-auto px-4 py-6 lg:py-8">{children}</div>
        </main>
      </div>

      {/* Mobile Sidebar Script */}
      <script
        dangerouslySetInnerHTML={{
          __html: `
            (function() {
              const sidebar = document.getElementById('sidebar');
              const overlay = document.getElementById('sidebar-overlay');
              const toggle = document.getElementById('sidebar-toggle');
              
              function openSidebar() {
                sidebar.classList.remove('-translate-x-full');
                overlay.classList.remove('hidden');
                document.body.style.overflow = 'hidden';
              }
              
              function closeSidebar() {
                sidebar.classList.add('-translate-x-full');
                overlay.classList.add('hidden');
                document.body.style.overflow = '';
              }
              
              toggle?.addEventListener('click', openSidebar);
              overlay?.addEventListener('click', closeSidebar);
              
              // Close on link click
              sidebar?.querySelectorAll('a').forEach(link => {
                link.addEventListener('click', closeSidebar);
              });
              
              // Close on escape
              document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') closeSidebar();
              });
            })();
          `,
        }}
      />
    </div>
  )
}