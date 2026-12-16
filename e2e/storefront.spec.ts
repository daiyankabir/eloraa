import { expect, test } from '@playwright/test'

test('shop loads and displays interactive filters without a server-component error', async ({ page }) => {
  const response = await page.goto('/shop')

  expect(response?.status()).toBeLessThan(500)
  await expect(page.locator('body')).not.toContainText(
    'Event handlers cannot be passed to Client Component props'
  )
  await expect(page.getByRole('heading', { name: 'Shop' })).toBeVisible()
  await expect(page.getByLabel('Category')).toBeVisible()
  await expect(page.getByRole('searchbox', { name: 'Search' })).toBeVisible()
  await expect(page.getByLabel('Sort By')).toBeVisible()

  const productImages = page.locator('article img')
  await expect(productImages.first()).toBeVisible()
  await productImages.evaluateAll((images) => {
    images.forEach((image) => {
      (image as HTMLImageElement).loading = 'eager'
    })
  })
  await expect.poll(() =>
    productImages.evaluateAll((images) =>
      images.every((image) => (image as HTMLImageElement).complete && (image as HTMLImageElement).naturalWidth > 0)
    )
  ).toBe(true)
})

test('homepage displays the uploaded logo and banner images', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/')

  const logo = page.getByRole('img', { name: 'Eloraa logo' }).first()
  const banner = page.getByRole('img', { name: 'Eloraa skincare and beauty products arranged around the brand' })
  const hero = page.getByTestId('home-hero')
  const heroContent = page.getByTestId('home-hero-content')
  const heroImage = hero.locator('img')
  await expect(logo).toBeVisible()
  await expect(banner).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Eloraa' })).toBeVisible()
  await expect(heroContent.getByText('Skincare • Beauty • Self-care')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Shop Now' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'How It Works' })).toBeVisible()
  await expect(hero).not.toContainText('German skin care, delivered to Bangladesh')
  await expect(page.getByText('Spring Collection 2024')).toHaveCount(0)
  await expect.poll(() => logo.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
  await expect.poll(() => banner.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)

  const heroBounds = await hero.boundingBox()
  expect(heroBounds?.height).toBeGreaterThanOrEqual(700)
  const initialPanelBlur = await heroContent.evaluate((element) => getComputedStyle(element).backdropFilter)
  await heroContent.hover()
  const hoverPanelBlur = await heroContent.evaluate((element) => getComputedStyle(element).backdropFilter)
  const hoverImageFilter = await heroImage.evaluate((image) => getComputedStyle(image).filter)
  expect(hoverPanelBlur).toBe(initialPanelBlur)
  expect(hoverImageFilter).not.toContain('blur')
})

test('about hero is readable over its banner image', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/about')

  const hero = page.getByTestId('about-hero')
  const banner = hero.getByRole('img', { name: 'Eloraa skincare and beauty products arranged around the brand' })
  const shopLink = hero.getByRole('link', { name: 'Shop Now' })
  await expect(page.getByRole('heading', { name: 'About Eloraa' })).toBeVisible()
  await expect(hero.getByText('Skincare • Beauty • Self-care')).toBeVisible()
  await expect(banner).toBeVisible()
  await expect(shopLink).toBeVisible()
  await expect.poll(() => banner.evaluate((image) => (image as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0)
  await expect.poll(() => shopLink.evaluate((link) => getComputedStyle(link).backgroundColor))
    .toBe('rgb(255, 255, 255)')
})

test('shop search and sort filters update the URL', async ({ page }) => {
  await page.goto('/shop')
  await page.getByLabel('Sort By').selectOption('price-asc')
  await expect(page).toHaveURL(/sort=price-asc/)

  const search = page.getByRole('searchbox', { name: 'Search' })
  await search.fill('balea')
  await search.press('Enter')
  await expect(page).toHaveURL(/search=balea/)
  await expect(page).toHaveURL(/sort=price-asc/)
})

test('a product listed in the sitemap opens its detail page', async ({ page }) => {
  const sitemapResponse = await page.request.get('/sitemap.xml')
  expect(sitemapResponse.status()).toBe(200)
  const sitemap = await sitemapResponse.text()
  const productPath = Array.from(sitemap.matchAll(/<loc>(.*?)<\/loc>/g), ([, location]) =>
    new URL(location).pathname
  ).find((pathname) => /^\/product\/[^/]+$/.test(pathname))

  if (!productPath) {
    test.skip(true, 'The configured database has no published products in the sitemap.')
  }

  const productSlug = productPath!.split('/').pop()
  const productResponse = await page.request.get(`/api/product/${productSlug}`)
  expect(productResponse.status()).toBe(200)
  const product = await productResponse.json() as { name: string }

  await page.goto(productPath!)
  await expect(page.getByRole('heading', { level: 1, name: product.name })).toBeVisible()
  await expect(page.locator('body')).not.toContainText('Failed to parse URL')
})

test('an unavailable product is visible but cannot be added to the cart', async ({ page }) => {
  await page.goto('/shop')
  const unavailableLabel = page.getByText('Currently unavailable', { exact: true }).first()

  if (!(await unavailableLabel.count())) {
    test.skip(true, 'The configured database has no unavailable products to exercise.')
  }

  const productCard = unavailableLabel.locator('xpath=ancestor::article')
  await productCard.getByRole('link').click()
  await expect(page.getByRole('status')).toContainText('Currently unavailable')
  await expect(page.getByRole('button', { name: 'Add to Cart' })).toHaveCount(0)
})

test('an orderable product can be added to the cart and passed to checkout', async ({ page }) => {
  await page.goto('/shop')
  const productHrefs = await page.locator('a[aria-label^="View "]').evaluateAll((links) =>
    links.map((link) => (link as HTMLAnchorElement).getAttribute('href')).filter(Boolean)
  )

  if (!productHrefs.length) {
    test.skip(true, 'The configured database has no storefront products to exercise.')
  }

  let canOrder = false
  for (const href of productHrefs) {
    const slug = href!.split('/').pop()
    const productResponse = await page.request.get(`/api/product/${slug}`)
    expect(productResponse.status()).toBe(200)
    const product = await productResponse.json() as { name: string }
    await page.goto(href!)
    await expect(page.getByRole('heading', { level: 1, name: product.name })).toBeVisible()
    if (await page.getByRole('button', { name: 'Add to Cart', exact: true }).isVisible()) {
      canOrder = true
      break
    }
  }

  if (!canOrder) {
    test.skip(true, 'The configured database has no published product available to order.')
  }

  await page.getByRole('spinbutton', { name: 'Quantity' }).fill('2')
  await page.getByRole('button', { name: 'Add to Cart', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Cart with 2 items' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Cart (2)' })).toBeVisible()
  await page.getByRole('link', { name: 'Proceed to Checkout' }).click()
  await expect(page.getByRole('heading', { name: 'Customer Information' })).toBeVisible()
})

test('cart drawer and mobile navigation work', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')

  await page.getByRole('button', { name: 'Cart empty' }).click()
  const cart = page.getByRole('dialog', { name: 'Shopping Cart' })
  await expect(cart).toContainText('Your cart is empty')
  const panel = cart.locator('aside')
  await expect(panel).toBeVisible()
  const panelBounds = await panel.boundingBox()
  expect(panelBounds?.height).toBe(844)
  await expect.poll(() => panel.evaluate((element) => getComputedStyle(element).backgroundColor))
    .not.toBe('rgba(0, 0, 0, 0)')
  const backdrop = cart.getByRole('button', { name: 'Dismiss shopping cart' })
  await expect.poll(() => backdrop.evaluate((element) => getComputedStyle(element).backdropFilter))
    .not.toBe('none')
  await page.getByRole('button', { name: 'Close cart' }).click()

  await page.getByRole('button', { name: 'Open menu' }).click()
  const mobileNavigation = page.getByRole('navigation', { name: 'Mobile menu' })
  await expect(mobileNavigation).toBeVisible()
  await mobileNavigation.getByRole('link', { name: 'Shop' }).click()
  await expect(page).toHaveURL(/\/shop$/)
  await expect(page.getByRole('button', { name: 'Open menu' })).toBeVisible()
})

