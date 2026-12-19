# Eloraa

A pre-order e-commerce platform for German skin care products (Balea and similar), selling to customers in Bangladesh.

## Tech Stack

- **Framework**: Next.js 16 with React 19 (App Router, TypeScript)
- **Styling**: Tailwind CSS
- **Database**: PostgreSQL (Neon) with Prisma ORM
- **Auth**: Auth.js v5 with bcrypt password hashing
- **Images**: Cloudinary
- **Email**: Resend (optional - app runs without it)
- **Validation**: Zod 4
- **Deployment**: Vercel (Singapore region - sin1)

## Project Structure

```
eloraa/
├── prisma/
│   ├── schema.prisma      # Database schema
├── data-migrations/   # One-time data migrations
│   └── seed.ts            # Seed script
├── src/
│   ├── app/               # Next.js App Router pages
│   │   ├── api/           # API routes
│   │   ├── admin/         # Admin portal
│   │   ├── shop/          # Storefront shop
│   │   ├── product/       # Product pages
│   │   ├── cart/          # Cart page
│   │   ├── checkout/      # Checkout flow
│   │   ├── account/       # User account
│   │   └── ...            # Other pages
│   ├── components/        # React components
│   │   └── ui/            # Base UI components
│   ├── lib/               # Utilities & configurations
│   ├── hooks/             # Custom React hooks
│   ├── __tests__/         # Unit tests
│   └── middleware.ts      # Auth middleware
├── docker-compose.yml     # Local development
├── Dockerfile             # Production build
├── vercel.json            # Vercel configuration
└── .env.example           # Environment variables template
```

## Getting Started

### Prerequisites

- Node.js 20.9+
- PostgreSQL (Neon recommended)
- Cloudinary account
- Resend account (optional)

### Local Development with Docker

```bash
# Copy environment file
cp .env.example .env

# Edit .env with your local values
# For local PostgreSQL, use:
# DATABASE_URL="postgresql://eloraa:eloraa_dev_password@localhost:5432/eloraa?schema=public"
# DIRECT_URL="postgresql://eloraa:eloraa_dev_password@localhost:5432/eloraa?schema=public"

# Start services
docker-compose up -d

# Apply the current schema and seed
docker-compose exec app npm run db:push
docker-compose exec app npm run prisma:seed

# Access app at http://localhost:3000
```

### Local Development without Docker

```bash
# Install dependencies
npm install

# Set up local PostgreSQL or use Neon
# Update .env with your DATABASE_URL and DIRECT_URL

# Apply the current schema
npm run db:push

# Seed database
npm run prisma:seed

# Start dev server
npm run dev
```

### Neon Database Setup

1. Create a Neon project at https://console.neon.tech
2. Create a database named `eloraa`
3. Get connection strings:
   - **Pooled connection** (for app): `DATABASE_URL`
   - **Direct connection** (for migrations): `DIRECT_URL`
4. Add both to your `.env` file

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | Pooled PostgreSQL connection string (Neon pooled) |
| `DIRECT_URL` | Yes | Direct PostgreSQL connection string (Neon direct) |
| `CLOUDINARY_CLOUD_NAME` | Yes | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Yes | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Yes | Cloudinary API secret |
| `AUTH_SECRET` | Yes | Auth.js secret (generate with `openssl rand -base64 32`) |
| `AUTH_URL` | Yes | Production URL (e.g., `https://eloraa.com`) |
| `NEXTAUTH_URL` | Yes | Same as AUTH_URL (for v4 compatibility) |
| `ADMIN_SEED_EMAIL` | Yes | Initial admin email |
| `ADMIN_SEED_PASSWORD` | Yes | Initial admin password (CHANGE IN PRODUCTION!) |
| `GOOGLE_SITE_VERIFICATION` | No | Optional Google Search Console HTML verification token |
| `RESEND_API_KEY` | No | Resend API key for emails (app works without it) |
| `EMAIL_FROM` | No | Sender email (e.g., `Eloraa <noreply@eloraa.com>`) |
| `NEXT_PUBLIC_SITE_URL` | Yes | Public site URL for sitemap, canonical URLs |
| `NEXT_PUBLIC_CONTACT_EMAIL` | No | Official customer contact email (defaults to `eloraashop6@gmail.com`) |
| `STORE_MODE` | No | Default store mode when no admin setting is saved (`MESSENGER` or `ECOMMERCE`; defaults to `MESSENGER`) |
| `MESSENGER_PAGE_USERNAME` | No | Facebook Page username or numeric Page ID used for Messenger product links |

### Store operating mode

