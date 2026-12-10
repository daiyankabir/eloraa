'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, Controller } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Loader2, User, Lock, Bell } from 'lucide-react'
import { validateBangladeshPhone } from '@/lib/utils'
import { signOut } from 'next-auth/react'

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().min(11, 'Enter valid Bangladesh phone number').refine(validateBangladeshPhone, 'Invalid Bangladesh phone format (01XXXXXXXXX)'),
})

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
})

type ProfileFormData = z.infer<typeof profileSchema>
type PasswordFormData = z.infer<typeof passwordSchema>

export default function ProfilePage() {
  const router = useRouter()
  const { data: session, update } = useSession()
  const [profileErrors, setProfileErrors] = useState<Record<string, string>>({})
  const [passwordErrors, setPasswordErrors] = useState<Record<string, string>>({})
  const [profileLoading, setProfileLoading] = useState(false)
  const [passwordLoading, setPasswordLoading] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  const profileForm = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: session?.user?.name || '',
      phone: '',
    },
  })

  const passwordForm = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  })

  useEffect(() => {
    if (session?.user) {
      profileForm.setValue('name', session.user.name || '')
      // Phone would come from user metadata or separate fetch
    }
  }, [session, profileForm])

  const handleProfileSubmit = async (data: ProfileFormData) => {
    setProfileErrors({})
    setProfileLoading(true)
    setSuccessMessage('')

    try {
      const res = await fetch('/api/account/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!res.ok) {
        const error = await res.json()
        if (error.fieldErrors) setProfileErrors(error.fieldErrors)
        throw new Error(error.message || 'Failed to update profile')
      }

      await update()
      setSuccessMessage('Profile updated successfully!')
    } catch (error) {
      if (!profileErrors.general) {
        setProfileErrors({ general: error instanceof Error ? error.message : 'Failed to update profile' })
      }
    } finally {
      setProfileLoading(false)
    }
  }

  const handlePasswordSubmit = async (data: PasswordFormData) => {
    setPasswordErrors({})
    setPasswordLoading(true)
    setSuccessMessage('')

    try {
      const res = await fetch('/api/account/password', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!res.ok) {
        const error = await res.json()
        if (error.fieldErrors) setPasswordErrors(error.fieldErrors)
        throw new Error(error.message || 'Failed to change password')
      }

      setSuccessMessage('Password changed successfully!')
      passwordForm.reset()
    } catch (error) {
      if (!passwordErrors.general) {
        setPasswordErrors({ general: error instanceof Error ? error.message : 'Failed to change password' })
      }
    } finally {
      setPasswordLoading(false)
    }
  }

  const handleSignOut = async () => {
    await signOut({ callbackUrl: '/' })
  }

  if (!session?.user) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center py-12">
            <p className="text-muted-foreground mb-4">Please sign in to access your profile.</p>
            <Button asChild>
              <a href="/account/login">Sign In</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-muted/30 py-8 px-4">
      <div className="container mx-auto max-w-2xl">
        <div className="mb-6">
          <h1 className="font-display text-2xl lg:text-3xl font-semibold">My Account</h1>
          <p className="text-muted-foreground mt-1">Manage your profile and settings</p>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Welcome, {session.user.name || 'Customer'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">{session.user.email}</p>
          </CardContent>
        </Card>

        {successMessage && (
          <div className="mb-6 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-900 dark:border-green-900 dark:bg-green-950/40 dark:text-green-100" role="alert">
            {successMessage}
          </div>
        )}

        <Tabs defaultValue="profile" className="space-y-4">
          <TabsList>
            <TabsTrigger value="profile">
              <User className="w-4 h-4 mr-2" />
              Profile
            </TabsTrigger>
            <TabsTrigger value="password">
              <Lock className="w-4 h-4 mr-2" />
              Password
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profile">
            <form onSubmit={profileForm.handleSubmit(handleProfileSubmit)} className="space-y-4">
              {profileErrors.general && (
                <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm" role="alert">
                  {profileErrors.general}
                </div>
              )}

              <Controller
                name="name"
                control={profileForm.control}
                render={({ field }) => (
                  <Input
                    label="Full Name"
                    placeholder="John Doe"
                    {...field}
                    error={profileErrors.name}
                  />
                )}
              />

              <Controller
                name="phone"
                control={profileForm.control}
                render={({ field }) => (
                  <Input
                    label="Phone Number"
                    placeholder="01XXXXXXXXX"
                    type="tel"
                    {...field}
                    error={profileErrors.phone}
                    helperText="Bangladesh format: 01XXXXXXXXX"
                  />
                )}
              />

              <div className="flex gap-3 pt-4 border-t">
                <Button type="submit" className="flex-1" loading={profileLoading}>
                  {profileLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    'Save Changes'
                  )}
                </Button>
                <Button type="button" variant="outline" onClick={handleSignOut} className="flex-1">
                  Sign Out
                </Button>
              </div>
            </form>
          </TabsContent>

          <TabsContent value="password">
            <form onSubmit={passwordForm.handleSubmit(handlePasswordSubmit)} className="space-y-4">
              {passwordErrors.general && (
                <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm" role="alert">
                  {passwordErrors.general}
                </div>
              )}

              <Controller
                name="currentPassword"
                control={passwordForm.control}
                render={({ field }) => (
                  <Input
                    label="Current Password"
                    type="password"
                    placeholder="••••••••"
                    {...field}
                    error={passwordErrors.currentPassword}
                  />
                )}
              />

              <Controller
                name="newPassword"
                control={passwordForm.control}
                render={({ field }) => (
                  <Input
                    label="New Password"
                    type="password"
                    placeholder="••••••••"
                    {...field}
                    error={passwordErrors.newPassword}
                    helperText="Minimum 8 characters"
                  />
                )}
              />

              <Controller
                name="confirmPassword"
                control={passwordForm.control}
                render={({ field }) => (
                  <Input
                    label="Confirm New Password"
                    type="password"
                    placeholder="••••••••"
                    {...field}
                    error={passwordErrors.confirmPassword}
                  />
                )}
              />

              <Button type="submit" className="w-full" loading={passwordLoading}>
                {passwordLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Changing Password...
                  </>
                ) : (
                  'Change Password'
                )}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}