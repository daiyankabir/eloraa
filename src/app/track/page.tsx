'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Search, Truck } from 'lucide-react'

export default function TrackPage() {
  const router = useRouter()
  const [orderNumber, setOrderNumber] = useState('')
  const [phone, setPhone] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (orderNumber && phone) {
      router.push(`/track/${orderNumber}?phone=${phone}`)
    }
  }

  return (
    <div className="min-h-screen bg-muted/30 py-8 px-4">
      <div className="container mx-auto max-w-md">
        <div className="text-center mb-8">
          <Truck className="mx-auto h-12 w-12 text-primary mb-4" />
          <h1 className="font-display text-2xl lg:text-3xl font-semibold mb-2">Track Your Order</h1>
          <p className="text-muted-foreground">Enter your order number and phone to see delivery status</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-center gap-2">
              <Search className="w-5 h-5" />
              Track Order
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Order Number"
                placeholder="EL-000123"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
                required
              />
              <Input
                label="Phone Number"
                placeholder="01XXXXXXXXX"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
              <Button type="submit" className="w-full" size="lg">
                <Search className="w-4 h-4 mr-2" />
                Track Order
              </Button>
            </form>
            <p className="text-center text-sm text-muted-foreground mt-4">
              Don't have an order number? Check your SMS or email confirmation.
            </p>
          </CardContent>
        </Card>

        <div className="text-center mt-6">
          <Link href="/shop" className="btn btn-outline">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  )
}