import { Order, Payment, PaymentMethodStatus } from '@prisma/client'

export interface PaymentProvider {
  id: string
  name: string
  description: string
  enabled: boolean
  
  // Create a payment intent/redirect URL
  createPayment(params: CreatePaymentParams): Promise<CreatePaymentResult>
  
  // Verify a payment (for manual verification or webhook)
  verifyPayment(params: VerifyPaymentParams): Promise<VerifyPaymentResult>
  
  // Handle webhook from payment gateway
  handleWebhook(params: WebhookParams): Promise<WebhookResult>
  
  // Get payment instructions for customer
  getInstructions(params: InstructionParams): string
}

export interface CreatePaymentParams {
  order: Order
  amount: number
  currency: 'BDT'
  returnUrl: string
  cancelUrl: string
  metadata?: Record<string, string>
  bkashNumber?: string
  nagadNumber?: string
}

export interface CreatePaymentResult {
  success: boolean
  paymentUrl?: string
  paymentId?: string
  providerData?: Record<string, any>
  error?: string
}

export interface VerifyPaymentParams {
  order: Order
  payment: Payment
  providerData?: Record<string, any>
}

export interface VerifyPaymentResult {
  success: boolean
  status: PaymentMethodStatus
  amountVerified?: number
  providerTransactionId?: string
  error?: string
}

export interface WebhookParams {
  payload: any
  headers: Record<string, string>
}

export interface WebhookResult {
  success: boolean
  orderId?: string
  paymentId?: string
  status?: PaymentMethodStatus
  amount?: number
  providerTransactionId?: string
  error?: string
}

export interface InstructionParams {
  order: Order
  amount: number
  providerData?: Record<string, any>
  bkashNumber?: string
  nagadNumber?: string
}

export interface PaymentOptionConfig {
  key: string
  label: string
  enabled: boolean
  depositPercent: number
  providerId: string
}