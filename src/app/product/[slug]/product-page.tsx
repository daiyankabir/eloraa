import { notFound } from 'next/navigation'
import { getProductBySlug } from '@/lib/products'
import { SITE_URL, serializeJsonLd } from '@/lib/seo'
import { ProductDetail } from './product-detail'
import { getStoreSettings } from '@/lib/settings'

interface ProductPageProps {
  params: Promise<{ slug: string }>
}

export async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params
  const storeSettings = await getStoreSettings()
  const includePricing = storeSettings.mode === 'ECOMMERCE'
  const product = await getProductBySlug(slug, includePricing)

  if (!product || !['PUBLISHED', 'UNAVAILABLE'].includes(product.status)) {
    notFound()
  }

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description:
      product.description ||
      `Shop ${product.name} from Eloraa, bringing German skincare and beauty products to Bangladesh.`,
    ...(product.images.length > 0
      ? { image: product.images.map((image) => image.url) }
      : {}),
    ...(product.brand
      ? { brand: { '@type': 'Brand', name: product.brand } }
      : {}),
    category: product.category.name,
    ...(includePricing && product.priceBDT !== undefined
      ? {
          offers: {
            '@type': 'Offer',
            url: new URL(`/product/${product.slug}`, SITE_URL).href,
            priceCurrency: 'BDT',
            price: product.priceBDT.toString(),
            availability:
              product.status === 'UNAVAILABLE'
                ? 'https://schema.org/OutOfStock'
                : 'https://schema.org/PreOrder',
          },
        }
      : {}),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(productJsonLd) }}
      />
      <ProductDetail
        product={product}
        storeMode={storeSettings.mode}
        messengerPageUsername={storeSettings.messengerPageUsername}
        productUrl={new URL(`/product/${product.slug}`, SITE_URL).href}
      />
    </>
  )
}
