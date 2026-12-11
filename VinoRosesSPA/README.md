# Vino Roses

Single-page storefront for Vino Roses, a florist that sells only red roses.
Angular 20 (zoneless, signals) with server-side rendering and a small Express API.

## Run

```bash
npm install
npm start                 # dev server at http://localhost:4200
npm run build             # production build
npm run serve:ssr:VinoRosesSPA   # serve the build at http://localhost:4000
npx ng test --watch=false # unit tests
```

## Where things live

| What | File |
| --- | --- |
| Phone, email, address, hours, socials, currency, delivery fee, same-day cutoff | `src/app/data/business.ts` |
| Products, prices, stem lengths, wraps, subscription plans (ids, prices, images) | `src/app/data/catalog.ts` |
| All visible text: Georgian (default), English, Russian | `src/app/i18n/ka.ts`, `en.ts`, `ru.ts` |
| Page sections | `src/app/sections/` |
| Bag state (saved to localStorage) | `src/app/services/cart.service.ts` |
| Order and newsletter API | `src/server.ts` (`/api/orders`, `/api/newsletter`) |
| SEO: title, description, Open Graph, schema.org `Florist` data | `src/index.html` |
| Styles | `src/styles.scss` |

## Languages

Georgian is the default; visitors can switch to English or Russian in the header. The choice is
saved in the browser, and links like `/?lang=en` or `/?lang=ru` open the site in that language.

- Every text lives in `src/app/i18n/`. `en.ts` defines the structure; `ka.ts` and `ru.ts` must have
  the same keys (the build fails if one is missing), so edit all three when you change wording.
- Lists (rose meanings, occasions, care steps, FAQ, reviews) follow the order in `catalog.ts`.
- Orders are sent to `/api/orders` with product names in Georgian plus the customer's language.
- The server-rendered page and search engines see the Georgian version.

## Images

Product, hero and section photos live in `public/images/photos/` (800×800 WebP for products).
They come from Wikimedia Commons; their credits are in `src/app/data/credits.ts` and shown in the
footer, which the CC BY / CC BY-SA licences require. To use your own photo, replace the file with
the same name and remove its credit entry.

The logo mark and favicon are drawn by `node scripts/generate-graphics.mjs`.

## Before going live

- Replace the placeholder business details in `business.ts` and `src/index.html` (JSON-LD, domain).
- Replace the stock photos with photos of your own bouquets, especially the Signature Hatbox and
  Heart of Roses (no free photos of those exist; they currently show close-ups of red roses).
- Replace the placeholder reviews in `catalog.ts` with real customer reviews.
- Set the real domain in `angular.json` → `security.allowedHosts`, `public/robots.txt`, `public/sitemap.xml`.
- `/api/orders` only validates and logs orders. Connect it to email/database and a payment provider,
  and recalculate prices on the server rather than trusting the totals sent by the browser.
