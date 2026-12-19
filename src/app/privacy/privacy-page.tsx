import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Shield, User, CreditCard, Truck, Mail, Lock, AlertCircle, CheckCircle, Globe } from 'lucide-react'
import { CONTACT_EMAIL } from '@/lib/seo'

const sections = [
  {
    title: 'Information We Collect',
    icon: User,
    items: [
      'Account information: name, email, phone number, password (hashed)',
      'Order information: shipping address, district, order history',
      'Payment information: bKash/Nagad numbers, transaction IDs (not stored permanently)',
      'Communication: messages, replies, support tickets',
      'Usage data: IP address, browser type, pages visited (via analytics)',
    ],
  },
  {
    title: 'How We Use Your Information',
    icon: Shield,
    items: [
      'Process and fulfill your pre-orders',
      'Send order confirmations, shipping updates, and delivery notifications via SMS/email',
      'Process payments and prevent fraud',
      'Respond to your inquiries and provide customer support',
      'Improve our website, products, and services',
      'Comply with legal obligations',
    ],
  },
  {
    title: 'Payment Data Security',
    icon: CreditCard,
    items: [
      'We NEVER store full payment credentials on our servers',
      'bKash/Nagad transaction IDs are used only for verification',
      'Payment processing happens through secure, encrypted channels',
      'Transaction IDs are deleted after verification',
      'PCI DSS compliance for any future online payment integrations',
    ],
  },
  {
    title: 'Shipping & Third-Party Sharing',
    icon: Truck,
    items: [
      'Shipping address shared only with logistics partners (Sundarban, Paperfly, etc.)',
      'Phone number shared for delivery coordination',
      'No marketing data shared with shipping partners',
      'Customs documentation includes only required information',
    ],
  },
  {
    title: 'Marketing Communications',
    icon: Mail,
    items: [
      'Email/SMS only for: order updates, shipping notifications, important announcements',
      'No promotional emails without explicit consent',
      'Unsubscribe link in every marketing email',
      'SMS opt-out by replying STOP',
    ],
  },
  {
    title: 'Data Retention',
    icon: Lock,
    items: [
      'Account data: retained while account is active + 2 years after deletion',
      'Order history: retained for 7 years for legal/tax compliance',
      'Payment transaction IDs: deleted after verification (max 30 days)',
      'Support messages: retained for 3 years',
      'Analytics data: aggregated/anonymized after 26 months',
    ],
  },
  {
    title: 'Your Rights',
    icon: CheckCircle,
    items: [
      'Access: Request a copy of your personal data',
      'Rectification: Correct inaccurate or incomplete data',
      'Erasure: Request deletion (subject to legal retention requirements)',
      'Portability: Receive your data in structured format',
      'Objection: Opt-out of marketing communications anytime',
      'Restriction: Limit processing in certain circumstances',
    ],
  },
  {
    title: 'Cookies & Tracking',
    icon: AlertCircle,
    items: [
      'Essential cookies: Session management, cart, authentication (required)',
      'Analytics cookies: Google Analytics (anonymized IP), user behavior',
      'No third-party advertising cookies',
      'Cookie consent banner on first visit',
      'Manage preferences in browser settings',
    ],
  },
  {
    title: 'Data Security',
    icon: Shield,
    items: [
      'HTTPS encryption on all pages',
      'Passwords hashed with bcrypt (cost factor 12)',
      'Database encryption at rest',
      'Regular security audits and penetration testing',
      'Access controls: principle of least privilege',
      'Incident response plan for data breaches',
    ],
  },
  {
    title: 'Children\'s Privacy',
    icon: User,
    items: [
      'Our services are not directed to children under 18',
      'We do not knowingly collect data from minors',
      'If we discover underage data, we delete it immediately',
      'Parents/guardians can contact us to remove child\'s data',
    ],
  },
  {
    title: 'International Transfers',
    icon: Globe,
    items: [
      'Order data may be shared with German suppliers (name, shipping address only)',
      'Transfers under GDPR Standard Contractual Clauses',
      'No data sold to third parties',
      'Adequate protection measures in place',
    ],
  },
]

export async function PrivacyPage() {
  return (
    <main className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-sage-50 to-background py-20 lg:py-32">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="font-display text-4xl lg:text-5xl xl:text-6xl font-semibold tracking-tight text-foreground mb-6">
              Privacy Policy
            </h1>
            <p className="text-lg lg:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
              How we collect, use, and protect your personal information.
            </p>
            <p className="text-sm text-muted-foreground">Last updated: December 2024</p>
          </div>
        </div>
      </section>

      {/* Sections */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto space-y-8">
            {sections.map((section, index) => (
              <Card key={index} className="overflow-hidden">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                      <section.icon className="h-5 w-5 text-primary" />
                    </div>
                    <h3 className="font-display text-xl font-semibold">{section.title}</h3>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {section.items.map((item, i) => (
                      <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground">
                        <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section className="py-16 lg:py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="font-display text-2xl lg:text-3xl font-semibold mb-4">Questions About Your Privacy?</h2>
            <p className="text-muted-foreground mb-6">
              Contact our Data Protection Officer at <a href={`mailto:${CONTACT_EMAIL}`} className="underline">{CONTACT_EMAIL}</a> or use our contact form.
            </p>
            <Link href="/contact" className="btn btn-primary">
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}