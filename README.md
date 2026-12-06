# Eloraa

A pre-order e-commerce platform for German skin care products (Balea and similar), selling to customers in Bangladesh.

## Tech Stack

- **Framework**: Next.js 14 (App Router, TypeScript)
- **Styling**: Tailwind CSS
- **Database**: PostgreSQL (Neon) with Prisma ORM
- **Auth**: Auth.js v5 with bcrypt password hashing
- **Images**: Cloudinary
- **Email**: Resend (optional - app runs without it)
- **Validation**: Zod
- **Deployment**: Vercel (Singapore region - sin1)

## Project Structure

```
eloraa/
├── prisma/
│   ├── schema.prisma      # Database schema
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
│   ├── actions/           # Server actions
│   └── middleware.ts      # Auth middleware
├── docker-compose.yml     # Local development
├── Dockerfile             # Production build
├── vercel.json            # Vercel configuration
└── .env.example           # Environment variables template
```

## Getting Started

### Prerequisites

- Node.js 20+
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

# Run migrations and seed
docker-compose exec app npx prisma migrate dev
docker-compose exec app npm run prisma:seed

# Access app at http://localhost:3000
```

### Local Development without Docker

```bash
# Install dependencies
npm install

# Set up local PostgreSQL or use Neon
# Update .env with your DATABASE_URL and DIRECT_URL

# Run migrations
npm run prisma:migrate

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
| `RESEND_API_KEY` | No | Resend API key for emails (app works without it) |
| `EMAIL_FROM` | No | Sender email (e.g., `Eloraa <noreply@eloraa.com>`) |
| `NEXT_PUBLIC_SITE_URL` | Yes | Public site URL for sitemap, canonical URLs |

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

## Production Deployment (Vercel)

1. Push repository to GitHub
2. Connect to Vercel:
   - Import project from GitHub
   - Project name: `eloraa`
   - Framework preset: Next.js
3. Add all environment variables from `.env.example`
4. Set region to **Singapore (sin1)** in Vercel project settings
5. Deploy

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
- Migrations and seed script
- Admin user, categories, products, batch, settings

### Phase 2: Admin Portal (In Progress)
- Login page with role-based access
- Dashboard with metrics
- Products CRUD with Cloudinary image upload
- Categories CRUD
- Preorder batch management
- Orders with status history
- Messages inbox
- Settings (brand, payment, contact)

### Phase 3: Storefront (In Progress)
- Home page with hero, batch banner, featured products
- Shop page with filters, search, sort
- Product detail page with gallery
- Cart drawer with persistence
- Checkout flow (guest + authenticated)
- Order confirmation & tracking
- Account pages

### Phase 4: Payment Options (In Progress)
- Configurable payment options (Full, Half, 20%, COD)
- Manual bKash/Nagad flow
- Provider interface for future gateways
- Duplicate TrxID prevention

### Phase 5: Security & Quality (Planned)
- Middleware protection
- CSRF, Zod validation, rate limiting
- SEO, accessibility, responsive design

### Phase 6: Testing & Handover (Planned)
- Unit tests for calculations
- Manual test scenarios
- Complete README

## Assumptions & Unfinished Items

### Assumptions
1. Neon PostgreSQL for database hosting
2. Cloudinary for image storage
3. Resend for transactional emails (optional)
4. Bangladesh timezone (Asia/Dhaka) and currency (BDT)
5. Single active pre-order batch at a time
6. Guest checkout supported alongside authenticated users

### Unfinished / To Do
- [ ] Complete Admin Portal (Products, Orders, Messages, Settings pages)
- [ ] Complete Storefront (Checkout, Account, Tracking, Static pages)
- [ ] Payment provider interface and manual bKash/Nagad implementation
- [ ] Server actions for cart, checkout, orders
- [ ] Email templates and sending
- [ ] Middleware and role checks on all admin routes
- [ ] Rate limiting and CSRF protection
- [ ] SEO metadata, sitemap, structured data
- [ ] 404/500 pages, loading states
- [ ] Accessibility improvements
- [ ] Unit and integration tests
- [ ] Manual test execution and documentation

## License

Private - Eloraa project