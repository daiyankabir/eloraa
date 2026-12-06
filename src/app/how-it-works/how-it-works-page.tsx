import { getBrandSettings } from '@/lib/settings'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Truck, Clock, Package, CreditCard, CheckCircle, Globe, Sparkles, ArrowRight } from 'lucide-react'

const steps = [
  {
    number: '01',
    title: 'Browse & Select',
    description: 'Explore our catalog of authentic German skin care products. Add your favorites to the cart.',
    icon: Sparkles,
  },
  {
    number: '02',
    title: 'Choose Payment Option',
    description: 'Select from flexible payment options: Full payment, 50% now, 20% now, or Cash on Delivery.',
    icon: CreditCard,
  },
  {
    number: '03',
    title: 'Place Your Order',
    description: 'Complete checkout with your shipping details. You\'ll receive an order confirmation via SMS/email.',
    icon: Package,
  },
  {
    number: '04',
    title: 'Batch Closes',
    description: 'Pre-order batches run for 2 weeks. Once closed, we consolidate all orders and place bulk orders in Germany.',
    icon: Clock,
  },
  {
    number: '05',
    title: 'Purchased in Germany',
    description: 'Our team purchases products from authorized German distributors. All products are verified authentic.',
    icon: Globe,
  },
  {
    number: '06',
    title: 'Shipped by Air',
    description: 'Products are shipped via air freight to Bangladesh. Customs clearance handled by us.',
    icon: Truck,
  },
  {
    number: '07',
    title: 'Delivered to You',
    description: 'Final delivery via local courier. Pay remaining balance if applicable. Track every step!',
    icon: CheckCircle,
  },
]

export async function HowItWorksPage() {
  return (
    <main className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-sage-50 to-background py-20 lg:py-32">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="font-display text-4xl lg:text-5xl xl:text-6xl font-semibold tracking-tight text-foreground mb-6">
              How Pre-Order Works
            </h1>
            <p className="text-lg lg:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
              Simple 7-step process from Germany to your doorstep in Bangladesh.
            </p>
            <Link href="/shop" className="btn btn-primary btn-lg">
              Start Shopping
            </Link>
          </div>
        </div>
      </section>

      {/* Steps */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            {steps.map((step, index) => (
              <div
                key={step.number}
                className={`flex flex-col lg:flex-row gap-8 mb-16 ${index % 2 === 1 ? 'lg:flex-row-reverse' : ''} items-center`}
              >
                <div className="flex-shrink-0 w-20 h-20 rounded-2xl bg-sage-100 flex items-center justify-center lg:w-24 lg:h-24">
                  <step.icon className="w-10 h-10 text-sage-600 lg:w-12 lg:h-12" />
                </div>
                <div className="flex-1 text-center lg:text-left">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-display text-3xl font-semibold text-sage-600">{step.number}</span>
                    <h3 className="font-display text-2xl font-semibold">{step.title}</h3>
                  </div>
                  <p className="text-lg text-muted-foreground">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Key Benefits */}
      <section className="py-16 lg:py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center mb-16">
            <h2 className="font-display text-2xl lg:text-3xl font-semibold mb-4">Why Pre-Order?</h2>
            <p className="text-muted-foreground text-lg">Benefits of our batch ordering system</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <Card className="p-6 text-center">
              <CardContent>
                <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                  <ArrowRight className="w-7 h-7 text-green-600" />
                </div>
                <h3 className="font-semibold mb-2">Lower Prices</h3>
                <p className="text-muted-foreground text-sm">
                  Bulk ordering from Germany reduces shipping costs per unit. Savings passed to you.
                </p>
              </CardContent>
            </Card>

            <Card className="p-6 text-center">
              <CardContent>
                <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-4">
                  <ArrowRight className="w-7 h-7 text-blue-600" />
                </div>
                <h3 className="font-semibold mb-2">Authentic Products</h3>
                <p className="text-muted-foreground text-sm">
                  Direct from authorized German distributors. No middlemen, no counterfeits.
                </p>
              </CardContent>
            </Card>

            <Card className="p-6 text-center">
              <CardContent>
                <div className="w-14 h-14 rounded-full bg-purple-100 flex items-center justify-center mx-auto mb-4">
                  <ArrowRight className="w-7 h-7 text-purple-600" />
                </div>
                <h3 className="font-semibold mb-2">Fresh Stock</h3>
                <p className="text-muted-foreground text-sm">
                  Products ordered fresh per batch. No old inventory sitting in warehouses.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center mb-16">
            <h2 className="font-display text-2xl lg:text-3xl font-semibold mb-4">Frequently Asked Questions</h2>
          </div>

          <div className="max-w-3xl mx-auto space-y-4">
            {[
              {
                q: 'How long does delivery take?',
                a: 'Typically 4-6 weeks from batch close date. We provide estimated delivery dates for each batch.',
              },
              {
                q: 'Can I cancel my order?',
                a: 'Yes, you can cancel before the batch closes. After batch closes, cancellation may not be possible as orders are already placed in Germany.',
              },
              {
                q: 'What if a product is out of stock in Germany?',
                a: 'We\'ll notify you immediately and offer a full refund or alternative product.',
              },
              {
                q: 'How do I track my order?',
                a: 'Use the Track Order page with your order number and phone. You\'ll see real-time status updates.',
              },
              {
                q: 'What payment methods are accepted?',
                a: 'bKash, Nagad, and Cash on Delivery (where available). Online payments coming soon.',
              },
              {
                q: 'Is there a minimum order?',
                a: 'No minimum order. Maximum quantity limits may apply per product per batch.',
              },
            ].map((faq, index) => (
              <div key={index} className="bg-card rounded-xl border p-6">
                <h3 className="font-semibold mb-2">{faq.q}</h3>
                <p className="text-muted-foreground">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 lg:py-24 bg-sage-900 text-white">
        <div className="container mx-auto px-4 text-center max-w-2xl">
          <h2 className="font-display text-2xl lg:text-3xl font-semibold mb-4">Ready to Try German Skin Care?</h2>
          <p className="text-sage-200 mb-6">Browse our current batch and place your pre-order today.</p>
          <Link href="/shop" className="btn btn-primary btn-lg bg-white text-sage-900 hover:bg-sage-100">
            Shop Current Batch
          </Link>
        </div>
      </section>
    </main>
  )
}