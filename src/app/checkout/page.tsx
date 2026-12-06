'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, Controller } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { AlertCircle, Loader2, CreditCard, Truck, CheckCircle } from 'lucide-react'
import { useCart } from '@/hooks/use-cart'
import { formatBDT, validateBangladeshPhone } from '@/lib/utils'
import { cn } from '@/lib/utils'
import Link from 'next/link'

const checkoutSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().min(11, 'Enter valid Bangladesh phone number').refine(validateBangladeshPhone, 'Invalid Bangladesh phone format (01XXXXXXXXX)'),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  address: z.string().min(10, 'Full address is required'),
  district: z.string().min(2, 'District is required'),
  notes: z.string().optional(),
  paymentOption: z.string().min(1, 'Select a payment option'),
})

type CheckoutFormData = z.infer<typeof checkoutSchema>

const districtOptions = [
  'Dhaka', 'Chittagong', 'Rajshahi', 'Khulna', 'Barisal', 'Sylhet', 'Rangpur', 'Mymensingh',
  'Comilla', 'Narayanganj', 'Gazipur', 'Tangail', 'Jamalpur', 'Kishoreganj', 'Munshiganj',
  'Narsingdi', 'Manikganj', 'Faridpur', 'Madaripur', 'Shariatpur', 'Gopalganj', 'Rajbari',
  'Nawabganj', 'Pabna', 'Sirajganj', 'Bogra', 'Joypurhat', 'Naogaon', 'Natore', 'Gaibandha',
  'Kurigram', 'Lalmonirhat', 'Nilphamari', 'Panchagarh', 'Rangpur', 'Thakurgaon', 'Dinajpur',
  'Sunamganj', 'Habiganj', 'Moulvibazar', 'Sylhet', 'Bagerhat', 'Chuadanga', 'Jessore',
  'Jhenaidah', 'Khulna', 'Kushtia', 'Magura', 'Meherpur', 'Narail', 'Satkhira', 'Barguna',
  'Barisal', 'Bhola', 'Jhalokati', 'Patuakhali', 'Pirojpur',
]

