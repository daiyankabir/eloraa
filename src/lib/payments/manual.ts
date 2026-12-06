import { PaymentProvider } from './types'
import { Order, Payment, PaymentMethodStatus } from '@prisma/client'
import { formatBDT } from '@/lib/utils'

export const ManualPaymentProvider: PaymentProvider = {
  id: 'manual_bkash_nagad',
  name: 'Manual bKash/Nagad',
  description: 'Customer sends money via bKash/Nagad, then submits TrxID for verification',
  enabled: true,

  async createPayment(params) {
    // For manual payments, we don't redirect - we just show instructions
    return {
      success: true,
      providerData: {
        bkashNumber: params.bkashNumber || process.env.BKASH_NUMBER,
        nagadNumber: params.nagadNumber || process.env.NAGAD_NUMBER,
        amount: params.amount,
        reference: params.order.orderNumber,
      },
    }
  },

  async verifyPayment(params) {
    const { order, payment } = params
    
    // In manual verification, admin checks TrxID in admin panel
    // This function would be called after admin verifies
    // For now, just return success - actual verification happens in admin panel
    
    return {
      success: true,
      status: 'VERIFIED',
      amountVerified: payment.amountBDT,
      providerTransactionId: payment.gatewayTransactionId || undefined,
    }
  },

  async handleWebhook(params) {
    // No webhook for manual payments
    return {
      success: false,
      error: 'Manual payments do not support webhooks',
    }
  },

  getInstructions(params) {
    const { order, amount, bkashNumber, nagadNumber } = params
    const reference = order.orderNumber

    return `
Payment Instructions for Order ${reference}

Amount to pay: ${formatBDT(amount)}

bKash Number: ${bkashNumber || process.env.BKASH_NUMBER}
Nagad Number: ${nagadNumber || process.env.NAGAD_NUMBER}

Reference: ${reference}

Steps:
1. Send exactly ${formatBDT(amount)} to either number above via bKash or Nagad
2. Use the order number (${reference}) as the reference/payment note
3. After payment, you will receive a Transaction ID (TrxID) from bKash/Nagad
4. Go to the payment verification page and enter:
   - Your sender phone number
   - The TrxID from the SMS confirmation

Important:
- Double-check the amount before sending
- Keep the SMS confirmation for your records
- Payment verification typically takes 1-2 business hours
- If you enter wrong TrxID, your payment will be rejected
    `.trim()
  },
}

// Remaining balance payment provider (for partial payments)
export const ManualBalancePaymentProvider: PaymentProvider = {
  id: 'manual_balance',
  name: 'Manual Balance Payment',
  description: 'Pay remaining balance via bKash/Nagad',
  enabled: true,

  async createPayment(params) {
    return {
      success: true,
      providerData: {
        bkashNumber: params.bkashNumber || process.env.BKASH_NUMBER,
        nagadNumber: params.nagadNumber || process.env.NAGAD_NUMBER,
        amount: params.amount,
        reference: `${params.order.orderNumber}-BALANCE`,
      },
    }
  },

  async verifyPayment(params) {
    return {
      success: true,
      status: 'VERIFIED',
      amountVerified: params.payment.amountBDT,
      providerTransactionId: params.payment.gatewayTransactionId || undefined,
    }
  },

  async handleWebhook(params) {
    return {
      success: false,
      error: 'Manual payments do not support webhooks',
    }
  },

  getInstructions(params) {
    const { order, amount, bkashNumber, nagadNumber } = params
    const reference = `${order.orderNumber}-BALANCE`

    return `
Pay Remaining Balance for Order ${order.orderNumber}

Amount to pay: ${formatBDT(amount)}

bKash Number: ${bkashNumber || process.env.BKASH_NUMBER}
Nagad Number: ${nagadNumber || process.env.NAGAD_NUMBER}

Reference: ${reference}

Steps:
1. Send exactly ${formatBDT(amount)} to either number above via bKash or Nagad
2. Use the reference (${reference}) as the payment note
3. After payment, you will receive a Transaction ID (TrxID) from bKash/Nagad
4. Go to the payment verification page and enter:
   - Your sender phone number
   - The TrxID from the SMS confirmation

Important:
- This is for the REMAINING BALANCE only
- Double-check the amount before sending
- Payment verification typically takes 1-2 business hours
    `.trim()
  },
}

export function getPaymentProviders(): Map<string, PaymentProvider> {
  const providers = new Map<string, PaymentProvider>()
  providers.set(ManualPaymentProvider.id, ManualPaymentProvider)
  providers.set(ManualBalancePaymentProvider.id, ManualBalancePaymentProvider)
  // SSLCommerz placeholder will be added later
  return providers
}

export function getPaymentProvider(providerId: string): PaymentProvider | undefined {
  return getPaymentProviders().get(providerId)
}