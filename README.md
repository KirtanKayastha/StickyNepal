# StickyNepal — Underground Art & Experimental Merch Store

> **STICK IT. WEAR IT. LIVE IT.**

A full-stack storefront for **StickyNepal**, an independent art and merch label from Kathmandu, Nepal. Built with Next.js (App Router), TypeScript, Tailwind CSS, Framer Motion, Three.js, Prisma and Zod.

The homepage pairs a paper-toned layout and oversized type with artwork from the catalogue. Dark category navigation and a purple poster section separate the collections. Shoppers can peel the corner of the lead sticker in Three.js, which loads when they request the preview.

**The catalogue is physical-only**, led by the flagship **Band Stickers** line — six unofficial, fan-made Pink Floyd tribute stickers (matte or holographic). Everything else is tangible too: die-cut stickers, hard enamel badges, tees/hoodies/tote, laptop wraps, art posters, band posters and large-format peel-and-stick **wall murals**.

**Built for Nepal's weather:** every sticker (band stickers + original stickers), laptop wrap and wall mural is sold as **waterproof, heat-resistant and weatherproof** — sealed laminate that handles rain, spills, direct sun, cold, humidity and monsoon swings without peeling, cracking or fading. That promise appears in the product specs/copy, a dedicated durability strip on each vinyl product page (`lib/product-display.ts` → `components/product/durability-strip.tsx`), category blurbs, the homepage and the FAQ.

**Pricing model (per piece, NPR):** single stickers **Rs. 70**; badges **58 mm Rs. 200 / 32 mm Rs. 100**; posters (**12 × 18 in**) **Rs. 200**; custom stickers available on request. Everything else — **12-piece sticker sheet, band stickers, merch, laptop wraps, band posters and wall murals** — is shown as **“Price TBA”** (to be announced): still browsable, with an “Ask about this piece” contact button instead of Add to bag, and blocked server-side from cart/checkout until an admin enters a selling price. Each product/option also has an admin-only **cost price (CP)**; CP is never exposed on the storefront or in public APIs. Pricing rules live in `prisma/seed.ts` and the admin product form.

**Works two ways with zero code changes:**
- **Local:** SQLite (`prisma/dev.db`) — zero setup.
- **Render:** Render Postgres + the included `render.yaml` Blueprint. The Prisma provider switches automatically based on `DATABASE_URL`.

---

## 1. Quick start (local)

Requirements: **Node.js 20.9+** (tested on 22 and 26), npm. No database server is needed for local development.

```bash
npm install
npm run setup            # db push + demo seed + artwork check (or run the steps below)
npm run dev              # http://localhost:3000
```

Or step by step:

```bash
npm run db:push          # create prisma/dev.db from prisma/schema.prisma (SQLite)
npm run db:seed          # seed 7 categories, 37 demo products, admin user
npm run dev
```

`.env` is only needed locally — copy `.env.example` to `.env` (it is already included in the local working copy, never commit it).

### Demo admin login (local only)

| Field | Value |
| --- | --- |
| URL | `/admin/login` |
| Email | `admin@stickynepal.com` |
| Password | `StickyAdmin#2026` |

These come from `ADMIN_EMAIL` / `ADMIN_PASSWORD` in your local `.env`. **Production seeding refuses the demo password / anything under 12 characters** — on Render you enter your own strong password during Blueprint setup. The admin area is never linked from customer-facing calls to action except the honest "Store staff only" block on `/account`.

