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
  const categoryRecords = [
    { name: 'Cleansers', slug: 'cleansers' },
    { name: 'Moisturizers', slug: 'moisturizers' },
    { name: 'Serums & Treatments', slug: 'serums-treatments' },
    { name: 'Sunscreen', slug: 'sunscreen' },
    { name: 'Lip Care', slug: 'lip-care' },
    { name: 'Body Care', slug: 'body-care' },
    { name: 'Masks', slug: 'masks' },
    { name: 'Micellar Water', slug: 'micellar-water' },
  ]

  const categories = await Promise.all(
    categoryRecords.map((category) =>
      prisma.category.upsert({
        where: { slug: category.slug },
        update: { name: category.name },
        create: category,
      })
    )
  )
  const categoriesBySlug = Object.fromEntries(categories.map((category) => [category.slug, category]))

  console.log('✅ Categories created')

  const productsData = [
    {
      name: 'Balea Vitamin C Serum (30ml)',
      slug: 'balea-vitamin-c-serum-30ml',
      description: 'A brightening daily serum that evens out skin tone, boosts natural radiance, and helps protect skin against tired, dull looks.',
      brand: 'Balea',
      categoryId: categoriesBySlug['serums-treatments'].id,
      priceBDT: 1200,
      compareAtPriceBDT: 1500,
      weightGrams: 30,
      status: ProductStatus.PUBLISHED,
    },
    {
      name: 'Balea Zink Cream (50ml)',
      slug: 'balea-zink-cream-50ml',
      description: 'A soothing and protective cream with zinc that helps calm irritated skin, dry patches, and blemishes.',
      brand: 'Balea',
      categoryId: categoriesBySlug.moisturizers.id,
      priceBDT: 700,
      compareAtPriceBDT: 800,
      weightGrams: 50,
      status: ProductStatus.PUBLISHED,
    },
    {
      name: 'Balea Pump and Glow Serum (30ml)',
      slug: 'balea-pump-and-glow-serum-30ml',
      description: 'A hydrating facial serum with hyaluronic acid and niacinamide that refreshes tired skin, smooths fine lines, and gives a healthy glow.',
      brand: 'Balea',
      categoryId: categoriesBySlug['serums-treatments'].id,
      priceBDT: 1400,
      compareAtPriceBDT: 1600,
      weightGrams: 30,
      status: ProductStatus.PUBLISHED,
    },
    {
      name: 'Balea Sensitive Lip Balm (2 pack)',
      slug: 'balea-sensitive-lip-balm-2-pack',
      description: 'A gentle, fragrance-free lip balm duo that deeply moisturizes and protects dry, chapped lips.',
      brand: 'Balea',
      categoryId: categoriesBySlug['lip-care'].id,
      priceBDT: 350,
      compareAtPriceBDT: 450,
      status: ProductStatus.PUBLISHED,
    },
    {
      name: 'Balea Med Face Cream (50ml)',
      slug: 'balea-med-face-cream-50ml',
      description: 'A mild, fragrance-free daily moisturizer specially made for sensitive skin to keep it hydrated and calm.',
      brand: 'Balea',
      categoryId: categoriesBySlug.moisturizers.id,
      priceBDT: 750,
      compareAtPriceBDT: 850,
      weightGrams: 50,
      status: ProductStatus.PUBLISHED,
    },
    {
      name: 'Balea Skin Barrier Repair Cream (50ml)',
      slug: 'balea-skin-barrier-repair-cream-50ml',
      description: 'A rich, fragrance-free cream with ceramides and panthenol that strengthens the skin’s natural barrier and locks in moisture.',
      brand: 'Balea',
      categoryId: categoriesBySlug.moisturizers.id,
      priceBDT: 1200,
      compareAtPriceBDT: 1400,
      weightGrams: 50,
      status: ProductStatus.PUBLISHED,
    },
    { name: 'Balea Akut Cream (50ml)', slug: 'balea-akut-cream-50ml', description: 'An intensive rescue cream with 7% urea and panthenol that gives immediate moisture and relief to very dry, tight, or irritated skin.', brand: 'Balea', categoryId: categoriesBySlug.moisturizers.id, priceBDT: 1350, compareAtPriceBDT: 1500, weightGrams: 50, status: ProductStatus.PUBLISHED },
    { name: 'Balea Body Cream (500ml)', slug: 'balea-body-cream-500ml', description: 'A rich, nourishing all-over body cream that absorbs well to leave dry skin feeling soft and smooth all day.', brand: 'Balea', categoryId: categoriesBySlug['body-care'].id, priceBDT: 1599, compareAtPriceBDT: 1800, weightGrams: 500, status: ProductStatus.PUBLISHED },
    { name: 'Balea Facewash (150ml)', slug: 'balea-facewash-150ml', description: 'A gentle daily facial cleanser that removes dirt, oil, and makeup without drying out the skin.', brand: 'Balea', categoryId: categoriesBySlug.cleansers.id, priceBDT: 800, compareAtPriceBDT: 950, weightGrams: 150, status: ProductStatus.PUBLISHED },
    { name: 'Balea Korean Sunscreen', slug: 'balea-korean-sunscreen', description: 'An ultra-lightweight SPF 50 face fluid inspired by Korean skincare that protects against UV rays while hydrating with hyaluronic acid and rice ferment.', brand: 'Balea', categoryId: categoriesBySlug.sunscreen.id, priceBDT: 1400, compareAtPriceBDT: 1700, status: ProductStatus.PUBLISHED },
    { name: 'CeraVe Cleanser (473ml)', slug: 'cerave-cleanser-473ml', description: 'A gentle, non-irritating daily face and body wash with ceramides that removes dirt and oil while protecting the skin’s natural moisture barrier.', brand: 'CeraVe', categoryId: categoriesBySlug.cleansers.id, priceBDT: 3000, compareAtPriceBDT: 3650, weightGrams: 473, status: ProductStatus.PUBLISHED },
    { name: 'CeraVe Cleanser (236ml)', slug: 'cerave-cleanser-236ml', description: 'A gentle, non-irritating daily face and body wash with ceramides that removes dirt and oil while protecting the skin’s natural moisture barrier.', brand: 'CeraVe', categoryId: categoriesBySlug.cleansers.id, priceBDT: 2250, compareAtPriceBDT: 2700, weightGrams: 236, status: ProductStatus.PUBLISHED },
    { name: 'CeraVe Lotion (473ml)', slug: 'cerave-lotion-473ml', description: 'A lightweight, oil-free daily moisturizer for face and body that provides 24-hour hydration without clogging pores.', brand: 'CeraVe', categoryId: categoriesBySlug.moisturizers.id, priceBDT: 3500, compareAtPriceBDT: 3850, weightGrams: 473, status: ProductStatus.PUBLISHED },
    { name: 'CeraVe Lotion (236ml)', slug: 'cerave-lotion-236ml', description: 'A lightweight, oil-free daily moisturizer for face and body that provides 24-hour hydration without clogging pores.', brand: 'CeraVe', categoryId: categoriesBySlug.moisturizers.id, priceBDT: 2250, compareAtPriceBDT: 2700, weightGrams: 236, status: ProductStatus.PUBLISHED },
    { name: 'CeraVe Cream (340g)', slug: 'cerave-cream-340g', description: 'A rich, non-greasy moisturizing cream with three essential ceramides and hyaluronic acid that deeply hydrates and restores dry to very dry skin.', brand: 'CeraVe', categoryId: categoriesBySlug.moisturizers.id, priceBDT: 3000, compareAtPriceBDT: 3600, weightGrams: 340, status: ProductStatus.PUBLISHED },
    { name: 'CeraVe Cream (454ml)', slug: 'cerave-cream-454ml', description: 'A rich, non-greasy moisturizing cream with three essential ceramides and hyaluronic acid that deeply hydrates and restores dry to very dry skin.', brand: 'CeraVe', categoryId: categoriesBySlug.moisturizers.id, priceBDT: 3999, compareAtPriceBDT: 4499, weightGrams: 454, status: ProductStatus.PUBLISHED },
    { name: 'CeraVe 50ml', slug: 'cerave-50ml', description: 'A rich, non-greasy moisturizing cream with three essential ceramides and hyaluronic acid that deeply hydrates and restores dry to very dry skin.', brand: 'CeraVe', categoryId: categoriesBySlug.moisturizers.id, priceBDT: 1199, compareAtPriceBDT: 1399, weightGrams: 50, status: ProductStatus.PUBLISHED },
    { name: 'Nivea Soft Cream (200ml)', slug: 'nivea-soft-cream-200ml', description: 'A light, refreshing moisturizing cream enriched with Vitamin E and jojoba oil that absorbs quickly for soft, supple skin.', brand: 'Nivea', categoryId: categoriesBySlug.moisturizers.id, priceBDT: 850, compareAtPriceBDT: 980, weightGrams: 200, status: ProductStatus.PUBLISHED },
    { name: 'Nivea Soft Cream (100ml)', slug: 'nivea-soft-cream-100ml', description: 'A light, refreshing moisturizing cream enriched with Vitamin E and jojoba oil that absorbs quickly for soft, supple skin.', brand: 'Nivea', categoryId: categoriesBySlug.moisturizers.id, priceBDT: 650, compareAtPriceBDT: 750, weightGrams: 100, status: ProductStatus.PUBLISHED },
    { name: 'Nivea Cocoa Cream (400ml)', slug: 'nivea-cocoa-cream-400ml', description: 'A deeply nourishing body cream infused with cocoa butter and Vitamin E that gives long-lasting moisture and a warm, pleasant scent.', brand: 'Nivea', categoryId: categoriesBySlug['body-care'].id, priceBDT: 1950, compareAtPriceBDT: 2200, weightGrams: 400, status: ProductStatus.PUBLISHED },
    { name: 'Garnier Micellar Water (400ml)', slug: 'garnier-micellar-water-400ml', description: 'An all-in-one gentle cleansing water that lifts away makeup, dirt, and excess oil with no harsh rubbing or rinsing needed.', brand: 'Garnier', categoryId: categoriesBySlug['micellar-water'].id, priceBDT: 1750, compareAtPriceBDT: 2000, weightGrams: 400, status: ProductStatus.PUBLISHED },
    { name: 'Garnier Micellar Water (100ml)', slug: 'garnier-micellar-water-100ml', description: 'An all-in-one gentle cleansing water that lifts away makeup, dirt, and excess oil with no harsh rubbing or rinsing needed.', brand: 'Garnier', categoryId: categoriesBySlug['micellar-water'].id, priceBDT: 650, compareAtPriceBDT: 800, weightGrams: 100, status: ProductStatus.PUBLISHED },
    { name: 'The Ordinary Niacinamide (30ml)', slug: 'the-ordinary-niacinamide-30ml', description: 'A lightweight water-based serum that helps reduce blemishes, control excess oil, minimize pores, and brighten uneven skin tone.', brand: 'The Ordinary', categoryId: categoriesBySlug['serums-treatments'].id, priceBDT: 1400, compareAtPriceBDT: 1650, weightGrams: 30, status: ProductStatus.PUBLISHED },
    { name: 'The Ordinary Niacinamide (60ml)', slug: 'the-ordinary-niacinamide-60ml', description: 'A lightweight water-based serum that helps reduce blemishes, control excess oil, minimize pores, and brighten uneven skin tone.', brand: 'The Ordinary', categoryId: categoriesBySlug['serums-treatments'].id, priceBDT: 2100, compareAtPriceBDT: 2650, weightGrams: 60, status: ProductStatus.PUBLISHED },
    { name: 'The Ordinary Glycolic Acid (100ml)', slug: 'the-ordinary-glycolic-acid-100ml', description: 'A gentle exfoliating toner that clears away dead skin cells to smooth rough texture, unclog pores, and boost skin radiance.', brand: 'The Ordinary', categoryId: categoriesBySlug['serums-treatments'].id, priceBDT: 1850, compareAtPriceBDT: 2000, weightGrams: 100, status: ProductStatus.PUBLISHED },
    { name: 'The Ordinary Glycolic Acid (240ml)', slug: 'the-ordinary-glycolic-acid-240ml', description: 'A gentle exfoliating toner that clears away dead skin cells to smooth rough texture, unclog pores, and boost skin radiance.', brand: 'The Ordinary', categoryId: categoriesBySlug['serums-treatments'].id, priceBDT: 2002, weightGrams: 240, status: ProductStatus.PUBLISHED },
    { name: 'The Ordinary Salicylic Acid (30ml)', slug: 'the-ordinary-salicylic-acid-30ml', description: 'A targeted blemish-fighting serum that unclogs pores, clears dead skin, and helps prevent breakouts for clearer-looking skin.', brand: 'The Ordinary', categoryId: categoriesBySlug['serums-treatments'].id, priceBDT: 1700, compareAtPriceBDT: 1950, weightGrams: 30, status: ProductStatus.PUBLISHED },
    { name: 'Vaseline Cocoa Therapy (7g)', slug: 'vaseline-cocoa-therapy-7g', description: 'A pocket-sized lip balm made with Vaseline jelly and cocoa butter to heal and soften dry, dull lips with a light cocoa scent.', brand: 'Vaseline', categoryId: categoriesBySlug['lip-care'].id, priceBDT: 500, compareAtPriceBDT: 700, weightGrams: 7, status: ProductStatus.PUBLISHED },
    { name: 'Vaseline Original (100ml)', slug: 'vaseline-original-100ml', description: 'Pure, triple-purified petroleum jelly that locks in moisture to protect and heal dry, cracked, or chafed skin anywhere on the body.', brand: 'Vaseline', categoryId: categoriesBySlug['body-care'].id, priceBDT: 600, compareAtPriceBDT: 700, weightGrams: 100, status: ProductStatus.PUBLISHED },
    { name: 'Glass Skin Collagen Mask', slug: 'glass-skin-collagen-mask', description: 'A hydrating hydrogel sheet mask packed with collagen, niacinamide, and ceramides that plumps and smooths the skin for a dewy, glass-skin glow.', brand: 'Other', categoryId: categoriesBySlug.masks.id, priceBDT: 450, compareAtPriceBDT: 600, status: ProductStatus.PUBLISHED },
    { name: 'Labello Rose (4.8g)', slug: 'labello-rose-4-8g', description: 'A moisturizing everyday lip balm with rose extract and natural oils that keeps lips soft for 24 hours while leaving a subtle rosy shine.', brand: 'Labello', categoryId: categoriesBySlug['lip-care'].id, priceBDT: 499, compareAtPriceBDT: 599, weightGrams: 5, status: ProductStatus.PUBLISHED },
    { name: 'Mixa Niacinamide', slug: 'mixa-niacinamide', description: 'A nourishing cream with niacinamide and shea butter/glycerin designed to hydrate dry skin, even out skin tone, and reduce dark spots.', brand: 'Mixa', categoryId: categoriesBySlug.moisturizers.id, priceBDT: 2350, compareAtPriceBDT: 2950, status: ProductStatus.PUBLISHED },
    { name: 'Mixa Niacinamide SPF 50 (Small)', slug: 'mixa-niacinamide-spf-50-small', description: 'A protective daily cream with SPF 50, niacinamide, and Vitamin E that moisturizes dry skin, prevents sun-induced dark spots, and leaves no white residue.', brand: 'Mixa', categoryId: categoriesBySlug.sunscreen.id, priceBDT: 1550, compareAtPriceBDT: 1800, weightGrams: 50, status: ProductStatus.PUBLISHED },
  ]

  const productImageUrls: Record<string, string> = {
    'balea-vitamin-c-serum-30ml': 'https://products.dm-static.com/images/f_auto,q_auto,c_fit,h_800,w_800/v1777420804/assets/pas/images/5d6ec125-3d7f-477b-8634-6844276a6eec/balea-gesichtsserum-vitamin-c',
    'balea-zink-cream-50ml': 'https://products.dm-static.com/images/f_auto,q_auto,c_fit,h_800,w_800/v1764977106/assets/pas/images/8a3a90da-9a0c-436b-a3b2-2fd8e65ae132/balea-zinkcreme',
    'balea-pump-and-glow-serum-30ml': 'https://products.dm-static.com/images/f_auto,q_auto,c_fit,h_800,w_800/v1773183475/assets/pas/images/cb6dd89c-b5a6-4422-96c0-1604c6aeb89f/balea-serum-beauty-expert-plump-und-glow',
    'balea-sensitive-lip-balm-2-pack': 'https://products.dm-static.com/images/f_auto,q_auto,c_fit,h_800,w_800/v1776464258/assets/pas/images/8ff6212d-0a32-4a62-ae2d-711f6d53e8fa/balea-lippenpflege-sensitive',
    'balea-med-face-cream-50ml': 'https://products.dm-static.com/images/f_auto,q_auto,c_fit,h_800,w_800/v1780783849/assets/pas/images/9a00916e-2862-4793-9bac-541faaee5270/balea-med-gesichtscreme-ultra-sensitive',
    'balea-skin-barrier-repair-cream-50ml': 'https://products.dm-static.com/images/f_auto,q_auto,c_fit,h_800,w_800/v1796165826/assets/pas/images/31b50271-33fe-4b18-9fb7-08e1d7646427/balea-gesichtscreme-ultra-sensitive-barriereschutzcreme-reisegroesse',
    'balea-akut-cream-50ml': 'https://products.dm-static.com/images/f_auto,q_auto,c_fit,h_800,w_800/v1778969173/assets/pas/images/98c2b7d9-531a-45ee-914d-3483a702cec9/balea-med-intensivcreme-ultra-sensitive-7-prozent-urea-panthenol',
    'balea-body-cream-500ml': 'https://products.dm-static.com/images/f_auto,q_auto,c_fit,h_800,w_800/v1783738850/assets/pas/images/259a60f0-a5ac-4b17-bdb7-611d61b24ec6/balea-bodycreme-sheabutter-und-arganoel',
    'balea-facewash-150ml': 'https://products.dm-static.com/images/f_auto,q_auto,c_fit,h_800,w_800/v1775252871/assets/pas/images/1b80b1ab-7ed6-45eb-a306-6c93b2443273/balea-waschgel-erfrischend',
    'balea-korean-sunscreen': 'https://products.dm-static.com/images/f_auto,q_auto,c_fit,h_800,w_800/v1778282307/assets/pas/images/6a94ac8f-3940-4f64-bd59-0998da6eb489/balea-fluid-beauty-expert-uv-protection-lsf-50',
    'cerave-cleanser-473ml': 'https://www.rossmann.de/media-neu/775/MAM_7758828/MAM_7758828_SHOP_IMAGE_2.0.png?quality=85&auto=webp&width=600&height=600&fit=bounds&format=webp&canvas=600%2C600',
    'cerave-cleanser-236ml': 'https://www.rossmann.de/media-neu/775/MAM_7758828/MAM_7758828_SHOP_IMAGE_2.0.png?quality=85&auto=webp&width=600&height=600&fit=bounds&format=webp&canvas=600%2C600',
    'cerave-lotion-473ml': 'https://products.dm-static.com/images/f_auto,q_auto,c_fit,h_800,w_800/v1794910664/assets/pas/images/f79c51b7-a766-4379-992e-49d07c635050/cerave-cerave-feuchtigkeitslotion',
    'cerave-lotion-236ml': 'https://products.dm-static.com/images/f_auto,q_auto,c_fit,h_800,w_800/v1794910664/assets/pas/images/f79c51b7-a766-4379-992e-49d07c635050/cerave-cerave-feuchtigkeitslotion',
    'cerave-cream-340g': 'https://www.rossmann.de/media-neu/786/MAM_7865712/MAM_7865712_SHOP_IMAGE_2.0.png?quality=85&auto=webp&width=600&height=600&fit=bounds&format=webp&canvas=600%2C600',
    'cerave-cream-454ml': 'https://www.rossmann.de/media-neu/786/MAM_7865712/MAM_7865712_SHOP_IMAGE_2.0.png?quality=85&auto=webp&width=600&height=600&fit=bounds&format=webp&canvas=600%2C600',
    'cerave-50ml': 'https://www.rossmann.de/media-neu/786/MAM_7865712/MAM_7865712_SHOP_IMAGE_2.0.png?quality=85&auto=webp&width=600&height=600&fit=bounds&format=webp&canvas=600%2C600',
    'nivea-soft-cream-200ml': 'https://products.dm-static.com/images/f_auto,q_auto,c_fit,h_800,w_800/v1785796154/assets/pas/images/61e61b24-d728-4434-b4b9-beae96703986/nivea-feuchtigkeitscreme-soft-im-tiegel',
    'nivea-soft-cream-100ml': 'https://products.dm-static.com/images/f_auto,q_auto,c_fit,h_800,w_800/v1785796154/assets/pas/images/61e61b24-d728-4434-b4b9-beae96703986/nivea-feuchtigkeitscreme-soft-im-tiegel',
    'nivea-cocoa-cream-400ml': 'https://products.dm-static.com/images/f_auto,q_auto,c_fit,h_800,w_800/v1786537346/assets/pas/images/23cd0404-b0c7-481a-a2e0-61128ce2534a/nivea-koerpermilch-body-creme-kakao-dream',
    'garnier-micellar-water-400ml': 'https://www.rossmann.de/media-neu/103/MAM_10317392/MAM_10317392_SHOP_IMAGE_2.0.png?quality=85&auto=webp&width=600&height=600&fit=bounds&format=webp&canvas=600%2C600',
    'garnier-micellar-water-100ml': 'https://www.rossmann.de/media-neu/577/MAM_57742903/MAM_57742903_SHOP_IMAGE_1.4.png?quality=85&auto=webp&width=600&height=600&fit=bounds&format=webp&canvas=600%2C600',
    'the-ordinary-niacinamide-30ml': 'https://cdn.shop-apotheke.com/images/800x0/BE0/465/788/8/BE04657888-p10.jpg',
    'the-ordinary-niacinamide-60ml': 'https://cdn.shop-apotheke.com/images/800x0/BE0/465/790/4/BE04657904-p1-de.jpg',
    'the-ordinary-glycolic-acid-100ml': 'https://cdn.shop-apotheke.com/images/800x0/BE0/478/536/6/BE04785366-p10.jpg',
    'the-ordinary-glycolic-acid-240ml': 'https://cdn.shop-apotheke.com/images/800x0/BE0/465/795/3/BE04657953-p10.jpg',
    'the-ordinary-salicylic-acid-30ml': 'https://cdn.shop-apotheke.com/images/800x0/BE0/465/793/8/BE04657938-p1.jpg',
    'vaseline-cocoa-therapy-7g': 'https://products.dm-static.com/images/f_auto,q_auto,c_fit,h_800,w_800/v1747535553/assets/pas/images/e9cfd9ad-b1c5-4d03-a5c6-5775270aeede/vaseline-lippenpflege-cocoa-butter',
    'vaseline-original-100ml': 'https://www.rossmann.de/media-neu/655/MAM_6553901/MAM_6553901_SHOP_IMAGE_2.0.png?quality=85&auto=webp&width=600&height=600&fit=bounds&format=webp&canvas=600%2C600',
    'glass-skin-collagen-mask': 'https://products.dm-static.com/images/f_auto,q_auto,c_fit,h_800,w_800/v1764980549/assets/pas/images/87932bc7-2735-4879-85c5-d546ab2e2f69/balea-glass-skin-collagen-maske',
    'labello-rose-4-8g': 'https://www.rossmann.de/media-neu/577/MAM_57746131/MAM_57746131_SHOP_IMAGE_1.4.png?quality=85&auto=webp&width=600&height=600&fit=bounds&format=webp&canvas=600%2C600',
    'mixa-niacinamide': 'https://products.dm-static.com/images/f_auto,q_auto,c_fit,h_800,w_800/v1759179605/assets/pas/images/c311b08a-6791-4854-8655-1445aa12c44d/mixa-pflegecreme-niacinamide-bright',
    'mixa-niacinamide-spf-50-small': 'https://products.dm-static.com/images/f_auto,q_auto,c_fit,h_800,w_800/v1759179569/assets/pas/images/99cf0fd4-ce3b-4996-8a19-64968940b425/mixa-pflegecreme-niacinamide-bright-lsf-50',
  }

  for (let i = 0; i < productsData.length; i++) {
    const product = await prisma.product.upsert({
      where: { slug: productsData[i].slug },
      update: {
        name: productsData[i].name,
        description: productsData[i].description,
        brand: productsData[i].brand,
        categoryId: productsData[i].categoryId,
        priceBDT: productsData[i].priceBDT,
        compareAtPriceBDT: productsData[i].compareAtPriceBDT ?? null,
        weightGrams: productsData[i].weightGrams ?? null,
        status: productsData[i].status,
      },
      create: productsData[i],
    })

    const imageUrl = productImageUrls[product.slug]
    if (imageUrl) {
      const existingImage = await prisma.productImage.findFirst({
        where: { productId: product.id },
        select: { id: true },
      })
      if (!existingImage) {
        await prisma.productImage.create({
          data: { productId: product.id, url: imageUrl },
        })
      }
    }
  }
  console.log('✅ Products created')

  // 4. Create brand settings
  const settings = [
    {
      key: 'brand',
      value: {
        name: 'Eloraa',
        tagline: 'Skincare • Beauty • Self-care',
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