test('invalid account and contact forms show validation feedback', async ({ page }) => {
  await page.goto('/account/login')
  await page.getByRole('button', { name: 'Sign In' }).click()
  await expect(page.getByText('Invalid email address')).toBeVisible()
  await expect(page.getByText('Password is required')).toBeVisible()

  await page.goto('/account/register')
  await page.getByRole('button', { name: 'Create Account' }).click()
  await expect(page.getByText('Name must be at least 2 characters')).toBeVisible()
  await expect(page.getByText('Invalid email address')).toBeVisible()
  await expect(page.getByText('Password must be at least 8 characters')).toBeVisible()

  await page.goto('/account/forgot-password')
  await page.getByRole('button', { name: 'Send Reset Link' }).click()
  await expect(page.getByText('Invalid email address')).toBeVisible()

  await page.goto('/account/reset-password?token=invalid&email=qa%40example.com')
  await page.getByRole('textbox', { name: 'New Password', exact: true }).fill('password-one')
  await page.getByRole('textbox', { name: 'Confirm New Password' }).fill('password-two')
  await page.getByRole('button', { name: 'Reset Password' }).click()
  await expect(page.getByText('Passwords do not match')).toBeVisible()

  await page.goto('/contact')
  await page.getByRole('button', { name: 'Send Message' }).click()
  await expect(page.getByText('Name must be at least 2 characters')).toBeVisible()
  await expect(page.getByText('Invalid email address')).toBeVisible()
  await expect(page.getByText('Message must be at least 10 characters')).toBeVisible()
})

