/** @jest-environment jsdom */

import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MessengerOrderLink } from '@/components/messenger-order-link'

describe('Messenger order link', () => {
  it('opens the Page link and copies the product-specific message', async () => {
    const writeText = jest.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    })

    render(
      <MessengerOrderLink
        pageUsername="61597057358846"
        product={{
          id: 'product-1',
          name: 'Balea Med Wash Gel',
          url: 'https://eloraa.com/product/balea-med-wash-gel',
        }}
        className="button"
      />
    )

    const link = screen.getByRole('link', { name: 'Message for Price' })
    expect(link.getAttribute('href')).toContain('https://m.me/61597057358846')
    expect(link.getAttribute('target')).not.toBe('_blank')
    link.addEventListener('click', event => event.preventDefault())
    fireEvent.click(link)

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith(
        'Hello! I am interested in Balea Med Wash Gel (Product ID: product-1). Could you please tell me the price and ordering details? Product URL: https://eloraa.com/product/balea-med-wash-gel'
      )
      expect(screen.getByRole('status').textContent).toContain('Product message copied')
    })
  })
})
