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
| Products, prices (GEL, ₾), stem lengths, wraps, subscription plans, love-page tiers, 3D gifts | `src/app/data/catalog.ts` |
| Love-page rules shared by site and server (song links, required fields) | `src/app/data/love.ts` |
| Pages: the shop (`/`) and the QR love page (`/love/:id`) | `src/app/pages/` |
| 3D gift viewer (three.js, loaded only when a gift is shown) | `src/app/shared/gift-3d.ts` |
| All visible text: Georgian (default), English, Russian | `src/app/i18n/ka.ts`, `en.ts`, `ru.ts` |
| Page sections | `src/app/sections/` |
| Bag state (saved to localStorage) | `src/app/services/cart.service.ts` |
| Order, love-page and newsletter API | `src/server.ts` (`/api/orders`, `/api/love/:id`, `/api/newsletter`) |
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

## Prices and products

Prices are in Georgian lari (₾) and include VAT. Every gift bouquet has an odd number of roses
(1, 11, 21, 25, 51, 101); even numbers are for funerals in Georgia. Delivery in Tbilisi is 15 ₾,
free from 200 ₾. The reasoning is in the business plan.

## QR love pages and 3D gifts

- **Love pages** (9 / 19 / 29 ₾): the buyer writes a message in the "Love QR" section; higher tiers
  add a YouTube/Spotify song, a days-together counter and a locked-until date.
- **3D gifts** (heart, perfume, lipstick, handbag, ring, diamond, sports car; 5–19 ₾): can be picked on
  any bouquet card or on a love page. A bouquet with a gift gets its own love page automatically,
  using the hand-written card message.
- After checkout the buyer sees a QR code per page, can download a printable card (PNG) or copy the
  link. Print that QR card and put it in the bouquet. The QR code opens `/love/<id>`, which shows the
  page in the buyer's language. Example: `/love/demo?lang=en`.
- Pages are saved in `data/love-notes.json` (set `LOVE_NOTES_FILE` to move it). Back that file up.
  It is not in git.
- **Your own 3D models:** set `modelUrl` on a gift in `VIRTUAL_GIFTS` (`catalog.ts`) to a `.glb` file,
  for example `public/models/ring.glb` → `modelUrl: 'models/ring.glb'`. It is centred and scaled
  automatically. Gifts without a model use the built-in one. The planned admin panel only needs to
  edit this list (and upload the `.glb`).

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
- Love pages are created as soon as an order is placed. Once payment is connected, create them as
  inactive and turn them on when payment is confirmed (marked TODO in `src/server.ts`).
- Have a native speaker proofread the Georgian and Russian texts.
- `/api/orders` only validates and logs orders. Connect it to email/database and a payment provider,
  and recalculate prices on the server rather than trusting the totals sent by the browser.