The initial mode is **Messenger Only**. In the authenticated admin dashboard, open **Settings → Store** to choose **Messenger Only** or **Normal E-commerce** and configure the Facebook Page username. This setting is stored in the existing `Setting` table and takes effect on subsequent requests; no code change or redeploy is needed.

Messenger mode hides prices (including prices in the public product API and product structured data), removes cart/checkout and payment entry points, and rejects new order and customer payment submissions at the API. Product catalogue data and existing orders/payments remain unchanged. Switching back to Normal E-commerce restores the existing price, cart, checkout and payment flows.

`STORE_MODE` and `MESSENGER_PAGE_USERNAME` provide defaults before a store setting has been saved. The configured default Page ID is `61597057358846`; the admin Store setting can use that ID or a Page username. Contact-form notifications use `NEXT_PUBLIC_CONTACT_EMAIL`. No database migration is required.

## Database Commands

```bash
# Generate Prisma client
npm run prisma:generate

# Run migrations (development)
npm run prisma:migrate

# Run migrations (production)
npm run prisma:migrate:prod

# Push schema changes without migration
npm run db:push

# Seed database
npm run prisma:seed

# Open Prisma Studio
npm run prisma:studio
```

### Removing the batch schema from an existing database

Back up the database first. For an existing database, use this rollout to keep the current site working while the new code is deployed:

```bash
npm run db:prepare-batch-removal
# Deploy the batch-free application and wait for the deployment to finish
npm run db:remove-batches
npm run db:push
```

The preparation step adds historical fulfillment fields, copies existing order details, and allows the old and new application versions to overlap. After the new deployment is serving traffic and old instances have drained, the final step snapshots any remaining old orders and removes the relation and tables. Run these commands against the intended database using its configured connection strings; production changes require an approved backup and deployment window. Fresh databases only need `npm run db:push`.

## Production Deployment (Vercel)

1. Push repository to GitHub
2. Connect to Vercel:
   - Import project from GitHub
   - Project name: `eloraa`
   - Framework preset: Next.js
3. Add all environment variables from `.env.example`
4. Set region to **Singapore (sin1)** in Vercel project settings
5. Deploy
6. Set `NEXT_PUBLIC_SITE_URL` to the canonical production URL and add the Google Search Console verification token to `GOOGLE_SITE_VERIFICATION`
7. Verify the domain in Google Search Console and submit `https://eloraa.com/sitemap.xml`

### Vercel Region Configuration

The app is configured for Singapore region (sin1) via `vercel.json`. This ensures low latency for Bangladesh users.

## Database Backup

```bash
# Using Neon CLI
neon branches create --project-id <project-id> --name backup-$(date +%Y%m%d)

# Or using pg_dump (with direct connection)
pg_dump "$DIRECT_URL" > backup-$(date +%Y%m%d).sql

# Restore
psql "$DIRECT_URL" < backup-20240101.sql
```

## Admin Password Management

### Change Admin Password (Production)

```bash
# Option 1: Via Prisma Studio
npm run prisma:studio
# Navigate to User table, update passwordHash with bcrypt hash

# Option 2: Via script
node -e "
const bcrypt = require('bcryptjs');
const hash = await bcrypt.hash('new-secure-password', 12);
console.log(hash);
"
# Then update in database
```

### Reset Admin Password

1. Access database directly
2. Update the `passwordHash` field for the admin user with a new bcrypt hash

## Adding SSLCommerz Later

The payment system is designed with a provider interface. To add SSLCommerz:

1. Create `src/lib/payments/sslcommerz.ts` implementing the `PaymentProvider` interface
2. Add webhook endpoint at `src/app/api/payments/sslcommerz/webhook/route.ts`
3. Enable in Admin > Settings: `onlinePaymentEnabled: true`
4. Add SSLCommerz credentials to environment variables
5. The checkout will automatically show the new payment option

See `src/lib/payments/manual.ts` for the provider interface reference.

## Features Implemented

### Phase 1: Database ✅
- Prisma schema with all models
- Data migrations and seed script
- Admin user, categories, products, settings

### Phase 2: Admin Portal ✅
- Login page with role-based access
- Dashboard with metrics
- Products CRUD with Cloudinary image upload (drag-drop, reorder, delete)
- Categories CRUD
- Orders with status history, payment verification, CSV export
- Messages inbox with reply and email notification
- Settings (brand, payment options, contact, delivery fees)

