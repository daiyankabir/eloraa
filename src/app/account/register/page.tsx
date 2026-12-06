'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, Controller } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Loader2 } from 'lucide-react'
import { validateBangladeshPhone } from '@/lib/utils'

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(11, 'Enter valid Bangladesh phone number').refine(validateBangladeshPhone, 'Invalid Bangladesh phone format (01XXXXXXXXX)'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
})

type RegisterFormData = z.infer<typeof registerSchema>

export default function RegisterPage() {
  const router = useRouter()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const form = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
    },
  })

  const handleSubmit = async (data: RegisterFormData) => {
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          phone: data.phone,
          password: data.password,
        }),
      })

      if (!res.ok) {
        const errorData = await res.json()
        throw new Error(errorData.message || 'Registration failed')
      }

      router.push('/account/login?registered=true')
      router.refresh()
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <span className="font-display text-2xl font-semibold text-foreground">Eloraa</span>
          </div>
          <CardTitle className="text-xl">Create Account</CardTitle>
          <CardDescription>Join Eloraa to track orders and save details</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            {error && (
              <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm" role="alert">
                {error}
              </div>
            )}

            <Controller
              name="name"
              control={form.control}
              render={({ field }) => (
                <Input
                  label="Full Name"
                  placeholder="John Doe"
                  {...field}
                  error={form.formState.errors.name?.message}
                />
              )}
            />

            <Controller
              name="email"
              control={form.control}
              render={({ field }) => (
                <Input
                  label="Email"
                  placeholder="john@example.com"
                  type="email"
                  {...field}
                  error={form.formState.errors.email?.message}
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
                  helperText="Bangladesh format: 01XXXXXXXXX"
                  error={form.formState.errors.phone?.message}
                />
              )}
            />

            <Controller
              name="password"
              control={form.control}
              render={({ field }) => (
                <Input
                  label="Password"
                  type="password"
                  placeholder="••••••••"
                  {...field}
                  error={form.formState.errors.password?.message}
                />
              )}
            />

            <Controller
              name="confirmPassword"
              control={form.control}
              render={({ field }) => (
                <Input
                  label="Confirm Password"
                  type="password"
                  placeholder="••••••••"
                  {...field}
                  error={form.formState.errors.confirmPassword?.message}
                />
              )}
            />

            <Button type="submit" className="w-full" size="lg" loading={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating Account...
                </>
              ) : (
                'Create Account'
              )}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-6">
            Already have an account?{' '}
            <Link href="/account/login" className="text-primary hover:underline font-medium">
              Sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}