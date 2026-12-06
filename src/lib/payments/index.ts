export * from './types'
export * from './manual'
export * from './sslcommerz'

import { PaymentProvider } from './types'
import { ManualPaymentProvider, ManualBalancePaymentProvider, getPaymentProviders as getManualProviders } from './manual'
import { SSLCommerzPaymentProvider, isSSLCommerzConfigured } from './sslcommerz'

export function getAllPaymentProviders(): Map<string, PaymentProvider> {
  const providers = getManualProviders()
  
  // Add SSLCommerz if configured
  if (isSSLCommerzConfigured()) {
    providers.set(SSLCommerzPaymentProvider.id, SSLCommerzPaymentProvider)
  }
  
  return providers
}

export function getEnabledPaymentProviders(): Map<string, PaymentProvider> {
  const all = getAllPaymentProviders()
  const enabled = new Map<string, PaymentProvider>()
  
  for (const [id, provider] of all) {
    if (provider.enabled) {
      enabled.set(id, provider)
    }
  }
  
  return enabled
}

export function getPaymentProvider(providerId: string): PaymentProvider | undefined {
  return getAllPaymentProviders().get(providerId)
}

export function getPaymentProviderForOption(optionKey: string): PaymentProvider | undefined {
  // Map payment options to providers
  const optionProviderMap: Record<string, string> = {
    FULL_PAYMENT: 'manual_bkash_nagad',
    HALF_PAYMENT: 'manual_bkash_nagad',
    TWENTY_PERCENT: 'manual_bkash_nagad',
    CASH_ON_DELIVERY: 'manual_bkash_nagad', // Could be separate in future
  }
  
  const providerId = optionProviderMap[optionKey]
  if (!providerId) return undefined
  
  return getPaymentProvider(providerId)
}

export function getBalancePaymentProvider(): PaymentProvider {
  // For paying remaining balance, use manual balance provider
  const providers = getAllPaymentProviders()
  return providers.get('manual_balance') || providers.get('manual_bkash_nagad')!
}