### Phase 3: Storefront ✅
- Home page with hero, featured products, categories
- Shop page with category filter, search, sort, pagination
- Product detail page with image gallery and add to cart
- Cart drawer with localStorage persistence, quantity controls
- Checkout flow (guest + authenticated) with payment option selection
- Order confirmation with payment instructions
- Order tracking (guest + authenticated) with status timeline
- Account pages (register, login, profile, order history)
- Static pages (About, How it works, Shipping, Refund, Privacy, Contact)
- Contact form with email notification

### Phase 4: Payment Options ✅
- Configurable payment options (Full 100%, Half 50%, 20%, COD 0%)
- Manual bKash/Nagad flow with TrxID verification
- Balance payment flow for partial payments
- Payment provider interface for future gateways (SSLCommerz ready)
- Duplicate TrxID prevention across all orders
- Admin payment verification UI

### Phase 5: Security & Quality ✅
- Rate limiting (login, contact, orders, payments, TrxID, general API)
- CSRF protection with JWT tokens
- Input sanitization (DOMPurify, Zod transforms)
- Middleware with role-based access control
- Admin route protection (middleware + server-side checks)
- SEO (sitemap.xml, robots.txt, meta tags)
- Error pages (404, 500), loading states
- Type safety (downlevelIteration for Map iteration)

### Phase 6: Testing & Handover ✅
- Unit tests for calculations, payment options, order status, TrxID duplicate rejection
- Admin auth and payment provider tests
- Guest checkout validation tests
- Jest + ts-jest configured
- 71 tests passing

## Running Tests

```bash
# Run all tests
npm test

# Run with coverage
npm test -- --coverage

# Watch mode
npm test -- --watch
```

## Manual Test Checklist

Run through this checklist to verify core functionality:

### 1. Admin Portal
- [ ] Login at `/login` with admin credentials
- [ ] Dashboard shows stats (orders, payments, messages)
- [ ] Products: Create, edit, delete, upload images, reorder images
- [ ] Categories: Create, edit, delete
- [ ] Orders: Filter, view details, change status, verify/reject payments, export CSV
- [ ] Messages: View, reply, mark read, delete
- [ ] Settings: Update brand, contact, payment options, delivery fees

### 2. Storefront
- [ ] Home page loads with hero, featured products
- [ ] Shop page: filter by category, search, sort, pagination
- [ ] Product page: gallery, add to cart
- [ ] Cart drawer: add/remove/update quantity, persists in localStorage
- [ ] Checkout: guest flow, payment option selection, order placement
- [ ] Order confirmation: shows payment instructions, track link
- [ ] Track page: guest tracking with order number + phone
- [ ] Account: register, login, profile, order history
- [ ] Static pages load correctly

### 3. Payment Flow
- [ ] Select payment option at checkout (Full/Half/20%/COD)
- [ ] Place order with manual bKash/Nagad
- [ ] Verify payment at `/payment/verify/[orderNumber]` with sender # + TrxID
- [ ] Admin verifies payment in order detail page
- [ ] Order payment status updates (PARTIALLY_PAID/PAID)
- [ ] For partial payments: pay balance at `/payment/balance/[orderNumber]`
- [ ] Duplicate TrxID rejected across all orders

### 4. Admin Payment Verification
- [ ] Pending payments shown in order list with filter
- [ ] Order detail shows payments tab with verify/reject buttons
- [ ] Verify updates payment status and order payment status
- [ ] Reject requires note, updates payment status
- [ ] Manual payment recording works

### 5. Messages
- [ ] Contact form creates message in admin inbox
- [ ] Admin can reply, sends email to customer
- [ ] Message status updates (NEW → READ → REPLIED)

### 5. Settings
- [ ] Brand settings update site name, tagline, logo
- [ ] Payment settings toggle options, update bKash/Nagad numbers
- [ ] Delivery fee settings update fee type, amount, free threshold
- [ ] Contact info updates phone, WhatsApp

### 5. Security
- [ ] Rate limiting on login, contact, orders, payments
- [ ] CSRF protection on mutating requests
- [ ] Admin routes protected by middleware + server checks
- [ ] Input sanitization on all inputs

## Assumptions & Unfinished Items

### Assumptions
1. Neon PostgreSQL for database hosting
2. Cloudinary for image storage
3. Resend for transactional emails (optional)
4. Bangladesh timezone (Asia/Dhaka) and currency (BDT)
5. Guest checkout supported alongside authenticated users

### Unfinished / To Do
- [ ] Email templates for order confirmation, payment verification
- [ ] Server actions for cart, checkout, orders (currently using API routes)
- [ ] More comprehensive E2E tests
- [ ] Accessibility audit and improvements
- [ ] SSLCommerz integration
- [ ] Multi-language support (Bengali/English)
- [ ] Advanced analytics/dashboard

## License

Private - Eloraa project