import Link from 'next/link'
import Image from 'next/image'
import { getBrandSettings, getContactSettings } from '@/lib/settings'
import { getWhatsAppChatUrl } from '@/lib/utils'
import { UsersRound, Camera, MessageCircle, CirclePlay, Mail, Phone, MessageSquare } from 'lucide-react'

export async function Footer() {
  const [brand, contact] = await Promise.all([
    getBrandSettings(),
    getContactSettings(),
  ])
  const whatsappUrl = getWhatsAppChatUrl(contact.whatsapp)

  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-muted/30 border-t">
      <div className="container mx-auto px-4 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4" aria-label="Eloraa Home">
              <Image
                src="/images/eloraa-logo.png"
                alt="Eloraa logo"
                width={415}
                height={150}
                className="h-10 w-auto"
              />
            </Link>
            <p className="text-sm text-muted-foreground mb-6 max-w-xs">
              {brand.tagline}
            </p>
            <div className="flex gap-4">
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors" aria-label="Facebook">
                <UsersRound className="w-5 h-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors" aria-label="Instagram">
                <Camera className="w-5 h-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors" aria-label="Twitter">
                <MessageCircle className="w-5 h-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors" aria-label="YouTube">
                <CirclePlay className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <nav aria-label="Quick links">
            <h3 className="font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li><Link href="/shop" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Shop</Link></li>
              <li><Link href="/about" className="text-sm text-muted-foreground hover:text-foreground transition-colors">About Eloraa</Link></li>
              <li><Link href="/how-it-works" className="text-sm text-muted-foreground hover:text-foreground transition-colors">How Pre-Order Works</Link></li>
              <li><Link href="/shipping" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Shipping & Delivery</Link></li>
              <li><Link href="/refund-policy" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Refund Policy</Link></li>
              <li><Link href="/privacy" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Privacy Policy</Link></li>
            </ul>
          </nav>

          {/* Customer Service */}
          <nav aria-label="Customer service">
            <h3 className="font-semibold mb-4">Customer Service</h3>
            <ul className="space-y-2">
              <li><Link href="/contact" className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-2"><MessageSquare className="w-4 h-4" /> Contact Us</Link></li>
              <li><Link href="/track" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Track Order</Link></li>
              <li><Link href="/how-it-works#faq" className="text-sm text-muted-foreground hover:text-foreground transition-colors">FAQ</Link></li>
            </ul>
          </nav>

          {/* Contact */}
          <div>
            <h3 className="font-semibold mb-4">Contact Us</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 flex-shrink-0" />
                <a href={`tel:${contact.phone}`} className="hover:text-foreground transition-colors">{contact.phone}</a>
              </li>
              {whatsappUrl && (
                <li className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 flex-shrink-0" />
                  <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors">WhatsApp</a>
                </li>
              )}
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 flex-shrink-0" />
                <a href="mailto:hello@eloraa.com" className="hover:text-foreground transition-colors">hello@eloraa.com</a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground text-center md:text-left">
            © {currentYear} {brand.name}. All rights reserved.
          </p>
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <span>Secure payments with bKash & Nagad</span>
            <span>🇧🇩 Made for Bangladesh</span>
          </div>
        </div>
      </div>
      {whatsappUrl && (
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with Eloraa on WhatsApp"
          title="Chat with us on WhatsApp"
          className="fixed bottom-5 right-5 z-50 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform hover:scale-105 hover:bg-[#1fb95a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2"
        >
          <MessageCircle className="h-7 w-7" aria-hidden="true" />
        </a>
      )}
    </footer>
  )
}