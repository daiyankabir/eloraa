import { PrismaClient, Role, ProductStatus, PaymentStatus, OrderStatus, PaymentMethodStatus, MessageStatus } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting seed...')

  // 1. Create admin user
  const adminEmail = process.env.ADMIN_SEED_EMAIL || 'admin@eloraa.com'
  const adminPassword = process.env.ADMIN_SEED_PASSWORD || 'change-me-immediately'
  const passwordHash = await bcrypt.hash(adminPassword, 12)

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: 'Admin',
      passwordHash,
      role: Role.ADMIN,
    },
  })
  console.log('✅ Admin user created:', admin.email)

  // 2. Create categories
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { slug: 'cleansers' },
      update: {},
      create: { name: 'Cleansers', slug: 'cleansers' },
    }),
    prisma.category.upsert({
      where: { slug: 'moisturizers' },
      update: {},
      create: { name: 'Moisturizers', slug: 'moisturizers' },
    }),
    prisma.category.upsert({
      where: { slug: 'sunscreen' },
      update: {},
      create: { name: 'Sunscreen', slug: 'sunscreen' },
    }),
  ])
  console.log('✅ Categories created')

  // 3. Create sample products with placeholder images
  const placeholderImages = [
    'https://res.cloudinary.com/demo/image/upload/v1/products/cleanser-1.jpg',
    'https://res.cloudinary.com/demo/image/upload/v1/products/cleanser-2.jpg',
    'https://res.cloudinary.com/demo/image/upload/v1/products/moisturizer-1.jpg',
    'https://res.cloudinary.com/demo/image/upload/v1/products/moisturizer-2.jpg',
    'https://res.cloudinary.com/demo/image/upload/v1/products/sunscreen-1.jpg',
    'https://res.cloudinary.com/demo/image/upload/v1/products/sunscreen-2.jpg',
  ]

  const productsData = [
    {
      name: 'Balea Med Ultra Sensitive Wash Gel',
      slug: 'balea-med-ultra-sensitive-wash-gel',
      description: 'Gentle cleansing gel for sensitive skin. Free from fragrance, colorants, and preservatives. Dermatologically tested.',
      brand: 'Balea',
      categoryId: categories[0].id,
      priceBDT: 850,
      compareAtPriceBDT: 950,
      weightGrams: 150,
      expiryNote: '12 months after opening',
      status: ProductStatus.PUBLISHED,
    },
    {
      name: 'Balea Med Ultra Sensitive Face Cream',
      slug: 'balea-med-ultra-sensitive-face-cream',
      description: 'Fragrance-free face cream for sensitive and allergy-prone skin. With panthenol and glycerin.',
      brand: 'Balea',
      categoryId: categories[1].id,
      priceBDT: 1200,
      compareAtPriceBDT: 1350,
      weightGrams: 50,
      expiryNote: '12 months after opening',
      status: ProductStatus.PUBLISHED,
    },
    {
      name: 'Balea Beauty Effect Power C Vitamin Cream',
      slug: 'balea-beauty-effect-power-c-vitamin-cream',
      description: 'Vitamin C day cream for a radiant complexion. With SPF 15. Reduces pigment spots.',
      brand: 'Balea',
      categoryId: categories[1].id,
      priceBDT: 1450,
      compareAtPriceBDT: 1600,
      weightGrams: 50,
      expiryNote: '6 months after opening',
      status: ProductStatus.PUBLISHED,
    },
    {
      name: 'Balea Med Sun Cream SPF 50+',
      slug: 'balea-med-sun-cream-spf-50',
      description: 'High protection sun cream for sensitive skin. Water resistant. Free from fragrance and octocrylene.',
      brand: 'Balea',
      categoryId: categories[2].id,
      priceBDT: 1800,
      compareAtPriceBDT: 2000,
      weightGrams: 100,
      expiryNote: '12 months after opening',
      status: ProductStatus.PUBLISHED,
    },
    {
      name: 'Balea Aqua Gel Cream',
      slug: 'balea-aqua-gel-cream',
      description: 'Lightweight gel cream with hyaluronic acid for intense hydration. Suitable for oily and combination skin.',
      brand: 'Balea',
      categoryId: categories[1].id,
      priceBDT: 950,
      weightGrams: 50,
      expiryNote: '12 months after opening',
      status: ProductStatus.PUBLISHED,
    },
    {
      name: 'Balea Med Cleansing Milk',
      slug: 'balea-med-cleansing-milk',
      description: 'Mild cleansing milk for dry and sensitive skin. With almond oil and panthenol.',
      brand: 'Balea',
      categoryId: categories[0].id,
      priceBDT: 750,
      compareAtPriceBDT: 850,
      weightGrams: 200,
      expiryNote: '12 months after opening',
      status: ProductStatus.DRAFT,
    },
  ]

  const products = []
  for (let i = 0; i < productsData.length; i++) {
    const product = await prisma.product.upsert({
      where: { slug: productsData[i].slug },
      update: {},
      create: productsData[i],
    })
    products.push(product)

    // Add product images
    await prisma.productImage.create({
      data: {
        productId: product.id,
        url: placeholderImages[i % placeholderImages.length],
        sortOrder: 0,
      },
    })
  }
  console.log('✅ Products created')

  // 4. Create active preorder batch
  const now = new Date()
  const openDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) // 1 week ago
  const closeDate = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000) // 2 weeks from now

  const batch = await prisma.preorderBatch.upsert({
    where: { id: 'initial-batch' },
    update: {},
    create: {
      id: 'initial-batch',
      name: 'Spring Collection 2024',
      openDate,
      closeDate,
      estimatedDeliveryText: 'Estimated delivery: Late May 2024',
      isActive: true,
    },
  })
  console.log('✅ Preorder batch created')

  // 5. Add products to batch
  for (const product of products.filter(p => p.status === ProductStatus.PUBLISHED)) {
    await prisma.batchProduct.upsert({
      where: {
        batchId_productId: {
          batchId: batch.id,
          productId: product.id,
        },
      },
      update: {},
      create: {
        batchId: batch.id,
        productId: product.id,
        maxQuantity: 100,
      },
    })
  }
  console.log('✅ Batch products linked')

  // 6. Create brand settings
  const settings = [
    {
      key: 'brand',
      value: {
        name: 'Eloraa',
        tagline: 'German skin care, delivered to Bangladesh',
        logoUrl: '',
      },
    },
    {
      key: 'contact',
      value: {
        phone: '+880 1XXXXXXXXX',
        whatsapp: '+880 1XXXXXXXXX',
      },
    },
    {
      key: 'payment',
      value: {
        bkashNumber: '01XXXXXXXXX',
        nagadNumber: '01XXXXXXXXX',
        deliveryFee: {
          type: 'flat',
          amount: 120,
          freeAbove: 3000,
        },
        options: {
          FULL_PAYMENT: { label: 'Full Payment (100% now)', enabled: true, depositPercent: 100 },
          HALF_PAYMENT: { label: 'Half Payment (50% now, 50% before delivery)', enabled: false, depositPercent: 50 },
          TWENTY_PERCENT: { label: '20% Now, 80% Before Delivery', enabled: false, depositPercent: 20 },
          CASH_ON_DELIVERY: { label: 'Cash on Delivery (0% now)', enabled: false, depositPercent: 0 },
        },
        onlinePaymentEnabled: false,
      },
    },
    {
      key: 'seo',
      value: {
        siteName: 'Eloraa',
        description: 'German skin care products delivered to Bangladesh via pre-order.',
        ogImage: '',
      },
    },
  ]

  for (const setting of settings) {
    await prisma.setting.upsert({
      where: { key: setting.key },
      update: { value: setting.value },
      create: setting,
    })
  }
  console.log('✅ Settings created')

  console.log('🎉 Seed completed successfully!')
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })