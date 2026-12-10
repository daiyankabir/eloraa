import { createPageMetadata, serializeJsonLd } from '@/lib/seo'

describe('SEO helpers', () => {
  it('creates canonical and social metadata for a public page', () => {
    const metadata = createPageMetadata({
      title: 'Shop',
      description: 'Browse skincare products.',
      pathname: '/shop',
    })

    expect(metadata.alternates?.canonical).toBe('/shop')
    expect(metadata.openGraph).toMatchObject({
      title: 'Shop',
      description: 'Browse skincare products.',
      url: '/shop',
    })
    expect(metadata.twitter).toMatchObject({
      card: 'summary_large_image',
      title: 'Shop',
    })
  })

  it('escapes less-than characters before embedding JSON-LD', () => {
    expect(serializeJsonLd({ name: '</script>' })).toBe(
      '{"name":"\\u003c/script>"}'
    )
  })
})
