'use client'

import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import { OrderConfirmationPage } from './order-confirmation'

interface OrderPageProps {
  params: Promise<{ id: string }>
}

export default async function OrderPage({ params }: OrderPageProps) {
  const { id } = await params

  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <OrderConfirmationPage orderNumber={id} />
    </Suspense>
  )
}