> `npm run db:seed` intentionally **wipes and resets** the demo catalogue, orders, carts, admin user and newsletter subscribers (local convenience). On Render the deploy uses `npm run deploy:db`, which never wipes an existing database — see [Deploy to Render](#4-deploy-to-render).

### Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Next.js dev server. |
| `npm run build` | Generates the Prisma client for the active DB provider, then `next build`. |
| `npm start` | Production server (`next start`; reads `PORT`, binds `0.0.0.0`). |
| `npm run typecheck` | Strict TypeScript check. |
| `npm run db:generate` | `prisma generate` for the provider implied by `DATABASE_URL`. |
| `npm run db:push` | Generate + `prisma db push` (no data loss, no seed). |
| `npm run db:seed` | **Destructive local reset + full demo seed.** |
| `npm run db:reset` | Force-reset the SQLite file + full demo seed (refuses PostgreSQL). |
| `npm run deploy:db` | Generate + `db push` + seed **only if the database is empty** (used by Render's build). |
| `npm run art` | Regenerate original sample artwork: SVG product art, band-sticker PNG mockups (matte + holographic), wall-mural scene/panel PNGs, brand marks and OG images. Never touches `public/art/band-posters/`. |
| `npm run setup` | `db:seed` + `art`. |

---

## 2. What is included

### Catalogue (7 categories, 37 physical products)

| # | Category | Slug | Products | Notes |
| --- | --- | --- | --- | --- |
| 01 | **Band Stickers** (flagship) | `band-stickers` | 6 | Unofficial Pink Floyd tribute stickers — Prism, Psychedelic, The Wall, Dark Collage, Zine, Street. Die-cut vinyl, **Matte Vinyl** or **Holographic**. Every spec carries the "not affiliated / not endorsed" note. **Price TBA.** |
| 02 | Stickers | `stickers` | 7 | Original die-cut vinyl: Third Eye, Total Chaos, Lost in Space, Mind Control, No Signal, Stay Weird — **Rs. 70 per piece** (matte or holographic) — plus the **12-Piece Sticker Sheet** (price TBA; CP Rs. 350). Custom stickers available on request. |
| 03 | Badges | `badges` | 5 | Hard enamel pin badges in two sizes: **58 mm — Rs. 200** (CP Rs. 100) and **32 mm — Rs. 100** (CP Rs. 50). |
| 04 | Merch | `merch` | 6 | Graphic tee, oversized tee, hoodie, tote bag + two **laptop wraps** (Third Eye, Glitch Arcade) in 13" and 15–16" sizes. **Price TBA.** |
| 05 | Posters | `posters` | 4 | Art posters on heavyweight matte paper, **12 × 18 in — Rs. 200 per piece** (CP Rs. 50/piece; bought at Rs. 100 per 2 pieces). |
| 06 | Band Posters | `band-posters` | 5 | Supplied unofficial tribute posters (A3/A2 options). **Price TBA.** |
| 07 | Wallpapers (full-wall art) | `wallpapers` | 4 | **Physical** large-format peel-and-stick wall murals (café/studio scenes + flat panels). Single Panel 2 × 4 ft or Two-Panel Set 4 × 4 ft. **Price TBA.** |

There are no digital products, downloads or licence keys anywhere in the schema, API or UI. "Wallpapers" is the category name for the **physical wall murals**; their product pages live at `/product/[slug]`.

### Storefront
- **Homepage** — sticky header, a stack of original vinyl stickers, an optional Three.js peel, four featured products with current prices, a Band Stickers spotlight and category list, a band poster grid, and a studio note with a custom order link. The peel supports keyboard and touch, respects reduced motion, and falls back to the original artwork when WebGL is unavailable.
- **Shop / Collection** (`/shop`) has live multiword search, product counts, a category sidebar and a mobile filter drawer. Share a filtered view with the `category`, `q`, `sort`, `avail` and `tag` parameters. “Available to buy” shows priced items with stock. Quick add opens a variant picker when there are multiple options.
- **Product detail** (`/product/[slug]`) includes thumbnails and a fullscreen gallery with keyboard navigation. Customers can select options, see current prices and availability, add to their bag or go straight to checkout. Details include specifications, care, delivery and related products. Items without a selling price show **Price TBA** and a prefilled enquiry link. The page omits purchase controls and JSON-LD offers for these items.
- **Cart drawer** — persisted server-side per guest via HTTP-only cookie + database `Cart` / `CartItem`, quantity controls, remove, free-shipping progress, subtotal, shipping estimate, estimated total, empty state. **All prices are recalculated on the server.**
- **Checkout** (`/checkout`) — Nepal-focused: full name, phone, email, province → district cascade (all 7 provinces / 77 districts), municipality, address, notes. Server-validated with Zod. Shipping calculated by province (flat rate per province, **free over Rs. 2,500**). COD, eSewa, Khalti, Bank Transfer and (local-only) Test Checkout slots. Every order is a physical shipment — COD is always available when enabled.
- **Order confirmation** (`/order/[orderNumber]?token=…`) — unique order number, private access token, live status tracker, delivery/customer details, physical item count, payment record, totals, COD/bank/test instructions, print receipt. No guessing: order number alone is not enough to view an order.
- **Wall murals landing** (`/wallpapers`) — dedicated editorial page for the physical peel-and-stick mural range: café wall scene, flat panel previews, sizes, material and weatherproof specs, install steps and links to each mural's product page.
- **Search overlay** — `/` or `Cmd/Ctrl + K` opens full-screen search, live debounced results, suggested searches, category browse (incl. Band Stickers, Band Posters, Wall Murals), recently viewed products (localStorage), empty state.
- **Content pages** — About, Contact (mailto composer — opens your email app, no fake backend), FAQs accordion (incl. waterproof / heat / weather answers), Shipping rates, Credits, Account/order help.
- **Accessibility** includes keyboard focus management for dialogs, reduced motion, visible focus indicators, a skip link and live status messages.

### Admin back office (`/admin`)
Protected by password-hashed admin account + signed JWT (`jose`) in an HTTP-only, SameSite=Lax cookie; every admin API route re-verifies the session. In production `AUTH_SECRET` must be a real 32+ character random value (the app refuses placeholder/short secrets).
- **Dashboard** — Total orders, Total revenue (non-cancelled orders — sublabel states it includes COD/test), Products sold (non-cancelled), Pending orders, Low-stock products, recent orders, low-stock watchlist, live payment-method configuration status.
- **Products** — searchable/filterable list, create, edit, delete; selling price **SP** and admin-only cost price **CP** in NPR (stored as integer paisa), per-variant CP overrides (e.g. badge 58 mm CP Rs. 100 vs 32 mm CP Rs. 50), negative variant price deltas (e.g. 32 mm = base − Rs. 100), compare-at price, **Price TBA** toggle (hides SP, shows “Price TBA” on the storefront and blocks ordering), status (Active/Draft/Archived), Featured / Best seller / New flags, specs, shipping/care copy, multiple images (URL, upload, reorder, alt text), dynamic variants (label, SKU, option 1/2, price delta, cost override, stock, low-stock threshold, default). The Products table shows SP and CP per row (`CP …`) for admins only.
- **Quick stock manager** — use the stock button on the Products list to add or remove units, set an exact count, or change the low-stock alert for a variant. `PATCH /api/admin/inventory` applies increments and decrements atomically. Count and alert edits save independently, and product forms omit inventory fields that were left unchanged.
- **Inventory** (`/admin/inventory`) — every variant in one searchable/filterable screen (All / Needs attention / Healthy), total units, low-stock and out-of-stock summaries, same quick add/remove/set controls.
- **Categories** — create, edit, delete empty categories; slug, kicker, description, accent, sort order. Categories with products cannot be deleted until products are moved.
- **Orders** — status tabs, search, inline status dropdown, full detail page with customer contact, delivery address, order notes, items to ship, payment record/metadata and status update form. Statuses: `PENDING → CONFIRMED → PROCESSING → SHIPPED → DELIVERED` or `CANCELLED`. Cancelled orders release reserved stock back to inventory.

### Payments — honest adapter layer
Files: `lib/payments/types.ts`, `lib/payments/adapters.ts`, `lib/payments/index.ts`.

| Method | Local default | Production (Render Blueprint) | Notes |
| --- | --- | --- | --- |
| Cash on Delivery | Enabled (`PAYMENT_COD_ENABLED=true`) | **Enabled** | Physical orders; payment `PENDING`, order `PENDING`. |
| Test Checkout | Enabled in dev (`PAYMENT_TEST_MODE=true`) | **Disabled** | Clearly labelled **DEV ONLY**. Simulated payment, `TEST-<order>` reference. Requires `PAYMENT_TEST_ALLOW_IN_PRODUCTION=true` in production builds (double opt-in for local `npm start` only). |
| Bank Transfer | Disabled by default | Disabled | Enable with `PAYMENT_BANK_TRANSFER_ENABLED=true` **and** `BANK_TRANSFER_DETAILS` set. Offline manual method. |
| eSewa | **Not connected** | **Not connected** | Adapter stub; checkout shows "Not connected" and server rejects. Implement ePay v2 form redirect + signed callback to enable. |
| Khalti | **Not connected** | **Not connected** | Adapter stub; checkout shows "Not connected" and server rejects. Implement ePayment initiate + lookup verification to enable. |

> **Live store today:** Cash on Delivery works out of the box for physical orders. eSewa and Khalti need a real integration in `lib/payments/adapters.ts` before they can accept money. Fake test payments can never be switched on accidentally in production.

### Database
- `prisma/schema.prisma` — canonical schema, `provider = "sqlite"` for zero-config local development.
- `prisma/schema.postgres.prisma` — **auto-generated, gitignored** copy with `provider = "postgresql"`, produced by `scripts/db-run.mjs` whenever `DATABASE_URL` starts with `postgres://` / `postgresql://`. The same schema definitions work on both engines, so local dev and production stay identical.
- All money is stored as **integer paisa** (`pricePaisa`, `costPaisa`, `totalPaisa`, …); 1 NPR = 100 paisa.
- `Product.pricePaisa` is **nullable**: `null` means **Price TBA** (the product is visible and browsable but cannot be added to a cart or ordered; cart/checkout APIs return HTTP 409). Existing cart lines whose product later becomes TBA are flagged `priceTba` / `available: false` so checkout is blocked until they are removed.
- `Product.costPaisa` and `ProductVariant.costPaisa` are **admin-only** (CP). `toProductDTO()` returns `costPaisa: null` unless called with `{ includeCost: true }`, which only admin pages/APIs do — public product APIs and the storefront never receive CP values.
- Display prices, stock checks, variant ownership, shipping fees, order totals and inventory decrements are verified/recomputed server-side inside a Prisma transaction.
- Stock is decremented atomically (`updateMany` with `quantity >= qty`) when an order is placed; low stock = `quantity <= lowStockThreshold`.
- Order numbers look like `SN-261228-K7QX`; access tokens are 24 random bytes (hex).

Models: `User`, `Category`, `Product`, `ProductImage`, `ProductVariant`, `Inventory`, `Cart`, `CartItem`, `Address`, `Order`, `OrderItem`, `Payment`, `NewsletterSubscriber`.

#### Using PostgreSQL locally (optional)
Put a Postgres URL in `.env` as `DATABASE_URL` and run `npm run db:seed` (or `db:push`). No schema edits needed. `db:reset` refuses to run against Postgres; use `db:push` for schema changes in production.

### Image storage
`lib/storage.ts` + `POST /api/admin/upload`:
- `STORAGE_PROVIDER="local"` (local default) writes to `public/uploads/` with random filenames.
- `STORAGE_PROVIDER="cloudinary"` plus `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, optional `CLOUDINARY_FOLDER` uploads product images via signed Cloudinary REST calls (no SDK dependency).
- **Render's filesystem is ephemeral**, so the Blueprint sets `STORAGE_PROVIDER=cloudinary`. On Render (and whenever Cloudinary is selected without credentials) local writes are **refused with a clear 503 error** instead of silently saving files that vanish on the next deploy/restart. Product images can still be added by pasting a hosted image URL. Seeded artwork lives in `public/art/…` and ships with the repo, so it is always available.
- Allowed types: JPG, PNG, WebP, AVIF, GIF (max 5 MB). SVG uploads are blocked.

### Product durability (waterproof · heat-resistant · weatherproof)
- **Where it lives in the data:** `prisma/seed.ts` defines shared `VINYL_DURABILITY` specs (`Waterproof`, `Heat-resistant`, `Weatherproof`) spread into every band sticker and sticker, plus equivalent specs on both laptop wraps and all four wall murals. Descriptions for those lines state the same claims.
- `getDurability()` in `lib/product-display.ts` provides the category-specific information for band stickers, original stickers, laptop wraps and wall murals. `components/product/durability-strip.tsx` renders it in the product details. The category descriptions, wall mural page and FAQ also cover these claims.
- **Scope is honest:** tees/hoodies/totes (fabric), enamel badges and paper posters do not get the vinyl weather claims. NOTE: if you change the durability copy or specs, re-run `npm run db:seed` (or edit the products in admin on a live store) so the product specs match.

---

## 3. Environment variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical public URL used in metadata, JSON-LD, sitemap, `robots.txt`, OG images. Falls back to `RENDER_EXTERNAL_URL` on Render, then `http://localhost:3000`. |
| `DATABASE_URL` | `file:./dev.db` (SQLite) locally; `postgresql://…` on Render. Selects the Prisma provider. |
| `AUTH_SECRET` | HMAC secret for admin JWT sessions. **32+ random characters in production** (placeholder/short values are rejected). `openssl rand -base64 32`. |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | Admin account created/synced by the seed. Production refuses weak/default passwords (12+ chars). |
| `PAYMENT_COD_ENABLED` | Enable Cash on Delivery. |
| `PAYMENT_TEST_MODE`, `PAYMENT_TEST_ALLOW_IN_PRODUCTION` | Test checkout flags — both `false` on Render. |
| `PAYMENT_BANK_TRANSFER_ENABLED`, `BANK_TRANSFER_DETAILS` | Optional manual bank transfer. |
| `ESEWA_*`, `KHALTI_*` | Reserved credentials for future gateway integration. Adapters remain disabled until implemented. |
| `STORAGE_PROVIDER`, `CLOUDINARY_*` | Image storage (`cloudinary` on Render). |
| `SHIPPING_FREE_THRESHOLD` | Free-shipping threshold in NPR (default 2500). |
| `PORT` | Set automatically by Render; `next start` binds to it. |

Shipping rates by province (NPR): Bagmati 80 · Gandaki / Lumbini / Madhesh / Koshi 120 · Karnali / Sudurpashchim 180. Free above the threshold. Configured in `lib/shipping.ts`.

---

## 4. Deploy to Render

Everything needed is committed: `render.yaml` (Render Blueprint), `scripts/db-run.mjs` (PostgreSQL schema sync + first-run seed), `/api/health` (health check), Node version pin, and production guards for secrets/admin password.

### Step 1 — Push to GitHub

The repo is already initialised on branch `main` with an initial commit. Create an empty GitHub repo and push:

```bash
# Option A — GitHub CLI (after `gh auth login`)
gh repo create stickynepal --private --source=. --remote=origin --push

# Option B — GitHub website: create an empty repo (no README), then:
git remote add origin https://github.com/<your-username>/stickynepal.git
git push -u origin main
```

`.gitignore` keeps `.env`, `prisma/dev.db`, `.next`, `node_modules`, runtime uploads, the generated Postgres schema and stray raw image files out of git. `public/art/…` (product art, band stickers, wall murals, band posters), `scripts/assets/` and `.env.example` **are** committed.

### Step 2 — Apply the Blueprint on Render

1. Sign in at [dashboard.render.com](https://dashboard.render.com) → **New** → **Blueprint**.
2. Connect GitHub and pick the `stickynepal` repo. Render reads `render.yaml` and shows a **`stickynepal-db` Postgres (free, Singapore)** + **`stickynepal` web service (free, Node, Singapore)**.
3. Fill the prompted values (`sync: false`):
   - **`ADMIN_PASSWORD`** — your own strong admin password (12+ characters, not `StickyAdmin#2026`). Required; the build fails with a clear message if it is weak. Later changes to this value + a redeploy rotate the admin login.
   - **`CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET`** — optional. Add them to enable product-image uploads in admin. If left blank, uploads show a clear error and you can paste hosted image URLs in the product form instead.
   - **`NEXT_PUBLIC_SITE_URL`** — leave blank for now if you don't have a custom domain yet (see Step 3).
4. Click **Apply**. Render provisions both resources and runs the first build:

   ```
   build: npm ci --include=dev && npm run deploy:db && npm run build
   start: npm start
   health check: /api/health
   ```

   What `npm run deploy:db` does on every deploy:
   - sees the `postgresql://` `DATABASE_URL`, generates `prisma/schema.postgres.prisma` and the PostgreSQL Prisma client;
   - runs `prisma db push` to sync tables (non-destructive);
   - runs the seed in **if-empty** mode — first deploy: creates the 7 categories, 37 products (incl. the 6 Band Stickers and the 12-Piece Sticker Sheet) and the admin account from `ADMIN_EMAIL`/`ADMIN_PASSWORD`; later deploys: detects existing products and **skips the catalogue seed** (orders, stock, products and settings are preserved), only syncing the admin account from env.
5. When the deploy goes live, open `https://<your-service>.onrender.com` and log in at `/admin/login` with `admin@stickynepal.com` and the `ADMIN_PASSWORD` you entered.
6. `GET /api/health` returns `{"status":"ok","database":"up"}` (Render uses it for health checks, and it doubles as a DB connectivity check).

### Step 3 — After first deploy (recommended)

- **Set `NEXT_PUBLIC_SITE_URL`**: copy your service URL (e.g. `https://stickynepal.onrender.com`, or your custom domain) into the web service's **Environment** tab and save. Render rebuilds; canonical links, Open Graph URLs, sitemap and `robots.txt` then use that exact URL. Until then the server falls back to `RENDER_EXTERNAL_URL` at runtime.
- **Custom domain**: Render Dashboard → service → **Settings → Custom Domains**, add the domain, then set `NEXT_PUBLIC_SITE_URL` to `https://yourdomain.com` and redeploy.
- **Backups**: free Postgres has no backups. Upgrade the database to a paid plan for production use and automated backups.

### Blueprint at a glance (`render.yaml`)

| Setting | Value |
| --- | --- |
| Database | `stickynepal-db`, Postgres 16, plan `free`, region `singapore` |
| Web service | `stickynepal`, `runtime: node`, plan `free`, region `singapore`, branch `main` |
| Node version | `22.14.0` (`NODE_VERSION`) |
| Build | `npm ci --include=dev && npm run deploy:db && npm run build` |
| Start | `npm start` (Next.js reads `PORT`; binds `0.0.0.0`) |
| Health check | `/api/health` |
| Auto deploy | every push to `main` |
| Payments | `PAYMENT_COD_ENABLED=true`; `PAYMENT_TEST_MODE=false`; `PAYMENT_TEST_ALLOW_IN_PRODUCTION=false`; bank transfer off; eSewa/Khalti not connected |
| Storage | `STORAGE_PROVIDER=cloudinary` (credentials optional, prompted) |
| Secrets | `AUTH_SECRET` generated by Render; `ADMIN_PASSWORD` and Cloudinary keys entered in the dashboard |

### Render free-plan caveats (important)

- **Free Render Postgres expires 30 days after creation** (1 GB). Upgrade it to a paid instance before it expires to keep the data; after expiry there is a 14-day grace period, then Render deletes it. Use a paid plan for a real store.
- **Free web services spin down after 15 minutes idle** — the next visit takes ~1 minute to wake. They have an **ephemeral filesystem**: restarts/redeploys lose local files (admin uploads). That's why the DB lives in Postgres, uploads require Cloudinary, and all seeded artwork is committed under `public/art/`.
- Render's free web services also have monthly instance-hour/bandwidth limits and no shell access (use the dashboard's Environment and Logs tabs).
- The Blueprint pins region `singapore` (closest to Nepal). Change it in `render.yaml` before the first deploy if you prefer another region — it cannot be changed afterwards.
- **Do not** commit `.env` or paste the demo payment flags into production. Test checkout is fake money; real eSewa/Khalti integration is intentionally not implemented yet (see Payments above).

### Deploying elsewhere (any Node host with PostgreSQL)

Set `DATABASE_URL` (PostgreSQL), `AUTH_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` (12+ chars), `PAYMENT_COD_ENABLED=true`, `PAYMENT_TEST_MODE=false`, `NEXT_PUBLIC_SITE_URL`, then:

```bash
npm ci --include=dev && npm run deploy:db && npm run build
npm start                       # respects PORT; binds 0.0.0.0
```

Prefer a persistent disk or Cloudinary for uploads. The same flow works on Railway, Fly.io, Koyeb, a VPS, etc.

---

## 5. Artwork & supplied assets

- **Original product artwork** — stickers (6) + the 12-piece sticker sheet, badges (5), merch garments/tote (4), laptop wraps (2) and posters (4) are original vector art generated by `scripts/generate-art.mjs` (`npm run art`) into `public/art/products/…`.
- **Band Stickers (6 products, flagship)** — generated in-house by `scripts/art/band-stickers.mjs` (vector SVG rasterised to 1000×1000 PNG mockups, two per sticker: matte `-1.png` and holographic `-2.png`, written to `public/art/band-stickers/`). Four collage designs embed the supplied band-poster photos; Prism and The Wall are vector-drawn with arc-placed lettering. They are **unofficial, fan-made tribute artwork**, not affiliated with or endorsed by Pink Floyd; each product's specs and page carry that note. Every band sticker has two variants: Matte Vinyl (default) and Holographic — both **Price TBA** for now.
- **Wall murals (4 products)** — café/studio scene plus flat printed-panel previews generated by `scripts/art/wallpapers.mjs` into `public/art/wallpapers/` (`*-scene.png`, `*-panels.png` + SVG sources), rendered 1400×1680. These are product photos for the physical peel-and-stick murals, not screen wallpapers.
- **Band Posters series (5 products)** — Pink Floyd tribute posters supplied by the store owner, optimized into `public/art/band-posters/`. They are **unofficial, fan-made tribute artwork**, not affiliated with or endorsed by the bands. The store owner is responsible for confirming rights/permissions before selling prints. They live in the `Band Posters` category, have their own homepage section, and can be edited/removed in admin. The separate hand-drawn submissions (Icarus Fall and the hand-drawn Radiohead poster) were intentionally **not** included, and no hand-drawn artwork is used anywhere.
- **Brand marks & OG images** — `public/art/brand/`, `public/icon.png`, `public/apple-icon.png`, `public/favicon.svg`, `public/og/home.png`, `public/og/shop.png`, all from `scripts/art/brand.mjs`.
- **Hero sculpture photo** — *Michelangelo David crop.jpg* by George M. Groutas, CC BY 2.0, via Wikimedia Commons; cropped, desaturated, contrast-graded and textured into `public/art/brand/david.jpg`. Full attribution on `/credits`.
- **Fonts** — self-hosted with `@fontsource` (no Google Fonts network requests): Anton, Pirata One, Barlow Condensed, Instrument Serif, JetBrains Mono, Space Grotesk.
- **Icons** — Lucide (ISC).

---

## 6. Project structure

```
app/
  layout.tsx                 root (metadata, fonts, body)
  globals.css                design tokens, textures, buttons, reduced motion
  sitemap.ts, robots.ts
  (site)/                    storefront group
    layout.tsx               StoreProvider + header/footer/cart/search/toasts
    template.tsx             page transition
    page.tsx                 homepage
    shop/, product/[slug]/, wallpapers/ (mural landing)
    checkout/, order/[orderNumber]/
    about/, contact/, faqs/, shipping/, credits/, account/
  admin/
    login/page.tsx
    (dashboard)/layout.tsx   auth guard + AdminShell
    (dashboard)/page.tsx     dashboard stats
    (dashboard)/products/, products/new/, products/[id]/
    (dashboard)/inventory/
    (dashboard)/categories/
    (dashboard)/orders/, orders/[id]/
  api/
    auth/login, auth/logout, cart, products, products/[id], categories, categories/[id],
    orders, orders/[id], admin/upload, admin/inventory, health, search, newsletter
components/
  home/ (hero, sticker-peel, sticker-peel-scene, featured-products, category-panels, band-posters, studio-note)
  product/ (product-gallery, product-purchase, durability-strip, recently-viewed)
  shop/ (shop-client)
  checkout/ (checkout-client)
  info/ (faq-accordion, contact-composer, info-hero)
  order/ (print-button)
  admin/ (admin-login-form, admin-shell, products-table, product-form, inventory-manager, category-manager, orders-table, order-status-updater)
  cart-drawer, search-overlay, header, footer, product-card, store-provider, …
lib/
  db, auth, cart, orders, products, shipping, money, validations, storage, admin-products,
  cutouts, inventory-limits, product-display, payments/{types,adapters,index}, constants, types
prisma/
  schema.prisma              canonical schema (SQLite provider, works for both engines)
  seed.ts                    7 categories, 37 physical products (SP/CP/TBA pricing), admin; if-empty + strict modes for deploys
  schema.postgres.prisma     auto-generated on Postgres hosts (gitignored)
scripts/
  db-run.mjs                 provider-aware Prisma helper (generate / push / seed / reset / deploy)
  generate-art.mjs, art/*.mjs   original SVG/PNG generator (incl. band-stickers.mjs, wallpapers.mjs)
  product-textures.mjs       generates transparent WebP cutouts from the original product art
  qa-shot.mjs                screenshot + console/overflow checker (local Chrome)
  qa-peel.mjs                responsive homepage and Three.js interaction checks (local Chrome)
  e2e.mjs                    full Playwright end-to-end QA script (local Chrome)
public/
  art/products, art/band-stickers, art/wallpapers, art/band-posters, art/brand, art/cutouts, og/, uploads/
render.yaml                  Render Blueprint (web service + Postgres)
.github/workflows/ci.yml     GitHub Actions: typecheck + build on SQLite
```

### Main routes
`/` · `/shop` · `/product/[slug]` · `/wallpapers` (physical mural landing) · `/checkout` · `/order/[orderNumber]` · `/about` · `/contact` · `/faqs` · `/shipping` · `/credits` · `/account` · `/admin/login` · `/admin` · `/admin/products` · `/admin/products/new` · `/admin/products/[id]` · `/admin/inventory` · `/admin/categories` · `/admin/orders` · `/admin/orders/[id]` · `/api/health`

---

## 7. Testing & QA

```bash
npm run typecheck        # strict TypeScript
npm run build            # production build (Prisma client generated for the active DB)
```

GitHub Actions (`.github/workflows/ci.yml`) runs `npm ci` → `npm run db:seed` (SQLite) → `npm run typecheck` → `npm run build` on every push to `main` and every pull request.

Use a disposable database when running the end-to-end suite. It creates test orders and changes inventory. To check the homepage and peel without touching stock, run `node scripts/qa-peel.mjs http://localhost:3005`. It checks small and large viewports, keyboard and pointer controls, reduced motion, and fallback behavior when WebGL is disabled or lost.

An end-to-end Playwright script (`scripts/e2e.mjs`) covers 30+ flows: home (Band Stickers flagship panel first, featured band stickers, 5 band posters with “Price TBA”), quick add picker, single-sticker variant add + cart persistence (Rs. 70 matte/holographic), lightbox, live search, shop filters/URL sync/empty state (37 products, Band Stickers = 6), **Price TBA** behaviour (cards show “Price TBA” and no quick-add; band sticker, mural, band poster, wrap, merch and sticker-sheet pages show the TBA panel, no Add to bag, and `POST /api/cart` is rejected with 409), **priced lines**: badges 58 mm Rs. 200 / 32 mm Rs. 100 (with negative delta), posters 12 × 18 in Rs. 200, **public `/api/products` never exposes CP**, **wall murals** landing (physical, TBA, two-panel variant, legacy download route returns 404), **laptop wrap** page (sizes, durability strip, no digital wording), COD checkout (paid shipping under Rs. 2,500), free-shipping threshold + physical-only Test-payment checkout (cart built from badges/posters), admin protection, login, dashboard, products table shows CP and “Price TBA”, quick stock add/remove/set/threshold, inventory page, categories create/delete, product create with stock (incl. CP + TBA edit) + image upload API (non-image rejected) + delete, order detail + inline status update, newsletter, mobile 390px overflow/nav/filter drawer/band sticker page, info pages, sitemap/robots (band stickers, band posters, murals, wraps; no legacy routes). It needs Google Chrome installed locally and `PAYMENT_TEST_MODE=true` + `PAYMENT_TEST_ALLOW_IN_PRODUCTION=true` in `.env` (as shipped in the local `.env`):

```bash
npm run build
npx next start -p 3005          # in one terminal
node scripts/e2e.mjs http://localhost:3005   # in another (uses local Chrome via playwright-core)
```

### Design references

- [Vercel Commerce](https://github.com/vercel/commerce) informed the shopping hierarchy and product cards.
- [Sticker Forge](https://github.com/CatsJuice/sticker-forge) informed the peel interaction.
- [Codrops Atmospheric Depth Gallery](https://github.com/houmahani/codrops-depth-gallery) informed the layering of the hero artwork.

The storefront uses StickyNepal’s existing product artwork and a custom Three.js scene.

To check Render's production mode locally (`NODE_ENV=production`, sqlite, test checkout off, real secret), run with your own `.env` values: `npm run build && npm start` — the local `.env` has a random `AUTH_SECRET` and the two test flags enabled for this.

---

## 8. Deliberate limits / next steps

- **Customer accounts**: checkout is guest-first; each order gets a private confirmation/token link. `/account` explains this. Saved addresses/order history for customers is a future feature.
- **Email**: no transactional email provider is wired; the site never claims to have emailed you. Add Resend/Postmark inside order creation later.
- **eSewa / Khalti**: deliberately disabled stubs until real signed integrations are implemented. Do not enable them by simply marking `enabled` — complete the callback/verification flow.
- **Uploads on Render**: product images need Cloudinary (local uploads are refused on ephemeral hosts). Local development still writes to `public/uploads/`.
- **Durability claims**: seeded specs/copy describe the intended vinyl materials (waterproof, heat-resistant, weatherproof). Confirm the claims against your actual print supplier's laminate before trading, and remember to update the seeded products (or edit them in admin) if the materials change.
- **Band stickers & band posters**: unofficial fan-made tribute pieces — confirm rights/permissions before commercial sale and keep the "not affiliated / not endorsed" note on every listing.
- **Inventory reservations**: stock is checked/decremented at order creation; unpaid COD orders reserve stock immediately. If unpaid orders should release stock after a timeout, add a scheduled job that cancels stale pending orders and restores inventory.
- **Single instance**: admin rate limiting and other ephemeral state live in memory; run one web instance (the default) unless you move that state to a shared store.

---

© StickyNepal — Made for the creatively restless.
