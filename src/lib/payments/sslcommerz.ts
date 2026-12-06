import { PaymentProvider } from './types'
import { Order, Payment, PaymentMethodStatus } from '@prisma/client'
import { formatBDT } from '@/lib/utils'

/**
 * SSLCommerz Payment Provider (Placeholder)
 * 
 * TODO: Implement when SSLCommerz credentials are available
 * 
 * Required environment variables:
 * - SSLCOMMERZ_STORE_ID
 * - SSLCOMMERZ_STORE_PASSWORD
 * - SSLCOMMERZ_SANDBOX (true/false)
 * - SSLCOMMERZ_SUCCESS_URL
 * - SSLCOMMERZ_FAIL_URL
 * - SSLCOMMERZ_CANCEL_URL
 * - SSLCOMMERZ_IPN_URL
 */

export const SSLCommerzPaymentProvider: PaymentProvider = {
  id: 'sslcommerz',
  name: 'Online Payment (bKash, Nagad, Cards via SSLCommerz)',
  description: 'Pay online via SSLCommerz gateway - supports bKash, Nagad, cards, and bank transfers',
  enabled: false, // Disabled until configured

  async createPayment(params) {
    // TODO: Implement SSLCommerz session creation
    // 1. Call SSLCommerz init API with order details
    // 2. Get session key and redirect URL
    // 3. Return redirect URL to customer
    
    throw new Error('SSLCommerz not yet configured. Please contact support.')
  },

  async verifyPayment(params) {
    // TODO: Implement validation API call
    // 1. Call SSLCommerz validation API with val_id
    // 2. Verify amount, currency, status
    // 3. Return verification result
    
    throw new Error('SSLCommerz not yet configured. Please contact support.')
  },

  async handleWebhook(params) {
    // TODO: Implement IPN (Instant Payment Notification) handling
    // 1. Verify IPN signature
    // 2. Call validation API to confirm
    // 3. Update order payment status
    // 4. Return success response to SSLCommerz
    
    return {
      success: false,
      error: 'SSLCommerz webhook not yet implemented',
    }
  },

  getInstructions(params) {
    return `
Online Payment via SSLCommerz (Coming Soon)

This payment option will allow you to pay securely online using:
- bKash
- Nagad
- Credit/Debit Cards
- Bank Transfers

Please use Manual bKash/Nagad payment for now.
    `.trim()
  },
}

export function isSSLCommerzConfigured(): boolean {
  return !!(
    process.env.SSLCOMMERZ_STORE_ID &&
    process.env.SSLCOMMERZ_STORE_PASSWORD &&
    process.env.SSLCOMMERZ_SANDBOX
  )
}