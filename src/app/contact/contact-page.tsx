'use client'

import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, Controller } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Loader2, Mail, Phone, MessageSquare, MapPin, CheckCircle, Send } from 'lucide-react'
import { getBrandSettings, getContactSettings } from '@/lib/settings'
import { formatBDT } from '@/lib/utils'
import { CONTACT_EMAIL } from '@/lib/seo'
import Link from 'next/link'

const contactSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(11, 'Enter valid Bangladesh phone number').refine(
    (phone) => /^01\d{9}$/.test(phone.replace(/\D/g, '')),
    'Invalid Bangladesh phone format (01XXXXXXXXX)'
  ),
  subject: z.string().min(1, 'Please select a subject'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
  orderNumber: z.string().optional(),
})

type ContactFormData = z.infer<typeof contactSchema>

const subjects = [
  { value: 'general', label: 'General Inquiry' },
  { value: 'order', label: 'Order Issue' },
  { value: 'payment', label: 'Payment Question' },
  { value: 'shipping', label: 'Shipping/Delivery' },
  { value: 'refund', label: 'Refund/Return' },
  { value: 'product', label: 'Product Question' },
  { value: 'other', label: 'Other' },
]

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const form = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      subject: '',
      message: '',
      orderNumber: '',
    },
  })

  const handleSubmit = async (data: ContactFormData) => {
    setErrors({})
    setLoading(true)

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!res.ok) {
        const error = await res.json()
        if (error.fieldErrors) setErrors(error.fieldErrors)
        throw new Error(error.message || 'Failed to send message')
      }

      setSubmitted(true)
      form.reset()
    } catch (error) {
      if (!errors.general) {
        setErrors({ general: error instanceof Error ? error.message : 'Failed to send message' })
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-muted/30 py-8 px-4">
      <div className="container mx-auto max-w-3xl">
        {/* Hero */}
        <div className="text-center mb-12">
          <h1 className="font-display text-3xl lg:text-4xl font-semibold mb-4">Contact Us</h1>
          <p className="text-lg text-muted-foreground">
            We'd love to hear from you. Send us a message and we'll respond as soon as possible.
          </p>
        </div>

        {/* Contact Info */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <Card className="p-6 text-center">
            <CardContent>
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <Mail className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-1">Email Us</h3>
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-sm text-muted-foreground hover:text-foreground">
                {CONTACT_EMAIL}
              </a>
              <p className="text-xs text-muted-foreground">Response within 24 hours</p>
            </CardContent>
          </Card>
          <Card className="p-6 text-center">
            <CardContent>
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <Phone className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-1">Call/WhatsApp</h3>
              <p className="text-sm text-muted-foreground">+880 1XXXXXXXXX</p>
              <p className="text-xs text-muted-foreground">Sat-Thu, 9AM-6PM</p>
            </CardContent>
          </Card>
          <Card className="p-6 text-center">
            <CardContent>
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <MessageSquare className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-1">Quick Chat</h3>
              <a
                href="https://wa.me/8801XXXXXXXXX"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline btn-sm inline-block mt-2"
              >
                <MessageSquare className="w-4 h-4 mr-2" />
                WhatsApp
              </a>
            </CardContent>
          </Card>
        </div>

        {submitted ? (
          <Card className="mb-8">
            <CardContent className="pt-6 text-center py-12">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-950">
                <CheckCircle className="h-8 w-8 text-green-700 dark:text-green-300" />
              </div>
              <h2 className="mb-2 font-display text-2xl font-semibold">Message sent</h2>
              <p className="text-muted-foreground mb-6">
                Thank you for contacting us. We'll get back to you within 24 hours.
              </p>
              <Button onClick={() => setSubmitted(false)} variant="outline">
                Send Another Message
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Send className="w-5 h-5" />
                Send Us a Message
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
                {errors.general && (
                  <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm" role="alert">
                    {errors.general}
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <Controller
                    name="name"
                    control={form.control}
                    render={({ field }) => (
                      <Input
                        label="Full Name"
                        placeholder="John Doe"
                        {...field}
                        error={form.formState.errors.name?.message || errors.name}
                      />
                    )}
                  />

                  <Controller
                    name="email"
                    control={form.control}
                    render={({ field }) => (
                      <Input
                        label="Email Address"
                        placeholder="john@example.com"
                        type="email"
                        {...field}
                        error={form.formState.errors.email?.message || errors.email}
                      />
                    )}
                  />
                </div>

                <Controller
                  name="phone"
                  control={form.control}
                  render={({ field }) => (
                    <Input
                      label="Phone Number"
                      placeholder="01XXXXXXXXX"
                      type="tel"
                      {...field}
                      error={form.formState.errors.phone?.message || errors.phone}
                      helperText="Bangladesh format: 01XXXXXXXXX"
                    />
                  )}
                />
                {form.formState.errors.subject?.message && (
                  <p className="text-sm text-destructive" role="alert">
                    {form.formState.errors.subject.message}
                  </p>
                )}

                <Controller
                  name="subject"
                  control={form.control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a subject" />
                      </SelectTrigger>
                      <SelectContent>
                        {subjects.map((s) => (
                          <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />

                <Controller
                  name="orderNumber"
                  control={form.control}
                  render={({ field }) => (
                    <Input
                      label="Order Number (Optional)"
                      placeholder="EL-000123"
                      {...field}
                    />
                  )}
                />

                <Controller
                  name="message"
                  control={form.control}
                  render={({ field }) => (
                    <Textarea
                      label="Message"
                      placeholder="Describe your issue or question..."
                      {...field}
                      rows={5}
                      error={form.formState.errors.message?.message || errors.message}
                    />
                  )}
                />

                <Button type="submit" className="w-full" size="lg" loading={loading}>
                  {loading ? (
                    <>
                      <Send className="mr-2 h-4 w-4 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    'Send Message'
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {/* FAQ Link */}
        <div className="text-center mt-8">
          <p className="text-muted-foreground">
            Have a quick question?{' '}
            <Link href="/how-it-works" className="text-primary hover:underline">Check our FAQ</Link>
            {' '}or{' '}
            <Link href="/shipping" className="text-primary hover:underline">Shipping Info</Link>
          </p>
        </div>
      </div>
    </main>
  )
}