import Link from 'next/link'
import { getBrandSettings } from '@/lib/settings'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { AlertCircle, CheckCircle, Clock, RotateCcw, Shield, CreditCard } from 'lucide-react'

const policies = [
  {
    title: 'Before Batch Closes',
    description: 'Full refund available anytime before the pre-order batch closes.',
    icon: CheckCircle,
    color: 'green',
    details: [
      'Cancel anytime via account dashboard or contact support',
      'Full refund to original payment method within 5-7 business days',
      'No cancellation fees',
    ],
  },
  {
    title: 'After Batch Closes (Before Shipment from Germany)',
    description: 'Partial refund minus processing fees once batch is closed but before products ship from Germany.',
    icon: AlertCircle,
    color: 'yellow',
    details: [
      'Refund = Amount paid - 10% processing fee',
      'Batch closure means orders already placed with German suppliers',
      'Contact support within 48 hours of batch close for best outcome',
    ],
  },
  {
    title: 'After Shipment from Germany',
    description: 'No refunds once products have left Germany, except for damaged/defective items.',
    icon: CreditCard,
    color: 'red',
    details: [
      'International shipping and customs costs already incurred',
      'Exceptions: damaged, expired, or wrong products (see below)',
      'Contact us within 24 hours of delivery with photos',
    ],
  },
  {
    title: 'Damaged, Defective, or Wrong Products',
    description: 'Full refund or replacement for products that arrive damaged, expired, or incorrect.',
    icon: Shield,
    color: 'blue',
    details: [
      'Report within 24 hours of delivery with clear photos',
      'Keep original packaging for inspection',
      'Choose: Full refund OR free replacement in next batch',
      'Return shipping covered by us',
    ],
  },
  {
    title: 'Cash on Delivery Refunds',
    description: 'Refunds for COD orders processed via bKash/Nagad within 5-7 business days.',
    icon: CreditCard,
    color: 'purple',
    details: [
      'Provide bKash/Nagad number for refund transfer',
      'Refund initiated after returned product received at our hub',
      'Processing time: 3-5 business days after receipt',
    ],
  },
]

const generalPolicies = [
  'All refunds are processed in Bangladeshi Taka (BDT) at the original exchange rate.',
  'Refund timelines: bKash/Nagad (1-2 days), Bank transfer (5-7 business days).',
  'We reserve the right to refuse refunds for fraudulent or abusive claims.',
  'Policy subject to change. Updated policy applies to orders placed after effective date.',
  'Consumer rights under Bangladesh law are not affected by this policy.',
]

export async function RefundPolicyPage() {
  return (
    <main className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-sage-50 to-background py-20 lg:py-32">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="font-display text-4xl lg:text-5xl xl:text-6xl font-semibold tracking-tight text-foreground mb-6">
              Refund Policy
            </h1>
            <p className="text-lg lg:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
              Fair and transparent refunds for your peace of mind.
            </p>
            <p className="text-sm text-muted-foreground">Last updated: December 2024</p>
          </div>
        </div>
      </section>

      {/* Policy Sections */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto space-y-8">
            {policies.map((policy, index) => (
              <Card key={index} className="border-l-4" style={{ borderLeftColor: `${policy.color}-500` }}>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full bg-${policy.color}-100 flex items-center justify-center`}>
                      <policy.icon className={`w-5 h-5 text-${policy.color}-600`} />
                    </div>
                    <div>
                      <h3 className="font-display text-xl font-semibold">{policy.title}</h3>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-muted-foreground text-lg">{policy.description}</p>
                  <ul className="space-y-2">
                    {policy.details.map((detail, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* General Policies */}
      <section className="py-16 lg:py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <h2 className="font-display text-2xl lg:text-3xl font-semibold text-center mb-8">General Policies</h2>
            <div className="space-y-4">
              {generalPolicies.map((policy, index) => (
                <Card key={index} className="p-4">
                  <p className="text-sm text-muted-foreground">{policy}</p>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How to Request Refund */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <h2 className="font-display text-2xl lg:text-3xl font-semibold text-center mb-8">How to Request a Refund</h2>
            <div className="grid md:grid-cols-3 gap-6">
              <Card className="p-6 text-center">
                <CardContent>
                  <div className="w-14 h-14 rounded-full bg-sage-100 flex items-center justify-center mx-auto mb-4">
                    <Clock className="w-7 h-7 text-sage-600" />
                  </div>
                  <h3 className="font-semibold mb-2">Step 1: Contact Us</h3>
                  <p className="text-muted-foreground text-sm">
                    Email support@eloraa.com or WhatsApp with your order number and reason.
                  </p>
                </CardContent>
              </Card>
              <Card className="p-6 text-center">
                <CardContent>
                  <div className="w-14 h-14 rounded-full bg-sage-100 flex items-center justify-center mx-auto mb-4">
                    <Clock className="w-7 h-7 text-sage-600" />
                  </div>
                  <h3 className="font-semibold mb-2">Step 2: Provide Details</h3>
                  <p className="text-muted-foreground text-sm">
                    For damaged items: photos of product, packaging, and shipping label within 24 hours.
                  </p>
                </CardContent>
              </Card>
              <Card className="p-6 text-center">
                <CardContent>
                  <div className="w-14 h-14 rounded-full bg-sage-100 flex items-center justify-center mx-auto mb-4">
                    <Clock className="w-7 h-7 text-sage-600" />
                  </div>
                  <h3 className="font-semibold mb-2">Step 3: Resolution</h3>
                  <p className="text-muted-foreground text-sm">
                    We review within 2 business days. Approved refunds processed within 5-7 business days.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 lg:py-24 bg-sage-900 text-white">
        <div className="container mx-auto px-4 text-center max-w-2xl">
          <h2 className="font-display text-2xl lg:text-3xl font-semibold mb-4">Need Help?</h2>
          <p className="text-sage-200 mb-6">Our support team is here to assist with any refund questions.</p>
          <Link href="/contact" className="btn btn-primary btn-lg bg-white text-sage-900 hover:bg-sage-100">
            Contact Support
          </Link>
        </div>
      </section>
    </main>
  )
}