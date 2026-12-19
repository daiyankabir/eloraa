import { getBrandSettings, getContactSettings, getPaymentSettings, getStoreSettings } from '@/lib/settings'
import { formatBDT } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Save, CreditCard, Phone, Globe, Truck, MessageSquare } from 'lucide-react'

interface SettingsPageProps {
  searchParams: Promise<{ tab?: string }>
}

export default async function SettingsPage({ searchParams }: SettingsPageProps) {
  const params = await searchParams
  const activeTab = params.tab || 'brand'

  const [brand, contact, payment, store] = await Promise.all([
    getBrandSettings(),
    getContactSettings(),
    getPaymentSettings(),
    getStoreSettings(),
  ])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl lg:text-3xl font-semibold">Settings</h1>
          <p className="text-muted-foreground mt-1">Configure your store settings</p>
        </div>
      </div>

      <Tabs defaultValue={activeTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="brand"><Globe className="w-4 h-4 mr-2" /> Brand</TabsTrigger>
          <TabsTrigger value="contact"><Phone className="w-4 h-4 mr-2" /> Contact</TabsTrigger>
          <TabsTrigger value="payment"><CreditCard className="w-4 h-4 mr-2" /> Payment</TabsTrigger>
          <TabsTrigger value="delivery"><Truck className="w-4 h-4 mr-2" /> Delivery</TabsTrigger>
          <TabsTrigger value="store"><MessageSquare className="w-4 h-4 mr-2" /> Store</TabsTrigger>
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
                  placeholder="Skincare • Beauty • Self-care"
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
                    helperText="Include your country code, e.g. +8801712345678"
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
              <CardTitle>Delivery Fee by District</CardTitle>
              <CardDescription>Set the delivery fee added after a customer selects their district</CardDescription>
            </CardHeader>
            <CardContent>
              <form action="/api/admin/settings/delivery" method="POST" className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    name="dhakaAmount"
                    label="Dhaka (BDT)"
                    type="number"
                    min="0"
                    step="1"
                    defaultValue={payment.deliveryFee.dhakaAmount.toString()}
                  />
                  <Input
                    name="outsideDhakaAmount"
                    label="Outside Dhaka (BDT)"
                    type="number"
                    min="0"
                    step="1"
                    defaultValue={payment.deliveryFee.outsideDhakaAmount.toString()}
                  />
                </div>
                <p className="text-sm text-muted-foreground">
                  Current fees: {formatBDT(payment.deliveryFee.dhakaAmount)} in Dhaka and {formatBDT(payment.deliveryFee.outsideDhakaAmount)} outside Dhaka.
                </p>
                <Button type="submit">
                  <Save className="w-4 h-4 mr-2" />
                  Save Delivery Settings
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="store" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Store Operating Mode</CardTitle>
              <CardDescription>
                Switch between Messenger-only ordering and the complete online shopping experience.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form action="/api/admin/settings/store" method="POST" className="space-y-4">
                <div>
                  <Label htmlFor="mode">Store Operating Mode</Label>
                  <select
                    id="mode"
                    name="mode"
                    defaultValue={store.mode}
                    className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="MESSENGER">Messenger Only</option>
                    <option value="ECOMMERCE">Normal E-commerce</option>
                  </select>
                </div>
                <Input
                  name="messengerPageUsername"
                  label="Facebook Page username or ID"
                  placeholder="61597057358846"
                  defaultValue={store.messengerPageUsername}
                  helperText="Used to open your Page's Messenger conversation (m.me/username or Page ID)."
                  required
                />
                <Button type="submit">
                  <Save className="w-4 h-4 mr-2" />
                  Save Store Settings
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}