export default function CheckoutPage() {
  const router = useRouter()
  const { items, getSubtotal, getItemCount, clearCart } = useCart()
  const [paymentSettings, setPaymentSettings] = useState<any>(null)
  const [deliveryFee, setDeliveryFee] = useState(0)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [batchClosed, setBatchClosed] = useState(false)

  const subtotal = getSubtotal()
  const itemCount = getItemCount()

  const form = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      address: '',
      district: '',
      notes: '',
      paymentOption: '',
    },
  })

  useEffect(() => {
    fetchPaymentSettings()
    checkBatchStatus()
  }, [])

  const fetchPaymentSettings = async () => {
    try {
      const res = await fetch('/api/settings/payment')
      if (res.ok) {
        const data = await res.json()
        setPaymentSettings(data)
        calculateDeliveryFee(data)
      }
    } catch (error) {
      console.error('Failed to fetch payment settings:', error)
    }
  }

  const calculateDeliveryFee = (settings: any) => {
    const fee = settings?.deliveryFee
    if (!fee) return
    if (subtotal >= fee.freeAbove) {
      setDeliveryFee(0)
    } else if (fee.type === 'percentage') {
      setDeliveryFee(Math.round(subtotal * (fee.amount / 100)))
    } else {
      setDeliveryFee(fee.amount)
    }
  }

  const checkBatchStatus = async () => {
    try {
      const res = await fetch('/api/batch/status')
      if (res.ok) {
        const data = await res.json()
        setBatchClosed(!data.isActive)
      }
    } catch (error) {
      console.error('Failed to check batch status:', error)
    }
  }

  const total = subtotal + deliveryFee

  const handleSubmit = async (data: CheckoutFormData) => {
    setErrors({})
    setSubmitting(true)

    try {
      const orderData = {
        ...data,
        items: items.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
        subtotalBDT: subtotal,
        deliveryFeeBDT: deliveryFee,
        totalBDT: total,
      }

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData),
      })

      if (!res.ok) {
        const error = await res.json()
        if (error.fieldErrors) setErrors(error.fieldErrors)
        throw new Error(error.message || 'Failed to place order')
      }

      const order = await res.json()
      clearCart()
      router.push(`/order/${order.orderNumber}`)
    } catch (error) {
      if (!errors.general) {
        setErrors({ general: error instanceof Error ? error.message : 'Failed to place order' })
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (itemCount === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center py-12">
              <Truck className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <h2 className="text-lg font-medium mb-2">Your cart is empty</h2>
              <p className="text-muted-foreground mb-6">Add some products before checking out.</p>
              <Link href="/shop" className="btn btn-primary">Continue Shopping</Link>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const enabledPaymentOptions = paymentSettings?.options
    ? (Object.entries(paymentSettings.options) as [string, any][])
        .filter(([_, opt]) => opt.enabled)
        .map(([key, opt]) => ({ key, ...opt }))
    : []

  return (
    <div className="min-h-screen bg-muted/30 py-8 px-4">
      <div className="container mx-auto max-w-4xl">
        {/* Batch Closed Warning */}
        {batchClosed && (
          <div className="mb-6 p-4 rounded-lg bg-yellow-50 border border-yellow-200 text-yellow-800">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              <span className="font-medium">Pre-orders are currently closed.</span>
            </div>
            <p className="text-sm mt-1">You cannot place orders until the next batch opens.</p>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Order Form */}
          <div className="lg:col-span-2 space-y-6">
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
              {errors.general && (
                <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm" role="alert">
                  {errors.general}
                </div>
              )}

              {/* Customer Info */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="w-5 h-5" />
                    Customer Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Controller
                      name="name"
                      control={form.control}
                      render={({ field }) => (
                        <Input
                          label="Full Name"
                          placeholder="John Doe"
                          {...field}
                          error={errors.name}
                        />
                      )}
                    />
                    <Controller
                      name="phone"
                      control={form.control}
                      render={({ field }) => (
                        <Input
                          label="Phone Number"
                          placeholder="01XXXXXXXXX"
                          type="tel"
                          {...field}
                          error={errors.phone}
                          helperText="Bangladesh format: 01XXXXXXXXX"
                        />
                      )}
                    />
                  </div>
                  <Controller
                    name="email"
                    control={form.control}
                    render={({ field }) => (
                      <Input
                        label="Email (Optional)"
                        placeholder="john@example.com"
                        type="email"
                        {...field}
                        error={errors.email}
                      />
                    )}
                  />
                  <Controller
                    name="address"
                    control={form.control}
                    render={({ field }) => (
                      <Textarea
                        label="Full Address"
                        placeholder="House 123, Road 4, Block A, Gulshan-1"
                        {...field}
                        rows={3}
                        error={errors.address}
                      />
                    )}
                  />
                  <Controller
                    name="district"
                    control={form.control}
                    render={({ field }) => (
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select District" />
                        </SelectTrigger>
                        <SelectContent>
                          {districtOptions.map((district) => (
                            <SelectItem key={district} value={district}>{district}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </CardContent>
              </Card>

              {/* Order Notes */}
              <Card>
                <CardHeader>
                  <CardTitle>Order Notes (Optional)</CardTitle>
                </CardHeader>
                <CardContent>
                  <Controller
                    name="notes"
                    control={form.control}
                    render={({ field }) => (
                      <Textarea
                        placeholder="Special delivery instructions, preferred delivery time, etc."
                        {...field}
                        rows={3}
                      />
                    )}
                  />
                </CardContent>
              </Card>

              {/* Payment Options */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="w-5 h-5" />
                    Payment Method
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {enabledPaymentOptions.length === 0 ? (
                    <p className="text-muted-foreground">No payment options available. Please contact support.</p>
                  ) : (
                    <RadioGroup
                      name="paymentOption"
                      onValueChange={(value) => form.setValue('paymentOption', value)}
                      defaultValue={enabledPaymentOptions[0]?.key}
                      className="space-y-3"
                    >
                      {enabledPaymentOptions.map((option) => {
                        const depositAmount = Math.round(total * (option.depositPercent / 100))
                        const remainingAmount = total - depositAmount
                        return (
                          <div
                            key={option.key}
                            className={cn(
                              'relative p-4 rounded-lg border transition-all',
                              form.watch('paymentOption') === option.key
                                ? 'border-primary bg-primary/5'
                                : 'border-border hover:border-primary/50'
                            )}
                          >
                            <RadioGroupItem value={option.key} className="sr-only" />
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1">
                                <Label htmlFor={option.key} className="font-medium cursor-pointer">
                                  {option.label}
                                </Label>
                                <div className="text-sm text-muted-foreground mt-1">
                                  Deposit: {option.depositPercent}% ({formatBDT(depositAmount)})
                                  {option.depositPercent < 100 && (
                                    <span className="ml-2">• Remaining: {formatBDT(remainingAmount)} before delivery</span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </RadioGroup>
                  )}
                  {errors.paymentOption && (
                    <p className="text-sm text-destructive mt-2" role="alert">{errors.paymentOption}</p>
                  )}
                </CardContent>
              </Card>

              <Button type="submit" className="w-full" size="lg" loading={submitting} disabled={batchClosed || itemCount === 0}>
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Placing Order...
                  </>
                ) : (
                  'Place Order'
                )}
              </Button>
            </form>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>Order Summary ({itemCount} items)</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {items.map((item) => (
                    <div key={item.productId} className="flex gap-3">
                      <div className="w-16 h-16 flex-shrink-0 rounded-lg overflow-hidden bg-muted">
                        {item.image ? (
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Truck className="w-6 h-6 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{item.name}</p>
                        <p className="text-sm text-muted-foreground">{formatBDT(item.priceBDT)} × {item.quantity}</p>
                      </div>
                      <p className="font-medium text-sm">{formatBDT(item.priceBDT * item.quantity)}</p>
                    </div>
                  ))}
                </div>

                <Separator />

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>{formatBDT(subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Delivery Fee</span>
                    <span>{deliveryFee === 0 ? (
                      <span className="text-green-600 font-medium">Free</span>
                    ) : (
                      formatBDT(deliveryFee)
                    )}</span>
                  </div>
                  {subtotal < (paymentSettings?.deliveryFee?.freeAbove || 3000) && (
                    <p className="text-xs text-muted-foreground text-center">
                      Add {formatBDT((paymentSettings?.deliveryFee?.freeAbove || 3000) - subtotal)} more for free delivery
                    </p>
                  )}
                </div>

                <Separator />

                <div className="flex justify-between text-lg font-semibold">
                  <span>Total</span>
                  <span>{formatBDT(total)}</span>
                </div>

                <p className="text-xs text-muted-foreground text-center">
                  Payable amount depends on selected payment option
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}