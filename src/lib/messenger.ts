export const DEFAULT_MESSENGER_PAGE_USERNAME = '61597057358846'

export type MessengerProductInquiry = {
  id: string
  name: string
  url: string
}

export function createMessengerProductMessage(product: MessengerProductInquiry) {
  return `Hello! I am interested in ${product.name} (Product ID: ${product.id}). Could you please tell me the price and ordering details? Product URL: ${product.url}`
}

export function createMessengerProductLink(
  pageUsername: string,
  product: MessengerProductInquiry
) {
  const url = new URL(`https://m.me/${encodeURIComponent(pageUsername)}`)
  url.searchParams.set('ref', createMessengerProductMessage(product))
  return url.href
}
