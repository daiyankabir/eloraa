import { Metadata } from 'next'
import ContactPage from './contact-page'

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Get in touch with Eloraa customer support.',
}

export default function Page() {
  return <ContactPage />
}