'use client'

import { useState } from 'react'
import {
  createMessengerProductLink,
  createMessengerProductMessage,
  type MessengerProductInquiry,
} from '@/lib/messenger'

export function MessengerOrderLink({
  pageUsername,
  product,
  className,
}: {
  pageUsername: string
  product: MessengerProductInquiry
  className: string
}) {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle')
  const message = createMessengerProductMessage(product)

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(message)
      setCopyStatus('copied')
    } catch (error) {
      console.error('Failed to copy Messenger product message:', error)
      setCopyStatus('failed')
    }
  }

  return (
    <>
      <a
        href={createMessengerProductLink(pageUsername, product)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => void copyMessage()}
        className={className}
      >
        Message for Price
      </a>
      {copyStatus === 'copied' && (
        <p role="status" className="mt-2 text-sm text-muted-foreground">
          Product message copied. Paste it into the Messenger conversation.
        </p>
      )}
      {copyStatus === 'failed' && (
        <p role="status" className="mt-2 text-sm text-muted-foreground">
          Messenger opened. Copy this message into the conversation: {message}
        </p>
      )}
    </>
  )
}
