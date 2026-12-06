# QA Report

## Summary

The storefront and selected account flows were exercised with Playwright, and the project passed its unit tests, TypeScript check, production build, and production dependency audit. No Playwright failures were observed.

## Fixes covered by this QA pass

- Shop renders without the Server Component event-handler runtime error; search and sort filters update the URL.
- Product detail pages render without importing Prisma into the browser.
- Adding an orderable product updates the cart and carries through to checkout.
- Unavailable products show an unavailable state without purchase controls (unit-tested).
- Shared storefront header/footer, mobile navigation, responsive layout, and internal links were checked.
- Uploaded Eloraa logo and hero banner render on the homepage; Playwright verifies both image assets load.
- Homepage hero fills the viewport and overlays the brand phrase and calls to action on the image; the old preorder collection panel and generic hero tagline are removed.
- Cart drawer now fills the viewport, has an opaque panel, and blurs/dims the page behind it.
- Invalid account and contact form inputs show validation feedback.
- Public route smoke checks and logged-out access to account/admin entry points did not show runtime errors.

## Verification results

| Check | Result |
| --- | --- |
| Playwright storefront suite | 10 passed, 1 skipped |
| Jest | 12 suites passed; 61 tests passed |
| TypeScript (`npx tsc --noEmit`) | Passed |
| Production build (`npm run build`) | Passed |
| Production dependency audit (`npm audit --omit=dev`) | 0 vulnerabilities |
| ESLint (`npm run lint`) | 0 errors; 39 warnings |

The skipped Playwright scenario requires an unavailable product in the configured database. At the time of the check, there were no unavailable products to test in the browser; the corresponding product-detail behavior is covered by a Jest test.

Lint warnings include pre-existing unescaped text, image optimization, React Hook Form compiler compatibility, and effect/state patterns. They did not fail lint, but should be reviewed and cleaned up separately.

## Not verified / follow-up needed

- Authenticated admin create/edit/delete workflows, including product image upload against Cloudinary.
- Order mutations, payment verification/rejection, and checkout completion against real payment providers.
- Contact submission and password reset against configured email services.
- Browser verification of an unavailable product once one exists in the configured database.
- Full dependency audit including development dependencies. Only production dependencies were checked for this report.
- Terms content/page: no approved terms page exists, so the broken Terms footer link was removed rather than linking to a nonexistent route.

These are coverage limits, not confirmed defects. Do not use real customer data or trigger real payments when manually exercising them.

## Commands to rerun

Run from the repository root in PowerShell:

```powershell
npm run test:e2e
npx jest --runInBand
npx tsc --noEmit
npm run lint
npm audit --omit=dev
npm run build
```

The Playwright configuration starts the app when needed and reuses an existing local server. Stop any running Next.js development server before `npm run build` if it is using the same `.next` directory.
