import { getBrandSettings } from '@/lib/settings'
import { formatBDT } from '@/lib/utils'
import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Truck, Shield, Star, Globe, CheckCircle, Sparkles } from 'lucide-react'

export async function AboutPage() {
  const brand = await getBrandSettings()

  return (
    <main className="min-h-screen">
      {/* Hero */}
      <section
        data-testid="about-hero"
        className="relative isolate flex min-h-[calc(100svh-4rem)] items-center overflow-hidden bg-sage-950 md:min-h-[calc(100svh-6rem)]"
      >
        <Image
          src="/images/eloraa-hero.jpg"
          alt="Eloraa skincare and beauty products arranged around the brand"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/35 to-black/15" />
        <div className="container relative z-10 mx-auto px-4 py-12 sm:py-16">
          <div className="max-w-xl rounded-2xl border border-white/25 bg-black/30 p-6 text-center text-white shadow-2xl backdrop-blur-sm sm:p-10 lg:text-left">
            <h1 className="mb-6 font-display text-4xl font-semibold tracking-tight sm:text-5xl xl:text-6xl">
              About {brand.name}
            </h1>
            <p className="mx-auto mb-8 max-w-2xl text-lg text-white/85 sm:text-xl lg:mx-0">
              {brand.tagline}
            </p>
            <Link
              href="/shop"
              className="inline-flex min-h-12 items-center justify-center rounded-md bg-white px-6 py-3 font-medium text-sage-950 shadow-sm transition-colors hover:bg-sage-100"
            >
              Shop Now
            </Link>
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center mb-16">
            <h2 className="font-display text-2xl lg:text-3xl font-semibold mb-4">Our Mission</h2>
            <p className="text-lg text-muted-foreground">
              Making authentic German skin care accessible to everyone in Bangladesh.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <Card className="text-center p-6">
              <CardContent>
                <div className="w-14 h-14 rounded-full bg-sage-100 flex items-center justify-center mx-auto mb-4">
                  <Shield className="w-7 h-7 text-sage-600" />
                </div>
                <h3 className="font-semibold mb-2">Authentic Products</h3>
                <p className="text-muted-foreground text-sm">
                  Sourced directly from authorized German distributors. Every product is genuine.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center p-6">
              <CardContent>
                <div className="w-14 h-14 rounded-full bg-sage-100 flex items-center justify-center mx-auto mb-4">
                  <Star className="w-7 h-7 text-sage-600" />
                </div>
                <h3 className="font-semibold mb-2">Quality Guaranteed</h3>
                <p className="text-muted-foreground text-sm">
                  We verify every product's authenticity and check expiration dates before shipping.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center p-6">
              <CardContent>
                <div className="w-14 h-14 rounded-full bg-sage-100 flex items-center justify-center mx-auto mb-4">
                  <Globe className="w-7 h-7 text-sage-600" />
                </div>
                <h3 className="font-semibold mb-2">Global Reach</h3>
                <p className="text-muted-foreground text-sm">
                  Bringing world-class German skin care to your doorstep in Bangladesh.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How We're Different */}
      <section className="py-16 lg:py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center mb-16">
            <h2 className="font-display text-2xl lg:text-3xl font-semibold mb-4">Why Choose Eloraa?</h2>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-sage-100 flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-sage-600" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Pre-Order Model</h3>
                <p className="text-muted-foreground text-sm">
                  Order now, we consolidate shipments from Germany to reduce costs and pass savings to you.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-sage-100 flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-sage-600" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Flexible Payment</h3>
                <p className="text-muted-foreground text-sm">
                  Pay 100% now, 50% now, 20% now, or cash on delivery. Choose what works for you.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-sage-100 flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-sage-600" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Local Support</h3>
                <p className="text-muted-foreground text-sm">
                  Customer service in Bangladesh, payments in BDT via bKash/Nagad.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-sage-100 flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-sage-600" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Transparent Tracking</h3>
                <p className="text-muted-foreground text-sm">
                  Real-time order tracking from Germany to your doorstep with status updates.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Brands */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center mb-16">
            <h2 className="font-display text-2xl lg:text-3xl font-semibold mb-4">Featured Brands</h2>
            <p className="text-muted-foreground">
              We carefully select German brands known for quality and dermatological testing.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <Card className="p-6 text-center">
              <CardContent>
                <div className="w-24 h-24 rounded-xl bg-sage-100 flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="w-10 h-10 text-sage-600" />
                </div>
                <h3 className="font-semibold text-xl mb-2">Balea</h3>
                <p className="text-muted-foreground text-sm mb-4">
                  Germany's #1 drugstore skin care brand. Dermatologically tested, affordable quality.
                </p>
                <ul className="text-sm text-muted-foreground space-y-1 text-left max-w-xs mx-auto">
                  <li>• Fragrance-free options for sensitive skin</li>
                  <li>• Vitamin C, hyaluronic acid, retinol lines</li>
                  <li>• Sun protection SPF 30-50+</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="p-6 text-center">
              <CardContent>
                <div className="w-24 h-24 rounded-xl bg-sage-100 flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="w-10 h-10 text-sage-600" />
                </div>
                <h3 className="font-semibold text-xl mb-2">More Brands Coming</h3>
                <p className="text-muted-foreground text-sm mb-4">
                  We're continuously adding new German skin care brands to our catalog.
                </p>
                <p className="text-sm text-primary">Stay tuned for updates!</p>
              </CardContent>
            </Card>

            <Card className="p-6 text-center">
              <CardContent>
                <div className="w-24 h-24 rounded-xl bg-sage-100 flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="w-10 h-10 text-sage-600" />
                </div>
                <h3 className="font-semibold text-xl mb-2">Your Requests</h3>
                <p className="text-muted-foreground text-sm mb-4">
                  Want a specific German brand? Let us know and we'll try to source it.
                </p>
                <Link href="/contact" className="btn btn-outline btn-sm mt-2">
                  Request a Brand
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 lg:py-24 bg-sage-900 text-white">
        <div className="container mx-auto px-4 text-center max-w-2xl">
          <h2 className="font-display text-2xl lg:text-3xl font-semibold mb-4">Ready to Experience German Skin Care?</h2>
          <p className="text-sage-200 mb-6">Join thousands of satisfied customers in Bangladesh.</p>
          <Link href="/shop" className="btn btn-primary btn-lg bg-white text-sage-900 hover:bg-sage-100">
            Start Shopping
          </Link>
        </div>
      </section>
    </main>
  )
}