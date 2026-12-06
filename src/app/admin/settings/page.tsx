import prisma from '@/lib/prisma'
import { getBrandSettings, getContactSettings, getPaymentSettings } from '@/lib/settings'
import { formatBDT } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Loader2, Save, Eye, Bell, CreditCard, Phone, Mail, Globe, Shield, Truck } from 'lucide-react'
import { cn } from '@/lib/utils'

interface SettingsPageProps {
  searchParams: Promise<{ tab?: string }>
}

export default async function SettingsPage({ searchParams }: SettingsPageProps) {
  const params = await searchParams
  const activeTab = params.tab || 'brand'

  const [brand, contact, payment] = await Promise.all([
    getBrandSettings(),
    getContactSettings(),
    getPaymentSettings(),
  ])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl lg:text-3xl font-semibold">Settings</h1>
          <p className="text-muted-foreground mt-1">Configure your store settings</p>
        </div>
      </div>

      <Tabs defaultValue={activeTab} onValueChange={(value) => {
        const url = new URL(window.location.href)
        url.searchParams.set('tab', value)
        window.location.href = url.toString()
      }}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="brand"><Globe className="w-4 h-4 mr-2" /> Brand</TabsTrigger>
          <TabsTrigger value="contact"><Phone className="w-4 h-4 mr-2" /> Contact</TabsTrigger>
          <TabsTrigger value="payment"><CreditCard className="w-4 h-4 mr-2" /> Payment</TabsTrigger>
          <TabsTrigger value="delivery"><Truck className="w-4 h-4 mr-2" /> Delivery</TabsTrigger>
        </TabsList>

        {/* Brand Tab */}
        <TabsContent value="brand" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Brand Identity</CardTitle>
              <CardDescription>Store name, tagline, and logo displayed across the site</CardDescription>
            </CardHeader>
            <CardContent>
              <form action="/api/admin/settings/brand" method="POST" className="space-y-4">
                <Input
                  name="name"
                  label="Store Name"
                  placeholder="Eloraa"
                  defaultValue={brand.name}
                  required
                />
                <Input
                  name="tagline"
                  label="Tagline"
                  placeholder="German skin care, delivered to Bangladesh"
                  defaultValue={brand.tagline}
                />
                <Input
                  name="logoUrl"
                  label="Logo URL"
                  placeholder="https://res.cloudinary.com/.../logo.png"
                  defaultValue={brand.logoUrl}
                  helperText="Upload to Cloudinary and paste the URL here"
                />
                <Button type="submit">
                  <Save className="w-4 h-4 mr-2" />
                  Save Brand Settings
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>SEO Settings</CardTitle>
              <CardDescription>Meta tags for search engines and social sharing</CardDescription>
            </CardHeader>
            <CardContent>
              <form action="/api/admin/settings/seo" method="POST" className="space-y-4">
                <Input
                  name="siteName"
                  label="Site Name"
                  placeholder="Eloraa"
                  defaultValue={brand.name}
                />
                <Textarea
                  name="description"
                  label="Meta Description"
                  placeholder="German skin care products delivered to Bangladesh via pre-order."
                  defaultValue={brand.tagline}
                  rows={3}
                />
                <Input
                  name="ogImage"
                  label="Open Graph Image URL"
                  placeholder="https://res.cloudinary.com/.../og-image.jpg"
                  defaultValue=""
                />
                <Button type="submit">
                  <Save className="w-4 h-4 mr-2" />
                  Save SEO Settings
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Contact Tab */}
        <TabsContent value="contact" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Contact Information</CardTitle>
              <CardDescription>Displayed in footer and contact page</CardDescription>
            </CardHeader>
            <CardContent>
              <form action="/api/admin/settings/contact" method="POST" className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    name="phone"
                    label="Phone Number"
                    placeholder="+880 1XXXXXXXXX"
                    defaultValue={contact.phone}
                    type="tel"
                  />
                  <Input
                    name="whatsapp"
                    label="WhatsApp Number"
                    placeholder="+880 1XXXXXXXXX"
                    defaultValue={contact.whatsapp}
                    type="tel"
                    helperText="Used for WhatsApp link (digits only)"
                  />
                </div>
                <Button type="submit">
                  <Save className="w-4 h-4 mr-2" />
                  Save Contact Settings
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Payment Tab */}
        <TabsContent value="payment" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Payment Receiving Numbers</CardTitle>
              <CardDescription>Displayed on checkout and payment instruction pages</CardDescription>
            </CardHeader>
            <CardContent>
              <form action="/api/admin/settings/payment" method="POST" className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    name="bkashNumber"
                    label="bKash Number"
                    placeholder="01XXXXXXXXX"
                    defaultValue={payment.bkashNumber}
                  />
                  <Input
                    name="nagadNumber"
                    label="Nagad Number"
                    placeholder="01XXXXXXXXX"
                    defaultValue={payment.nagadNumber}
                  />
                </div>
                <Separator className="my-4" />
                <div className="space-y-4">
                  <h3 className="font-medium">Payment Options</h3>
                  <p className="text-sm text-muted-foreground">Configure which payment options are available at checkout</p>
                  
                  {Object.entries(payment.options).map(([key, option]) => (
                    <div key={key} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <Switch
                          id={key}
                          checked={option.enabled}
                          onCheckedChange={(checked) => {
                            const input = document.getElementById(`${key}-enabled`) as HTMLInputElement
                            if (input) input.checked = checked
                          }}
                        />
                        <div>
                          <Label htmlFor={key} className="font-medium">{option.label}</Label>
                          <p className="text-sm text-muted-foreground">Deposit: {option.depositPercent}%</p>
                        </div>
                        <input
                          type="hidden"
                          id={`${key}-enabled`}
                          name={`options.${key}.enabled`}
                          value={option.enabled.toString()}
                        />
                      </div>
                    </div>
                  ))}

                  <Separator className="my-4" />
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <Label className="font-medium">Online Payment Gateway (SSLCommerz)</Label>
                      <p className="text-sm text-muted-foreground">Enable online payments via SSLCommerz (not yet implemented)</p>
                    </div>
                    <Switch
                      id="onlinePaymentEnabled"
                      checked={payment.onlinePaymentEnabled}
                      disabled
                    />
                    <input type="hidden" name="onlinePaymentEnabled" value={payment.onlinePaymentEnabled.toString()} />
                  </div>
                </div>

                <Button type="submit">
                  <Save className="w-4 h-4 mr-2" />
                  Save Payment Settings
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Delivery Tab */}
        <TabsContent value="delivery" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Delivery Fee Rules</CardTitle>
              <CardDescription>Configure how delivery fees are calculated</CardDescription>
            </CardHeader>
            <CardContent>
              <form action="/api/admin/settings/delivery" method="POST" className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-3">
                  <Select name="feeType" defaultValue={payment.deliveryFee.type}>
                    <SelectTrigger>
                      <SelectValue placeholder="Fee Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="flat">Flat Fee</SelectItem>
                      <SelectItem value="percentage">Percentage</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input
                    name="feeAmount"
                    label="Amount"
                    type="number"
                    min="0"
                    step="1"
                    defaultValue={payment.deliveryFee.amount.toString()}
                  />
                  <Input
                    name="freeAbove"
                    label="Free Above (BDT)"
                    type="number"
                    min="0"
                    step="1"
                    defaultValue={payment.deliveryFee.freeAbove.toString()}
                  />
                </div>
                <p className="text-sm text-muted-foreground">
                  Example: Flat fee of {formatBDT(payment.deliveryFee.amount)} on orders below {formatBDT(payment.deliveryFee.freeAbove)}.
                  {payment.deliveryFee.type === 'percentage' && 'Percentage is calculated on subtotal.'}
                </p>
                <Button type="submit">
                  <Save className="w-4 h-4 mr-2" />
                  Save Delivery Settings
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}