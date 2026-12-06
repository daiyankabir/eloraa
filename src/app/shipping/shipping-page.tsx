import Link from 'next/link'
import { getBrandSettings, getPaymentSettings } from '@/lib/settings'
import { formatBDT } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Truck, Clock, Shield, Globe, MapPin, AlertCircle, CheckCircle } from 'lucide-react'

export async function ShippingPage() {
  const brand = await getBrandSettings()
  const payment = await getPaymentSettings()

  return (
    <main className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-sage-50 to-background py-20 lg:py-32">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="font-display text-4xl lg:text-5xl xl:text-6xl font-semibold tracking-tight text-foreground mb-6">
              Shipping & Delivery
            </h1>
            <p className="text-lg lg:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
              From our German partners to your doorstep in Bangladesh.
            </p>
          </div>
        </div>
      </section>

      {/* Delivery Process */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center mb-16">
            <h2 className="font-display text-2xl lg:text-3xl font-semibold mb-4">Delivery Timeline</h2>
            <p className="text-muted-foreground text-lg">
              Typical timeline from batch close to your doorstep
            </p>
          </div>

          <div className="max-w-5xl mx-auto space-y-8">
            {[
              {
                step: '1',
                title: 'Batch Closes',
                description: 'Pre-order batch ends. We finalize all orders and prepare bulk purchase list.',
                duration: 'Day 0',
              },
              {
                step: '2',
                title: 'Purchased in Germany',
                description: 'Our team buys products from authorized German distributors. Quality verified.',
                duration: 'Week 1-2',
              },
              {
                step: '3',
                title: 'Air Freight to Bangladesh',
                description: 'Products shipped via air cargo. Temperature-controlled for sensitive items.',
                duration: 'Week 2-3',
              },
              {
                step: '4',
                title: 'Customs Clearance',
                description: 'We handle all customs paperwork and duties. No extra fees for you.',
                duration: 'Week 3-4',
              },
              {
                step: '5',
                title: 'Local Delivery',
                description: 'Final mile delivery via trusted local courier (Sundarban, Paperfly, etc.).',
                duration: 'Week 4-6',
              },
            ].map((item, index) => (
              <div key={index} className="flex gap-6">
                <div className="flex-shrink-0 w-14 h-14 rounded-2xl bg-sage-100 flex items-center justify-center">
                  <span className="font-display text-2xl font-semibold text-sage-600">{item.step}</span>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-lg">{item.title}</h3>
                    <span className="text-sm bg-sage-100 text-sage-700 px-2 py-0.5 rounded">{item.duration}</span>
                  </div>
                  <p className="text-muted-foreground">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Delivery Fees */}
      <section className="py-16 lg:py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center mb-16">
            <h2 className="font-display text-2xl lg:text-3xl font-semibold mb-4">Delivery Fees</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <Card className="p-6 text-center border-2 border-sage-200">
              <CardHeader>
                <CardTitle className="flex items-center justify-center gap-2">
                  <Truck className="w-5 h-5 text-sage-600" />
                  Standard Delivery
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-sage-600 mb-2">
                  {payment.deliveryFee.type === 'flat'
                    ? formatBDT(payment.deliveryFee.amount)
                    : `${payment.deliveryFee.amount}%`}
                </p>
                <p className="text-muted-foreground text-sm mb-4">
                  {payment.deliveryFee.type === 'flat'
                    ? `Flat fee on all orders`
                    : `Percentage of order subtotal`}
                </p>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <p>• Delivered to your doorstep</p>
                  <p>• SMS notification before delivery</p>
                  <p>• 2 delivery attempts included</p>
                </div>
              </CardContent>
            </Card>

            <Card className="p-6 text-center border-2 border-green-200 bg-green-50 relative">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-green-600 text-white text-xs px-3 py-1 rounded-full">
                BEST VALUE
              </div>
              <CardHeader>
                <CardTitle className="flex items-center justify-center gap-2">
                  <Shield className="w-5 h-5 text-green-600" />
                  Free Delivery
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-green-600 mb-2">FREE</p>
                <p className="text-muted-foreground text-sm mb-4">
                  On orders over {formatBDT(payment.deliveryFee.freeAbove)}
                </p>
                <div className="space-y-2 text-sm text-green-700">
                  <p>• All standard benefits</p>
                  <p>• Priority processing</p>
                  <p>• Free returns (if applicable)</p>
                </div>
              </CardContent>
            </Card>

            <Card className="p-6 text-center">
              <CardHeader>
                <CardTitle className="flex items-center justify-center gap-2">
                  <Clock className="w-5 h-5 text-orange-600" />
                  Express (Coming Soon)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-orange-600 mb-2">TBD</p>
                <p className="text-muted-foreground text-sm mb-4">
                  Faster delivery option
                </p>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <p>• 2-3 week delivery</p>
                  <p>• Priority customs</p>
                  <p>• Dedicated tracking</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Coverage */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center mb-16">
            <h2 className="font-display text-2xl lg:text-3xl font-semibold mb-4">Delivery Coverage</h2>
            <p className="text-muted-foreground text-lg">
              We deliver to all 64 districts of Bangladesh
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <Card className="p-6 text-center">
              <CardContent>
                <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-4">
                  <MapPin className="w-7 h-7 text-blue-600" />
                </div>
                <h3 className="font-semibold mb-2">Nationwide Delivery</h3>
                <p className="text-muted-foreground text-sm mb-4">
                  All 64 districts covered via our logistics partners
                </p>
                <ul className="text-sm text-muted-foreground space-y-1 text-left max-w-xs mx-auto">
                  <li>• Dhaka, Chittagong, Rajshahi, Khulna, Barisal, Sylhet, Rangpur, Mymensingh</li>
                  <li>• All district towns and major upazilas</li>
                  <li>• Remote areas may take 1-2 extra days</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="p-6 text-center">
              <CardContent>
                <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-7 h-7 text-green-600" />
                </div>
                <h3 className="font-semibold mb-2">Delivery Process</h3>
                <p className="text-muted-foreground text-sm mb-4">
                  Professional handling from warehouse to door
                </p>
                <ul className="text-sm text-muted-foreground space-y-1 text-left max-w-xs mx-auto">
                  <li>• SMS notification 1 day before</li>
                  <li>• Call 30 mins before arrival</li>
                  <li>• 2 delivery attempts standard</li>
                  <li>• Return to hub if undelivered</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="p-6 text-center">
              <CardContent>
                <div className="w-14 h-14 rounded-full bg-yellow-100 flex items-center justify-center mx-auto mb-4">
                  <AlertCircle className="w-7 h-7 text-yellow-600" />
                </div>
                <h3 className="font-semibold mb-2">Important Notes</h3>
                <p className="text-muted-foreground text-sm mb-4">
                  Please ensure availability for smooth delivery
                </p>
                <ul className="text-sm text-muted-foreground space-y-1 text-left max-w-xs mx-auto">
                  <li>• Provide accurate address & landmarks</li>
                  <li>• Keep phone accessible on delivery day</li>
                  <li>• Have payment ready for COD orders</li>
                  <li>• Check package before accepting</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 lg:py-24 bg-sage-900 text-white">
        <div className="container mx-auto px-4 text-center max-w-2xl">
          <h2 className="font-display text-2xl lg:text-3xl font-semibold mb-4">Have Questions?</h2>
          <p className="text-sage-200 mb-6">Contact our support team for delivery inquiries.</p>
          <Link href="/contact" className="btn btn-primary btn-lg bg-white text-sage-900 hover:bg-sage-100">
            Contact Support
          </Link>
        </div>
      </section>
    </main>
  )
}