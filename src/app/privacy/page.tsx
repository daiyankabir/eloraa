import { Metadata } from 'next'
import { PrivacyPage } from './privacy-page'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Eloraa privacy policy - how we collect, use, and protect your data.',
}

export default function Page() {
  return <PrivacyPage />
}