test('key storefront pages fit a mobile viewport without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })

  for (const route of ['/', '/shop', '/contact', '/checkout']) {
    await page.goto(route)
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth)
    expect(scrollWidth, `${route} should fit within a 390px viewport`).toBeLessThanOrEqual(391)
  }
})

test('storefront header and footer links resolve to existing routes', async ({ page }) => {
  await page.goto('/')
  const hrefs = await page.locator('header a[href^="/"], footer a[href^="/"]').evaluateAll((links) =>
    Array.from(new Set(links.map((link) => (link as HTMLAnchorElement).getAttribute('href'))))
      .filter((href): href is string => Boolean(href) && !href!.startsWith('//'))
  )
  const brokenLinks: string[] = []

  for (const href of hrefs) {
    const response = await page.request.get(href)
    if (response.status() >= 400) brokenLinks.push(`${href}: ${response.status()}`)
  }

  expect(brokenLinks).toEqual([])
})

test('public pages and account/admin entry points do not render runtime errors', async ({ page }) => {
  const runtimeErrors: string[] = []
  page.on('pageerror', (error) => runtimeErrors.push(error.message))

  const routes = [
    '/',
    '/about',
    '/how-it-works',
    '/contact',
    '/shop',
    '/checkout',
    '/account/login',
    '/account/register',
    '/account/forgot-password',
    '/track',
    '/shipping',
    '/refund-policy',
    '/privacy',
    '/account/orders',
    '/account/profile',
    '/admin',
    '/admin/products',
  ]

  for (const route of routes) {
    const response = await page.goto(route)
    expect(response?.status(), `${route} should not return a server error`).toBeLessThan(500)
    await expect(page.locator('body'), `${route} should not show a Next.js runtime error`)
      .not.toContainText(/Event handlers cannot be passed|Application error/)
  }

  expect(runtimeErrors).toEqual([])
})
