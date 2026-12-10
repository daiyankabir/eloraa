import { RefundPolicyPage } from './refund-policy-page'
import { createPageMetadata } from '@/lib/seo'

export const metadata = createPageMetadata({
  title: 'Refund Policy',
  description:
    "Review Eloraa's refund, return, and cancellation policy for skincare and beauty orders in Bangladesh.",
  pathname: '/refund-policy',
})

export default function Page() {
  return <RefundPolicyPage />
}