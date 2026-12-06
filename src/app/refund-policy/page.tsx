import { Metadata } from 'next'
import { RefundPolicyPage } from './refund-policy-page'

export const metadata: Metadata = {
  title: 'Refund Policy',
  description: 'Eloraa refund and cancellation policy for pre-order products.',
}

export default function Page() {
  return <RefundPolicyPage />
}