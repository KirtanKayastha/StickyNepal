// StickyNepal end-to-end QA — runs against a live server: node scripts/e2e.mjs http://localhost:3005
import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const BASE = process.argv[2] || "http://localhost:3005";
const SHOTS = path.join(os.tmpdir(), "opencode", "e2e");
fs.mkdirSync(SHOTS, { recursive: true });

const browser = await chromium.launch({
  executablePath: process.env.CHROME_EXECUTABLE || "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true
});
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
const consoleErrors = [];
page.on("pageerror", (e) => consoleErrors.push(`pageerror: ${e.message}`));
page.on("console", (msg) => {
  if (msg.type() === "error") {
    const text = msg.text();
    if (!text.includes("favicon") && !text.includes("Download is starting")) consoleErrors.push(text.slice(0, 220));
  }
});

const results = [];
let failed = 0;
async function step(name, fn) {
  try {
    await fn();
    results.push(`✓ ${name}`);
    console.log(`✓ ${name}`);
  } catch (e) {
    failed++;
    results.push(`✗ ${name}: ${e.message.split("\n")[0]}`);
    console.log(`✗ ${name}: ${e.message.split("\n")[0]}`);
    await page.screenshot({ path: path.join(SHOTS, `FAIL-${results.length}.png`) }).catch(() => {});
  }
}
function assert(cond, msg) {
  if (!cond) throw new Error(msg || "Assertion failed");
}
async function apiCart() {
  const res = await context.request.get(`${BASE}/api/cart`);
  return (await res.json()).cart;
}
async function apiProducts() {
  const res = await context.request.get(`${BASE}/api/products`);
  return (await res.json()).products;
}
async function poll(fn, check, timeout = 6000) {
  const start = Date.now();
  let last;
  while (Date.now() - start < timeout) {
    last = await fn();
    if (check(last)) return last;
    await page.waitForTimeout(200);
  }
  return last;
}
async function closeDrawerIfOpen() {
  const heading = page.getByRole("heading", { name: "Your Bag" });
  if (await heading.isVisible().catch(() => false)) {
    await page.keyboard.press("Escape");
    await heading.waitFor({ state: "hidden" });
  }
}

const cleanupFiles = [];
const TBA_SLUGS = [
  "pink-floyd-prism-sticker",
  "pink-floyd-psychedelic-sticker",
  "pink-floyd-wall-sticker",
  "pink-floyd-dark-collage-sticker",
  "pink-floyd-zine-sticker",
  "pink-floyd-street-sticker",
  "sticker-sheet-12",
  "stickynepal-graphic-tee",
  "underground-oversized-tee",
  "experimental-art-hoodie",
  "stickynepal-tote-bag",
  "third-eye-laptop-wrap",
  "glitch-arcade-laptop-wrap",
  "pink-floyd-dark-collage",
  "pink-floyd-fantastic",
  "pink-floyd-zine-wall",
  "pink-floyd-psychedelic",
  "pink-floyd-street",
  "purple-dimension-wallpaper",
  "glitch-arcade-wallpaper",
  "third-eye-temple-wallpaper",
  "midnight-geometry-wallpaper"
];

try {
  /* ───────── 1. HOME ───────── */
  await step("Home loads: hero, Band Stickers flagship panel, featured TBA band stickers, 5 TBA band posters", async () => {
    await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
    assert((await page.locator("h1").innerText()).includes("YOUR WORLD"), "hero heading missing");
    assert(await page.getByRole("heading", { name: /Pick your/i }).count(), "category heading missing");
    assert(await page.getByRole("heading", { name: /Fresh off/i }).count(), "featured heading missing");
    assert(await page.locator("#categories a[href='/shop?category=band-stickers']").count(), "Band Stickers category panel missing");
    assert(await page.locator("#categories a[href='/shop?category=band-stickers']").getByText(/Unofficial fan-made tributes/i).count(), "unofficial tribute badge missing on Band Stickers panel");
    const categories = await page.locator("#categories a[href^='/shop?category=']").evaluateAll((els) => els.map((e) => e.getAttribute("href")));
    assert(categories[0] === "/shop?category=band-stickers", `Band Stickers should be the first category panel, got ${categories[0]}`);
    assert(await page.locator("#fresh a[aria-label='View Pink Floyd — Prism Sticker']").count(), "Prism Sticker missing from featured grid");
    const freshText = await page.locator("#fresh").innerText();
    assert(/Rs\.\s?\d/.test(freshText), "featured grid should include items with live prices");
    assert(/Price TBA/i.test(freshText), "featured TBA band stickers should show Price TBA");
    assert(await page.locator("#band-posters").count(), "band posters section missing");
    assert((await page.locator("#band-posters a[href^='/product/']").count()) === 5, "expected 5 band poster cards on homepage");
    const bpText = await page.locator("#band-posters").innerText();
    assert(/Price TBA/i.test(bpText) && !/Rs\.\s?\d/.test(bpText), "band posters section should show Price TBA and no invented price");
    assert((await page.locator("#wallpapers").count()) === 0 && (await page.locator("#artist-editions").count()) === 0, "removed sections should not be present");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert(overflow <= 0, `horizontal overflow ${overflow}px`);
    await page.screenshot({ path: path.join(SHOTS, "home-desktop.png") });
  });

  /* ───────── 2. PUBLIC API + PRICING DATA ───────── */
  await step("Public /api/products: 37 products, new SPs, TBA flags and NO cost price leaked", async () => {
    const res = await context.request.get(`${BASE}/api/products`);
    assert(res.status() === 200, `products API status ${res.status()}`);
    const raw = await res.text();
    const products = JSON.parse(raw).products;
    assert(products.length === 37, `expected 37 products, got ${products.length}`);
    // CP must never be exposed on the public API: every costPaisa is null (or absent)
    assert(products.every((p) => p.costPaisa == null), "public API exposes a product costPaisa");
    assert(products.every((p) => p.variants.every((v) => v.costPaisa == null)), "public API exposes a variant costPaisa");
    assert(!/"costPaisa":\s*[1-9]/.test(raw), "public API JSON contains a non-zero costPaisa value");

    const bySlug = Object.fromEntries(products.map((p) => [p.slug, p]));
    const tba = products.filter((p) => p.priceTba || p.pricePaisa == null);
    assert(tba.length === 22, `expected 22 TBA products, got ${tba.length}`);
    assert(tba.every((p) => p.pricePaisa === null && p.minPricePaisa === null && p.maxPricePaisa === null), "TBA products must have null prices");
    assert(tba.every((p) => p.variants.every((v) => v.pricePaisa == null)), "TBA variants must have null pricePaisa");
    for (const slug of TBA_SLUGS) {
      const p = bySlug[slug];
      assert(p, `missing TBA product ${slug}`);
      assert(p.priceTba === true && p.pricePaisa === null, `${slug} should be Price TBA`);
    }
    const priced = products.filter((p) => p.pricePaisa != null);
    assert(priced.length === 15, `expected 15 priced products, got ${priced.length}`);

    // Single stickers: Rs. 70 per piece (both finishes)
    for (const slug of ["third-eye", "total-chaos", "lost-in-space", "mind-control", "no-signal", "stay-weird"]) {
      const p = bySlug[slug];
      assert(p.pricePaisa === 7000 && p.minPricePaisa === 7000 && p.maxPricePaisa === 7000, `${slug} should be Rs. 70`);
      assert(p.variants.length === 2 && p.variants.every((v) => v.pricePaisa === 7000), `${slug} variants should all be Rs. 70`);
    }
    // Badges: 58 mm Rs. 200 (default), 32 mm Rs. 100 (negative delta)
    for (const slug of ["chaos-club", "no-rules", "alien-society", "anti-social", "space-cadet"]) {
      const p = bySlug[slug];
      assert(p.pricePaisa === 20000, `${slug} base SP should be Rs. 200`);
      const v58 = p.variants.find((v) => v.label === "58 mm");
      const v32 = p.variants.find((v) => v.label === "32 mm");
      assert(v58 && v58.pricePaisa === 20000 && v58.isDefault, `${slug} 58 mm should be default at Rs. 200`);
      assert(v32 && v32.pricePaisa === 10000 && v32.priceDeltaPaisa === -10000, `${slug} 32 mm should be Rs. 100 via -100 delta`);
      assert(p.minPricePaisa === 10000 && p.maxPricePaisa === 20000, `${slug} range should be Rs. 100–200`);
    }
    // Posters: single 12 × 18 in variant at Rs. 200
    for (const slug of ["total-chaos-poster", "the-third-eye", "lost-civilization", "after-dark"]) {
      const p = bySlug[slug];
      assert(p.pricePaisa === 20000 && p.minPricePaisa === 20000 && p.maxPricePaisa === 20000, `${slug} should be Rs. 200`);
      assert(p.variants.length === 1 && p.variants[0].label === "12 × 18 in" && p.variants[0].pricePaisa === 20000, `${slug} should have a single 12 × 18 in variant at Rs. 200`);
    }
    // Sticker sheet: TBA, single variant
    const sheet = bySlug["sticker-sheet-12"];
    assert(sheet && sheet.category.slug === "stickers" && sheet.variants[0].sku === "SN-STK-007-SHEET", "sticker sheet product shape wrong");
    assert(products.find((p) => p.slug === "third-eye").category.slug === "stickers", "third-eye should be in stickers");
    assert(!raw.toLowerCase().includes("cost price"), "public API mentions cost price");
  });

  /* ───────── 3. QUICK ADD + CART ───────── */
  await step("Quick add (multi-variant) opens picker on Third Eye (Rs. 70) and adds to bag", async () => {
    await page.goto(`${BASE}/shop?category=stickers`, { waitUntil: "networkidle" });
    const card = page.locator("main article").filter({ has: page.locator('a[aria-label="View Third Eye"]') }).first();
    await card.scrollIntoViewIfNeeded();
    const cardText = await card.innerText();
    assert(/Rs\. 70/.test(cardText), `Third Eye card should show Rs. 70, got: ${cardText.slice(0, 80)}`);
    const trigger = card.getByRole("button", { name: "Choose options to add Third Eye to bag" });
    const dialog = page.getByRole("dialog", { name: "Third Eye", exact: true });
    await trigger.click();
    await dialog.waitFor();
    const select = dialog.getByLabel("Choose an option");
    const options = await select.locator("option").allInnerTexts();
    assert(options.length === 2 && options.every((o) => /Rs\. 70/.test(o)), `variant options should show Rs. 70: ${options.join(" | ")}`);
    await select.selectOption({ label: "Holographic · Rs. 70" });
    assert(/Holographic\s+Rs\. 70/.test(await dialog.locator("p[aria-live]").innerText()), "selected finish is missing from the price summary");
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    assert(await trigger.evaluate((button) => button === document.activeElement), "closing the picker did not return focus to its opener");
    await trigger.click();
    await select.selectOption({ label: "Matte Vinyl · Rs. 70" });
    await dialog.getByRole("button", { name: "Add to bag", exact: true }).click();
    await page.getByRole("heading", { name: "Your Bag" }).waitFor({ timeout: 6000 });
    await dialog.waitFor({ state: "hidden" });
    assert((await apiCart()).items[0].variantLabel === "Matte Vinyl", "quick add put the wrong finish in the bag");
    assert((await page.getByRole("button", { name: /Open shopping bag/ }).getAttribute("aria-label")).includes("1 item"), "cart count not 1");
    await page.keyboard.press("Escape");
    await page.getByRole("heading", { name: "Your Bag" }).waitFor({ state: "hidden" });
  });

  await step("Sticker sheet card is TBA with no quick-add; stickers category shows 7 products", async () => {
    await page.goto(`${BASE}/shop?category=stickers`, { waitUntil: "networkidle" });
    assert((await page.locator("main article").count()) === 7, `expected 7 sticker products, got ${await page.locator("main article").count()}`);
    const sheet = page.locator("main article").filter({ has: page.locator('a[aria-label="View Sticker Sheet — 12-Piece"]') }).first();
    assert(await sheet.count(), "Sticker Sheet card missing");
    const text = await sheet.innerText();
    assert(/Price TBA/.test(text), "Sticker Sheet card should show Price TBA");
    assert((await sheet.locator("button").count()) === 0, "TBA card must not have a quick-add button");
  });

  /* ───────── 4. PRODUCT PAGE + CART ───────── */
  await step("Product page Third Eye: Holo variant Rs. 70, add to bag, persistence, qty increment", async () => {
    await page.goto(`${BASE}/product/third-eye`, { waitUntil: "networkidle" });
    assert((await page.locator("h1").innerText()).includes("THIRD EYE"), "product title missing");
    const body = await page.locator("main").innerText();
    assert(/Rs\. 70/.test(body), "Third Eye page should show Rs. 70");
    assert(!/249|309/.test(body), "stale old price found on Third Eye page");
    const holo = page.getByRole("button", { name: /Holographic/ });
    assert(/Rs\. 70/i.test(await holo.innerText()), "Holographic option should be labelled Rs. 70");
    await holo.click();
    await page.getByRole("button", { name: /^Add to bag$/i }).click();
    await page.getByRole("heading", { name: "Your Bag" }).waitFor({ timeout: 6000 });
    await page.keyboard.press("Escape");
    await page.getByRole("heading", { name: "Your Bag" }).waitFor({ state: "hidden" });
    let cart = await poll(apiCart, (c) => c && c.itemCount === 2);
    assert(cart.itemCount === 2, `expected 2 items, got ${cart?.itemCount}`);
    assert(cart.subtotalPaisa === 7000 + 7000, `unexpected subtotal ${cart.subtotalPaisa}`);
    // reload confirms persistence
    await page.reload({ waitUntil: "networkidle" });
    assert((await page.getByRole("button", { name: /Open shopping bag/ }).getAttribute("aria-label")).includes("2 items"), "cart count lost after reload");
    // open drawer + increase holographic quantity
    await page.getByRole("button", { name: /Open shopping bag/ }).click();
    const holoRow = page.locator("aside li", { hasText: "Holographic" });
    await holoRow.getByRole("button", { name: /Increase quantity of Third Eye/ }).click();
    cart = await poll(apiCart, (c) => c && c.itemCount === 3);
    assert(cart.itemCount === 3, "qty increment failed");
    assert(cart.subtotalPaisa === 7000 + 7000 * 2, `subtotal after increment wrong: ${cart.subtotalPaisa}`);
    await page.keyboard.press("Escape");
    await page.getByRole("heading", { name: "Your Bag" }).waitFor({ state: "hidden" });
  });

  await step("Fullscreen gallery supports keyboard navigation, Escape and focus return", async () => {
    const trigger = page.getByRole("button", { name: "Open fullscreen preview of Third Eye", exact: true });
    const viewer = page.getByRole("dialog", { name: /fullscreen image viewer/i });
    await trigger.click();
    await viewer.getByText("1 / 2", { exact: true }).waitFor();
    await page.keyboard.press("ArrowRight");
    await viewer.getByText("2 / 2", { exact: true }).waitFor();
    await page.keyboard.press("ArrowLeft");
    await viewer.getByText("1 / 2", { exact: true }).waitFor();
    await page.keyboard.press("Escape");
    await viewer.waitFor({ state: "hidden" });
    assert(await trigger.evaluate((button) => button === document.activeElement), "fullscreen gallery did not return focus");
  });

  /* ───────── 5. SEARCH ───────── */
  await step("Search overlay opens with '/' and finds band products live", async () => {
    await page.keyboard.press("/");
    const dialog = page.getByRole("dialog", { name: "Search StickyNepal" });
    const input = dialog.locator("#site-search");
    await input.waitFor({ timeout: 4000 });
    await input.fill("band");
    const result = dialog.getByRole("link", { name: /Pink Floyd.*Price TBA/i }).first();
    await result.waitFor({ timeout: 6000 });
    await page.screenshot({ path: path.join(SHOTS, "search.png") });
    await page.keyboard.press("Escape");
    await input.waitFor({ state: "hidden" });
  });

  /* ───────── 6. SHOP FILTERS & SORTS ───────── */
  await step("Shop: category, search, sort (TBA last) and URL query sync", async () => {
    await page.goto(`${BASE}/shop?category=band-posters`, { waitUntil: "networkidle" });
    assert((await page.locator("h1").innerText()).includes("BAND POSTERS"), "category heading missing");
    assert((await page.locator("main article").count()) === 5, `expected 5 band posters, got ${await page.locator("main article").count()}`);
    const tbaText = await page.locator("main").innerText();
    assert(/Price TBA/.test(tbaText) && !/Rs\.\s?\d/.test(tbaText), "band posters shop should show Price TBA only");
    const search = page.getByRole("searchbox", { name: "Search products" });
    await search.pressSequentially("Zine Wall", { delay: 28 });
    await page.getByText("1 piece", { exact: true }).waitFor();
    assert(await search.inputValue() === "Zine Wall", "live filtering dropped characters while typing");
    assert((await page.locator("main article").count()) === 1, "search in shop did not narrow to 1");
    assert(page.url().includes("q=Zine+Wall") || page.url().includes("q=Zine%20Wall"), "URL not synced with search");
    await page.getByRole("button", { name: "Clear search" }).click();
    await page.locator("aside").getByRole("button", { name: /^Posters/ }).click();
    await page.waitForTimeout(250);
    assert(page.url().includes("category=posters"), "URL not synced with category");
    assert((await page.locator("h1").innerText()).includes("POSTERS"), "heading did not update");
    const posterCount = await page.locator("main article").count();
    assert(posterCount === 4, `expected 4 posters, got ${posterCount}`);
    await page.locator("#shop-sort").selectOption("price-desc");
    await page.waitForTimeout(250);
    assert(page.url().includes("sort=price-desc"), "sort not in URL");
    const posterTexts = await page.locator("main article").evaluateAll((els) => els.map((e) => e.innerText));
    assert(posterTexts.every((t) => /Rs\. 200/.test(t)), "every poster card should show Rs. 200");
    // empty state
    await page.locator("#shop-search").fill("zzzzzznotfound");
    await page.waitForTimeout(250);
    assert(await page.getByRole("heading", { name: /Nothing here/i }).count(), "empty state missing");
    await page.getByRole("button", { name: /Clear all filters/i }).first().click();
    await page.waitForTimeout(250);
    assert((await page.locator("main article").count()) === 37, `clear filters should show 37, got ${await page.locator("main article").count()}`);
    await page.locator("aside").getByRole("button", { name: /^Band Stickers/ }).click();
    await page.waitForTimeout(250);
    assert((await page.locator("h1").innerText()).includes("BAND STICKERS"), "Band Stickers heading missing");
    assert((await page.locator("main article").count()) === 6, `expected 6 band stickers, got ${await page.locator("main article").count()}`);
  });

  await step("Shop availability shows only priced products that can be purchased", async () => {
    await page.goto(`${BASE}/shop?avail=in-stock`, { waitUntil: "networkidle" });
    await page.getByText("15 pieces", { exact: true }).waitFor();
    assert(await page.getByRole("checkbox", { name: "Available to buy" }).isChecked(), "availability filter was not read from the URL");
    const cards = page.locator("main article");
    assert(await cards.count() === 15, "available products count is wrong");
    assert(await cards.getByText(/Price TBA|Sold out/).count() === 0, "availability filter includes an unpurchasable product");
  });

  await step("Shop price sorts: low→high starts at Rs. 70, high→low starts at Rs. 200, TBA items always last", async () => {
    await page.goto(`${BASE}/shop?sort=price-asc`, { waitUntil: "networkidle" });
    assert((await page.locator("#shop-sort").inputValue()) === "price-asc", "price-asc sort not read from URL");
    let texts = await page.locator("main article").evaluateAll((els) => els.map((e) => e.innerText));
    assert(texts.length === 37, `expected 37 cards, got ${texts.length}`);
    assert(/Rs\. 70/.test(texts[0]), `price-asc first card should be Rs. 70, got: ${texts[0].slice(0, 60)}`);
    assert(texts.slice(0, 15).every((t) => !/Price TBA/.test(t)), "priced items should come first in price-asc");
    assert(texts.slice(15).every((t) => /Price TBA/.test(t)), "all 22 TBA items should sink to the bottom in price-asc");
    await page.goto(`${BASE}/shop?sort=price-desc`, { waitUntil: "networkidle" });
    texts = await page.locator("main article").evaluateAll((els) => els.map((e) => e.innerText));
    assert(/Rs\. 200/.test(texts[0]), `price-desc first card should be Rs. 200, got: ${texts[0].slice(0, 60)}`);
    assert(texts.slice(15).every((t) => /Price TBA/.test(t)), "all 22 TBA items should sink to the bottom in price-desc");
  });

  /* ───────── 7. PRICE TBA BEHAVIOUR ───────── */
  await step("TBA cards across band stickers, merch, murals, band posters: Price TBA label and no quick-add", async () => {
    for (const [cat, expected] of [["band-stickers", 6], ["merch", 6], ["wallpapers", 4], ["band-posters", 5]]) {
      await page.goto(`${BASE}/shop?category=${cat}`, { waitUntil: "domcontentloaded" });
      const cards = page.locator("main article");
      await cards.first().waitFor();
      const n = await cards.count();
      assert(n === expected, `${cat}: expected ${expected} cards, got ${n}`);
      for (let i = 0; i < n; i++) {
        const c = cards.nth(i);
        const t = await c.innerText();
        assert(/Price TBA/.test(t), `${cat} card ${i + 1} missing Price TBA label`);
        assert(!/Rs\.\s?\d/.test(t), `${cat} card ${i + 1} shows a rupee price: ${t.slice(0, 80)}`);
        assert((await c.locator("button").count()) === 0, `${cat} card ${i + 1} has a quick-add button`);
      }
    }
  });

  await step("TBA product page (band sticker): Price TBA, no cart buttons, Ask-about panel, unofficial + durability copy", async () => {
    await page.goto(`${BASE}/product/pink-floyd-prism-sticker`, { waitUntil: "networkidle" });
    const h1 = await page.locator("h1").innerText();
    assert(h1.includes("PINK FLOYD") && h1.includes("PRISM STICKER"), `unexpected title: ${h1}`);
    const body = await page.locator("main").innerText();
    assert(/Unofficial fan-made tribute/i.test(body), "unofficial fan-made tribute disclaimer missing");
    assert(/7\.5 cm/i.test(body), "band sticker dimension spec missing");
    assert(/Waterproof/i.test(body) && /Heat-resistant/i.test(body), "durability callouts missing from specs");
    const strip = await page.locator("[data-product-durability]").innerText();
    assert(/BUILT FOR REAL LIFE/i.test(strip) && /WATERPROOF/i.test(strip) && /HEAT-RESISTANT/i.test(strip) && /ALL-WEATHER/i.test(strip), "durability strip copy missing");
    assert(await page.locator('[data-price-tba="true"]').count(), "Price TBA headline missing");
    assert(await page.locator("[data-tba-panel]").count(), "TBA ask-about panel missing");
    assert(/To be announced/i.test(body), "TBA sublabel missing");
    assert((await page.getByRole("button", { name: /^Add to bag$/i }).count()) === 0, "Add to bag should be hidden for TBA products");
    assert((await page.getByRole("button", { name: /Buy it now/i }).count()) === 0, "Buy it now should be hidden for TBA products");
    assert(!/Rs\./i.test(await page.locator("[data-tba-panel]").innerText()), "TBA ask-about panel should not mention a rupee price");
    assert((await page.locator("main button[aria-pressed]").evaluateAll((els) => els.every((e) => !/Rs\.\s?\d/i.test(e.textContent || "")))), "TBA variant buttons should not show variant prices");
    const ask = page.locator("[data-tba-panel]").getByRole("link", { name: /Ask about this piece/i });
    const href = await ask.getAttribute("href");
    assert(href && href.startsWith("/contact?topic=") && href.includes("subject="), `Ask link should pre-fill contact, got ${href}`);
    assert((await page.locator("[data-tba-panel] a[href^='mailto:hello@stickynepal.com']").count()) === 1, "mailto CTA missing in TBA panel");
    assert(/No payment is taken/i.test(await page.locator("[data-tba-panel]").innerText()), "TBA no-payment note missing");
    const jsonLd = await page.locator('script[type="application/ld+json"]').allInnerTexts();
    const productLd = jsonLd.find((s) => s.includes('"@type":"Product"') || s.includes('"@type": "Product"'));
    assert(productLd && !/"offers"/.test(productLd), "TBA product JSON-LD should not include offers");
    // variant buttons exist but carry no price
    const holo = page.getByRole("button", { name: /Holographic/ });
    await holo.click();
    assert((await holo.getAttribute("aria-pressed")) === "true", "variant selection should still work");
    await page.screenshot({ path: path.join(SHOTS, "tba-band-sticker.png") });
    const related = await page.locator("main a[href^='/product/']").evaluateAll((els) => els.map((e) => e.getAttribute("href")));
    assert(related.some((h) => h && h.includes("pink-floyd-")), "related band stickers missing");
  });

  await step("Server guard: POST /api/cart rejects TBA products with 409 (no cart change)", async () => {
    const before = await apiCart();
    const products = await apiProducts();
    for (const slug of ["pink-floyd-prism-sticker", "sticker-sheet-12", "experimental-art-hoodie", "purple-dimension-wallpaper", "pink-floyd-zine-wall"]) {
      const p = products.find((x) => x.slug === slug);
      assert(p, `missing product ${slug}`);
      const v = p.variants[0];
      const res = await context.request.post(`${BASE}/api/cart`, { data: { productId: p.id, variantId: v.id, quantity: 1 } });
      assert(res.status() === 409, `POST /api/cart for TBA ${slug} should be 409, got ${res.status()}`);
      const json = await res.json().catch(() => ({}));
      assert(/TBA|to be announced/i.test(json.error || ""), `409 error should mention TBA, got: ${json.error}`);
    }
    const after = await apiCart();
    assert(after.itemCount === before.itemCount && after.subtotalPaisa === before.subtotalPaisa, "rejected TBA adds must not touch the cart");
  });

  await step("Sticker sheet + band poster + laptop wrap + hoodie pages: TBA panel, no add-to-bag, honest copy", async () => {
    await page.goto(`${BASE}/product/sticker-sheet-12`, { waitUntil: "networkidle" });
    assert((await page.locator("h1").innerText()).includes("12-PIECE") || /STICKER SHEET/i.test(await page.locator("h1").innerText()), "sticker sheet title missing");
    const sheetBody = await page.locator("main").innerText();
    assert(/Price TBA/.test(sheetBody) && /12/.test(sheetBody), "sticker sheet TBA copy missing");
    assert(/custom stickers/i.test(sheetBody) && /hello@stickynepal\.com/i.test(sheetBody), "custom stickers mention missing on sticker sheet page");
    assert(await page.locator("[data-tba-panel]").count(), "sticker sheet TBA panel missing");
    assert((await page.getByRole("button", { name: /^Add to bag$/i }).count()) === 0, "sticker sheet should not be addable");
    assert(!/Rs\. 350|3,?500|Rs\. 3,?500/.test(sheetBody), "sticker sheet page must not expose its CP or invent a price");
    assert(!/Rs\./i.test(await page.locator("[data-tba-panel]").innerText()), "sticker sheet TBA panel should not show a price");
    await page.screenshot({ path: path.join(SHOTS, "tba-sticker-sheet.png") });

    // laptop wrap: sizes, durability strip, no digital wording, TBA panel
    await page.goto(`${BASE}/product/third-eye-laptop-wrap`, { waitUntil: "networkidle" });
    assert((await page.locator("h1").innerText()).includes("LAPTOP WRAP"), "laptop wrap title missing");
    const wrapBody = await page.locator("main").innerText();
    assert(/13 inch/i.test(wrapBody) && /15–16 inch/i.test(wrapBody), "laptop wrap size variants missing");
    assert(/BUILT FOR DAILY ABUSE/i.test(wrapBody), "laptop wrap durability strip missing");
    assert(!/digital|download/i.test(wrapBody), "stale digital/download wording found on laptop wrap page");
    assert(/Price TBA/.test(wrapBody) && (await page.locator("[data-tba-panel]").count()) === 1, "laptop wrap TBA panel missing");
    assert((await page.getByRole("button", { name: /^Add to bag$/i }).count()) === 0, "laptop wrap should not be addable while TBA");

    // hoodie: merch TBA
    await page.goto(`${BASE}/product/experimental-art-hoodie`, { waitUntil: "networkidle" });
    const hoodieBody = await page.locator("main").innerText();
    assert(/Price TBA/.test(hoodieBody) && (await page.locator("[data-tba-panel]").count()) === 1, "hoodie TBA panel missing");
    assert(!/Rs\./i.test(await page.locator("[data-tba-panel]").innerText()), "hoodie TBA panel should not show a price");
    assert((await page.getByRole("button", { name: /^Add to bag$/i }).count()) === 0, "hoodie should not be addable while TBA");
  });

  /* ───────── 8. WALLPAPERS (physical murals, TBA) ───────── */
  await step("Wallpapers are physical TBA murals: landing page + product page + legacy route 404", async () => {
    await page.goto(`${BASE}/wallpapers`, { waitUntil: "networkidle" });
    const landing = await page.locator("main").innerText();
    assert(/mural/i.test(landing), "wallpapers landing copy missing murals");
    assert(/Price TBA/i.test(landing), "wallpapers landing should show Price TBA");
    assert(!/From Rs\./i.test(landing), "wallpapers landing should not show a 'From Rs.' price while TBA");
    assert((await page.locator("a[href^='/product/']").count()) >= 4, "mural landing links missing");
    const legacy = await context.request.get(`${BASE}/api/wallpapers/purple-dimension/download?device=desktop`);
    assert(legacy.status() === 404, `legacy download route should be gone, got ${legacy.status()}`);
    await page.goto(`${BASE}/product/purple-dimension-wallpaper`, { waitUntil: "networkidle" });
    assert((await page.locator("h1").innerText()).includes("PURPLE DIMENSION"), "mural title missing");
    const body = await page.locator("main").innerText();
    assert(/2 × 4 ft/i.test(body) && /Two-Panel Set/i.test(body), "mural variant sizes missing");
    assert(/Waterproof/i.test(body) && /HEAT-RESISTANT/i.test(body), "mural durability callouts missing");
    assert(/Price TBA/.test(body) && (await page.locator("[data-tba-panel]").count()) === 1, "mural TBA panel missing");
    assert((await page.getByRole("button", { name: /^Add to bag$/i }).count()) === 0, "mural should not be addable while TBA");
    assert(!/Rs\./i.test(await page.locator("[data-tba-panel]").innerText()), "mural TBA panel should not show a price");
    await page.getByRole("button", { name: /Two-Panel Set/i }).first().click();
    await page.screenshot({ path: path.join(SHOTS, "tba-mural.png") });
  });

  /* ───────── 9. BADGES & POSTERS (priced) ───────── */
  await step("Badges: 58 mm Rs. 200 (default) and 32 mm Rs. 100; both add to bag with correct prices", async () => {
    await page.goto(`${BASE}/product/chaos-club`, { waitUntil: "networkidle" });
    assert((await page.locator("h1").innerText()).includes("CHAOS CLUB"), "badge title missing");
    let body = await page.locator("main").innerText();
    assert(/58 mm or 32 mm/i.test(body), "badge size spec missing");
    const b58 = page.getByRole("button", { name: /^58 mm/ });
    const b32 = page.getByRole("button", { name: /^32 mm/ });
    assert((await b58.getAttribute("aria-pressed")) === "true", "58 mm should be the default badge size");
    assert(/Rs\. 200/i.test(await b58.innerText()) && /Rs\. 100/i.test(await b32.innerText()), "badge option prices missing (58 mm Rs. 200 / 32 mm Rs. 100)");
    assert(/Rs\. 200/.test(body), "default badge price Rs. 200 not shown");
    await b32.click();
    body = await page.locator("main").innerText();
    assert(/Rs\. 100/.test(body), "32 mm price Rs. 100 not shown after switching");
    await page.getByRole("button", { name: /^Add to bag$/i }).click();
    await page.getByRole("heading", { name: "Your Bag" }).waitFor({ timeout: 6000 });
    let cart = await poll(apiCart, (c) => c && c.itemCount === 4);
    assert(cart.itemCount === 4 && cart.subtotalPaisa === 7000 + 14000 + 10000, `badge 32 mm cart math wrong: count ${cart?.itemCount}, subtotal ${cart?.subtotalPaisa}`);
    assert((await page.locator("aside li", { hasText: "32 mm" }).count()) === 1, "32 mm badge line missing in bag");
    await page.keyboard.press("Escape");
    await page.getByRole("heading", { name: "Your Bag" }).waitFor({ state: "hidden" });
    await b58.click();
    assert(/Rs\. 200/.test(await page.locator("main").innerText()), "switching back to 58 mm should show Rs. 200");
    await page.getByRole("button", { name: /^Add to bag$/i }).click();
    await page.getByRole("heading", { name: "Your Bag" }).waitFor({ timeout: 6000 });
    cart = await poll(apiCart, (c) => c && c.itemCount === 5);
    assert(cart.itemCount === 5 && cart.subtotalPaisa === 7000 + 14000 + 10000 + 20000, `badge 58 mm cart math wrong: count ${cart?.itemCount}, subtotal ${cart?.subtotalPaisa}`);
    assert((await page.locator("aside li", { hasText: "58 mm" }).count()) === 1, "58 mm badge line missing in bag");
    await page.screenshot({ path: path.join(SHOTS, "badge-page.png") });
    await page.keyboard.press("Escape");
    await page.getByRole("heading", { name: "Your Bag" }).waitFor({ state: "hidden" });
  });

  await step("Posters: 12 × 18 in, Rs. 200 per piece, no A3/A2 wording, add to bag", async () => {
    for (const slug of ["total-chaos-poster", "the-third-eye", "lost-civilization", "after-dark"]) {
      await page.goto(`${BASE}/product/${slug}`, { waitUntil: "networkidle" });
      const body = await page.locator("main").innerText();
      assert(/12 × 18 in/.test(body), `${slug}: 12 × 18 in size missing`);
      assert(/Rs\. 200/.test(body), `${slug}: Rs. 200 price missing`);
      assert(!/\bA3\b|\bA2\b/.test(body), `${slug}: stale A3/A2 wording found`);
      assert((await page.getByRole("button", { name: /^Add to bag$/i }).count()) === 1, `${slug}: Add to bag missing`);
    }
    await page.goto(`${BASE}/product/total-chaos-poster`, { waitUntil: "networkidle" });
    assert(await page.getByText("12 × 18 in", { exact: true }).first().isVisible(), "the fixed poster size should be shown");
    await page.getByRole("button", { name: /^Add to bag$/i }).click();
    await page.getByRole("heading", { name: "Your Bag" }).waitFor({ timeout: 6000 });
    const cart = await poll(apiCart, (c) => c && c.itemCount === 6);
    assert(cart.itemCount === 6, `expected 6 units after poster add, got ${cart?.itemCount}`);
    assert(cart.subtotalPaisa === 7000 + 14000 + 10000 + 20000 + 20000, `unexpected subtotal after poster add: ${cart?.subtotalPaisa} (expected 71000)`);
    assert(cart.subtotalPaisa === 71000, `expected Rs. 710 subtotal, got ${cart.subtotalPaisa}`);
    const line = cart.items.find((i) => i.slug === "total-chaos-poster");
    assert(line && line.variantLabel === "12 × 18 in" && line.unitPricePaisa === 20000 && line.available === true && line.priceTba === false, "poster cart line wrong");
    assert(cart.items.every((i) => i.available && !i.priceTba), "all cart lines should be available/priced");
    await page.screenshot({ path: path.join(SHOTS, "cart-with-priced-items.png") });
    await page.keyboard.press("Escape");
    await page.getByRole("heading", { name: "Your Bag" }).waitFor({ state: "hidden" });
  });

  /* ───────── 10. CHECKOUT — COD (paid shipping under Rs. 2,500) ───────── */
  const codOrder = { number: "", url: "" };
  await step("Checkout validation + COD order with Rs. 80 Bagmati shipping (Rs. 710 → Rs. 790) + confirmation", async () => {
    await page.goto(`${BASE}/checkout`, { waitUntil: "networkidle" });
    await page.locator("#fullName").waitFor({ timeout: 6000 });
    await page.getByRole("button", { name: /Place order/i }).click();
    await page.getByText("Please enter your full name.").first().waitFor({ timeout: 4000 });
    await page.locator("#fullName").fill("Aayush Shrestha");
    await page.locator("#phone").fill("9800000000");
    await page.locator("#email").fill("aayush.test@example.com");
    await page.locator("#district").selectOption("Kathmandu");
    await page.locator("#city").fill("Kathmandu Metropolitan City");
    await page.locator("#addressLine").fill("Ward 22, Jhamsikhel, near the yellow gate, Lalitpur");
    await page.locator("#notes").fill("Please call before delivery — QA order.");
    await page.locator('label:has-text("Cash on Delivery")').click();
    await page.waitForTimeout(200);
    const cart = await apiCart();
    assert(cart.subtotalPaisa === 71000, `expected Rs. 710 subtotal at checkout, got ${cart.subtotalPaisa}`);
    assert(cart.subtotalPaisa < cart.freeShippingThresholdPaisa, "test cart should be below the free-shipping threshold");
    const expectedTotal = cart.subtotalPaisa + 8000;
    const checkoutText = await page.locator("main").innerText();
    assert(/Rs\. 80/.test(checkoutText), "Bagmati shipping fee Rs. 80 not shown at checkout");
    const btnText = await page.getByRole("button", { name: /Place order —/ }).innerText();
    assert(btnText.replace(/[^0-9]/g, "").includes(String(expectedTotal / 100)), `expected total label Rs. ${expectedTotal / 100}, got: ${btnText}`);
    await page.getByRole("button", { name: /Place order —/ }).click();
    await page.waitForURL(/\/order\/SN-/, { timeout: 15000 });
    codOrder.url = page.url();
    codOrder.number = decodeURIComponent(page.url().split("/order/")[1].split("?")[0]);
    const body = await page.locator("main").innerText();
    assert(body.includes(codOrder.number), "order number missing on confirmation");
    assert(/Cash on Delivery/i.test(body), "COD info missing");
    assert(/Please keep/i.test(body), "COD payment instruction missing");
    assert(/Third Eye/i.test(body) && /Chaos Club/i.test(body) && /Total Chaos Poster/i.test(body), "order items missing on confirmation");
    assert(!/Rs\. 645|Rs\. 935|4,699|2,899/.test(body), "stale old pricing found on order confirmation");
    assert((await page.getByRole("button", { name: /Open shopping bag/ }).getAttribute("aria-label")).includes("0 items"), "cart not cleared after order");
    await page.screenshot({ path: path.join(SHOTS, "order-cod.png") });
  });

  /* ───────── 11. CHECKOUT — PHYSICAL CART WITH TEST PAYMENT + FREE SHIPPING ───────── */
  const testOrder = { number: "", url: "" };
  await step("Test-payment checkout: badges + posters cart over Rs. 2,500 ships free; order is clearly labelled Test", async () => {
    const products = await apiProducts();
    const poster = products.find((p) => p.slug === "total-chaos-poster");
    const badge = products.find((p) => p.slug === "chaos-club");
    const r1 = await context.request.post(`${BASE}/api/cart`, { data: { productId: poster.id, variantId: poster.variants[0].id, quantity: 10 } });
    assert(r1.status() === 200, `adding 10 posters failed: ${r1.status()}`);
    const r2 = await context.request.post(`${BASE}/api/cart`, {
      data: { productId: badge.id, variantId: badge.variants.find((v) => v.label === "58 mm").id, quantity: 5 }
    });
    assert(r2.status() === 200, `adding 5 badges failed: ${r2.status()}`);
    const filled = await poll(apiCart, (c) => c && c.itemCount === 15);
    assert(filled.itemCount === 15 && filled.subtotalPaisa === 10 * 20000 + 5 * 20000, `unexpected filled cart: ${filled?.itemCount} items, ${filled?.subtotalPaisa}`);
    await page.goto(`${BASE}/checkout`, { waitUntil: "networkidle" });
    await page.locator("#fullName").waitFor({ timeout: 6000 });
    const bodyText = await page.locator("main").innerText();
    assert(!/digital wallpapers need/i.test(bodyText), "stale digital-only notice still shown at checkout");
    assert(!(await page.locator('input[name="paymentMethod"][value="COD"]').isDisabled()), "COD should stay available for physical cart");
    assert(await page.locator('input[name="paymentMethod"][value="COD"]').isChecked(), "COD should be the default selection");
    await page.locator("#fullName").fill("Sita Karki");
    await page.locator("#phone").fill("9812345678");
    await page.locator("#email").fill("sita.test@example.com");
    await page.locator("#district").selectOption("Lalitpur");
    await page.locator("#city").fill("Lalitpur Metropolitan City");
    await page.locator("#addressLine").fill("Patan Dhoka, Ward 16, Lalitpur");
    await page.locator('label:has-text("Test checkout")').click();
    await page.waitForTimeout(250);
    assert(await page.locator('input[name="paymentMethod"][value="TEST"]').isChecked(), "Test checkout not selected");
    const expectedTestTotal = (await apiCart()).subtotalPaisa / 100;
    assert(expectedTestTotal === 3000, `expected Rs. 3,000 test cart, got Rs. ${expectedTestTotal}`);
    const btnText = await page.getByRole("button", { name: /Place order —/ }).innerText();
    assert(btnText.replace(/[^0-9]/g, "").includes(String(expectedTestTotal)), `expected free-shipping total ${expectedTestTotal}, got: ${btnText}`);
    assert(/free/i.test(bodyText), "free shipping note missing for cart over Rs. 2,500");
    await page.getByRole("button", { name: /Place order —/ }).click();
    await page.waitForURL(/\/order\/SN-/, { timeout: 15000 });
    testOrder.url = page.url();
    testOrder.number = decodeURIComponent(page.url().split("/order/")[1].split("?")[0]);
    const body = await page.locator("main").innerText();
    assert(/Test checkout — simulated payment/i.test(body), "test banner missing");
    assert(/Total Chaos Poster/i.test(body) && /Chaos Club/i.test(body), "order items missing on confirmation");
    assert(!/download/i.test(body), "stale download language on confirmation");
    assert((await page.locator('a[href*="/api/downloads/"]').count()) === 0, "download links should not exist");
    await page.screenshot({ path: path.join(SHOTS, "order-test.png") });
  });

  /* ───────── 12. ADMIN ───────── */
  await step("Admin area is protected (redirect + API 401 + public API still hides CP)", async () => {
    await page.goto(`${BASE}/admin`, { waitUntil: "networkidle" });
    assert(page.url().includes("/admin/login"), `expected redirect to login, got ${page.url()}`);
    const res = await context.request.post(`${BASE}/api/products`, { data: { name: "hack" } });
    assert(res.status() === 401, `unauthenticated product POST should be 401, got ${res.status()}`);
    const inv = await context.request.patch(`${BASE}/api/admin/inventory`, { data: { variantId: "x", action: "adjust", quantity: 5 } });
    assert(inv.status() === 401, `unauthenticated inventory PATCH should be 401, got ${inv.status()}`);
    const anonProducts = await apiProducts();
    const anonRaw = JSON.stringify(anonProducts);
    assert(anonProducts.every((p) => p.costPaisa == null && p.variants.every((v) => v.costPaisa == null)), "unauthenticated public API leaks CP");
    assert(!/"costPaisa":\s*[1-9]/.test(anonRaw), "unauthenticated public API contains non-zero costPaisa");
  });

  await step("Admin login works and dashboard shows stats + new orders", async () => {
    await page.goto(`${BASE}/admin/login`, { waitUntil: "networkidle" });
    await page.locator("#admin-email").fill("admin@stickynepal.com");
    await page.locator("#admin-password").fill("StickyAdmin#2026");
    await page.getByRole("button", { name: /Enter dashboard/i }).click();
    await page.waitForURL(/\/admin$/, { timeout: 15000 });
    await page.getByRole("heading", { name: /Dashboard/i }).waitFor({ timeout: 8000 });
    const text = await page.locator("main").innerText();
    assert(text.includes(codOrder.number), "COD order not visible on dashboard");
    assert(text.includes(testOrder.number), "Test-payment order not visible on dashboard");
    assert(/Total revenue/i.test(text) && /Low-stock products/i.test(text), "dashboard stats missing");
    await page.screenshot({ path: path.join(SHOTS, "admin-dashboard.png") });
    // wrong password rejected (fresh context)
    const ctx2 = await browser.newContext();
    const p2 = await ctx2.newPage();
    await p2.goto(`${BASE}/admin/login`, { waitUntil: "networkidle" });
    await p2.locator("#admin-email").fill("admin@stickynepal.com");
    await p2.locator("#admin-password").fill("wrong-password");
    await p2.getByRole("button", { name: /Enter dashboard/i }).click();
    await p2.getByText("Invalid email or password.").waitFor({ timeout: 5000 });
    await ctx2.close();
  });

  await step("Admin-only cost price (CP): admin API returns CP; public API stays clean even while logged in", async () => {
    const products = await apiProducts();
    const bySlug = Object.fromEntries(products.map((p) => [p.slug, p]));
    assert(products.every((p) => p.costPaisa == null && p.variants.every((v) => v.costPaisa == null)), "public /api/products leaks CP to a logged-in admin session");
    const raw = JSON.stringify(products);
    assert(!/"costPaisa":\s*[1-9]/.test(raw), "logged-in public /api/products JSON contains non-zero costPaisa");

    const adminGet = async (id) => {
      const res = await context.request.get(`${BASE}/api/products/${id}`);
      assert(res.status() === 200, `admin GET /api/products/${id} → ${res.status()}`);
      return (await res.json()).product;
    };
    const badge = await adminGet(bySlug["chaos-club"].id);
    assert(badge.costPaisa === 10000 && badge.pricePaisa === 20000, `Chaos Club admin CP/SP wrong: ${badge.costPaisa}/${badge.pricePaisa}`);
    const v58 = badge.variants.find((v) => v.label === "58 mm");
    const v32 = badge.variants.find((v) => v.label === "32 mm");
    assert(v58.costPaisa === 10000 && v58.pricePaisa === 20000 && v32.costPaisa === 5000 && v32.pricePaisa === 10000, "badge variant CP/SP wrong (58 mm CP 100/SP 200, 32 mm CP 50/SP 100)");
    const sheet = await adminGet(bySlug["sticker-sheet-12"].id);
    assert(sheet.priceTba === true && sheet.pricePaisa === null && sheet.costPaisa === 35000, `sticker sheet admin cost/price wrong: ${sheet.costPaisa}/${sheet.pricePaisa}`);
    const poster = await adminGet(bySlug["total-chaos-poster"].id);
    assert(poster.costPaisa === 5000 && poster.pricePaisa === 20000, `poster admin CP/SP wrong: ${poster.costPaisa}/${poster.pricePaisa}`);
    const single = await adminGet(bySlug["third-eye"].id);
    assert(single.costPaisa == null && single.pricePaisa === 7000, `single sticker CP should be unset and SP Rs. 70: ${single.costPaisa}/${single.pricePaisa}`);
    const band = await adminGet(bySlug["pink-floyd-prism-sticker"].id);
    assert(band.costPaisa == null && band.priceTba === true, "band sticker CP should be unset and price TBA");
  });

  await step("Admin products table shows SP + CP (admin only), 'Price TBA' + 'Not on sale'", async () => {
    await page.goto(`${BASE}/admin/products`, { waitUntil: "networkidle" });
    assert((await page.locator("thead").textContent()).includes("Price (SP / CP, NPR)"), "SP/CP column header missing");
    await page.locator("#admin-product-search").fill("SN-BDG-001");
    await page.waitForTimeout(300);
    assert((await page.locator("table tbody tr").count()) === 1, "search SN-BDG-001 should narrow to Chaos Club");
    let row = await page.locator("table tbody tr").first().textContent();
    assert(/From Rs\. 100/.test(row), `Chaos Club SP should read 'From Rs. 100', got: ${row}`);
    assert(/CP from Rs\. 50/.test(row), `Chaos Club CP should read 'CP from Rs. 50', got: ${row}`);
    assert((await page.locator("table tbody tr [data-admin-cost]").textContent()).includes("CP from Rs. 50"), "data-admin-cost cell wrong for badge");
    await page.locator("#admin-product-search").fill("SN-STK-007");
    await page.waitForTimeout(300);
    assert((await page.locator("table tbody tr").count()) === 1, "search SN-STK-007 should narrow to the sticker sheet");
    row = await page.locator("table tbody tr").first().textContent();
    assert(/Price TBA/.test(row), "sticker sheet row should show Price TBA");
    assert(/Not on sale/i.test(row), "sticker sheet row should show Not on sale");
    assert(/CP Rs\. 350/.test(row), `sticker sheet CP should read 'CP Rs. 350', got: ${row}`);
    await page.locator("#admin-product-search").fill("SN-PST-001");
    await page.waitForTimeout(300);
    row = await page.locator("table tbody tr").first().textContent();
    assert(/Rs\. 200/.test(row) && /CP Rs\. 50/.test(row), `poster row should show SP Rs. 200 and CP Rs. 50, got: ${row}`);
    await page.locator("#admin-product-search").fill("SN-STK-004");
    await page.waitForTimeout(300);
    row = await page.locator("table tbody tr").first().textContent();
    assert(/Rs\. 70/.test(row) && /CP not set/.test(row), `single sticker row should show Rs. 70 and CP not set, got: ${row}`);
    await page.locator("#admin-product-search").fill("");
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(SHOTS, "admin-products-pricing.png") });
  });

  await step("Admin product edit forms pre-fill SP, CP, variant CP overrides, negative deltas and TBA", async () => {
    const products = await apiProducts();
    const bySlug = Object.fromEntries(products.map((p) => [p.slug, p]));
    // Chaos Club badge
    await page.goto(`${BASE}/admin/products/${bySlug["chaos-club"].id}`, { waitUntil: "networkidle" });
    assert((await page.locator("#pf-price").inputValue()) === "200", `badge SP input wrong: ${await page.locator("#pf-price").inputValue()}`);
    assert((await page.locator("#pf-cost").inputValue()) === "100", `badge CP input wrong: ${await page.locator("#pf-cost").inputValue()}`);
    const tbaBox = page.locator('label:has-text("Price TBA (to be announced)") input[type="checkbox"]');
    assert(!(await tbaBox.isChecked()), "badge should not have Price TBA checked");
    assert((await page.locator("#v-cost-0").inputValue()) === "100", "58 mm variant CP override should be 100");
    assert((await page.locator("#v-cost-1").inputValue()) === "50", "32 mm variant CP override should be 50");
    assert((await page.locator("#v-delta-1").inputValue()) === "-100", `32 mm variant delta should be -100, got ${await page.locator("#v-delta-1").inputValue()}`);
    await page.screenshot({ path: path.join(SHOTS, "admin-edit-badge.png"), fullPage: true });
    // Sticker sheet (TBA + CP)
    await page.goto(`${BASE}/admin/products/${bySlug["sticker-sheet-12"].id}`, { waitUntil: "networkidle" });
    assert((await page.locator("#pf-price").isDisabled()), "SP input should be disabled while Price TBA is on");
    assert((await page.locator("#pf-price").inputValue()) === "", "TBA product SP input should be empty");
    assert((await page.locator("#pf-cost").inputValue()) === "350", `sticker sheet CP input wrong: ${await page.locator("#pf-cost").inputValue()}`);
    assert(await page.locator('label:has-text("Price TBA (to be announced)") input[type="checkbox"]').isChecked(), "sticker sheet should have Price TBA checked");
    await page.screenshot({ path: path.join(SHOTS, "admin-edit-sticker-sheet.png"), fullPage: true });
    // Poster: single 12 × 18 in variant
    await page.goto(`${BASE}/admin/products/${bySlug["total-chaos-poster"].id}`, { waitUntil: "networkidle" });
    assert((await page.locator("#pf-price").inputValue()) === "200" && (await page.locator("#pf-cost").inputValue()) === "50", "poster SP/CP inputs wrong");
    assert((await page.locator("#v-label-0").inputValue()) === "12 × 18 in", "poster variant label should be 12 × 18 in");
  });

  await step("Admin quick stock manager (Third Eye): add, remove, set exact, threshold", async () => {
    const beforeProducts = await apiProducts();
    const before = beforeProducts.find((p) => p.slug === "third-eye");
    const matte = before.variants.find((v) => v.label === "Matte Vinyl");
    const variantId = matte.id;
    await page.goto(`${BASE}/admin/products`, { waitUntil: "networkidle" });
    await page.locator("#admin-product-search").fill("SN-STK-001");
    await page.waitForTimeout(300);
    assert((await page.locator("table tbody tr").count()) === 1, "admin product search should narrow to Third Eye only");
    await page.getByRole("button", { name: "Add or remove stock for Third Eye" }).click();
    await page.getByRole("heading", { name: "Third Eye", exact: true }).waitFor({ timeout: 6000 });
    const stockRow = page.locator(`[data-variant-id="${variantId}"]`);
    // +1 quick
    await stockRow.getByRole("button", { name: "Add 1 to Third Eye Matte Vinyl" }).click();
    await page.waitForTimeout(900);
    let stock = (await apiProducts()).find((p) => p.slug === "third-eye").variants.find((v) => v.id === variantId).stock;
    assert(stock === matte.stock + 1, `quick +1 expected ${matte.stock + 1}, got ${stock}`);
    // Add 5
    await stockRow.locator(`#amt-${variantId}`).fill("5");
    await stockRow.getByRole("button", { name: "Add", exact: true }).click();
    await page.waitForTimeout(900);
    stock = (await apiProducts()).find((p) => p.slug === "third-eye").variants.find((v) => v.id === variantId).stock;
    assert(stock === matte.stock + 6, `add 5 expected ${matte.stock + 6}, got ${stock}`);
    // Remove 3
    await stockRow.locator(`#amt-${variantId}`).fill("3");
    await stockRow.getByRole("button", { name: "Remove", exact: true }).click();
    await page.waitForTimeout(900);
    stock = (await apiProducts()).find((p) => p.slug === "third-eye").variants.find((v) => v.id === variantId).stock;
    assert(stock === matte.stock + 3, `remove 3 expected ${matte.stock + 3}, got ${stock}`);
    // Set exact 7
    await stockRow.locator(`#amt-${variantId}`).fill("7");
    await stockRow.getByRole("button", { name: "Set exact", exact: true }).click();
    await page.waitForTimeout(900);
    stock = (await apiProducts()).find((p) => p.slug === "third-eye").variants.find((v) => v.id === variantId).stock;
    assert(stock === 7, `set exact expected 7, got ${stock}`);
    // threshold update (pick a value that differs from the current one so the save button is enabled)
    const nextThreshold = matte.lowStockThreshold === 9 ? 11 : 9;
    await stockRow.locator(`#thr-${variantId}`).fill(String(nextThreshold));
    await stockRow.getByRole("button", { name: /Save low-stock threshold for Third Eye Matte Vinyl/i }).click();
    await page.waitForTimeout(900);
    const vAfter = (await apiProducts()).find((p) => p.slug === "third-eye").variants.find((v) => v.id === variantId);
    assert(vAfter.lowStockThreshold === nextThreshold && vAfter.lowStock === true, `threshold update failed: ${JSON.stringify(vAfter)}`);
    assert(vAfter.stock === 7, "threshold edit rewrote the stock count");
    await page.screenshot({ path: path.join(SHOTS, "admin-stock-modal.png") });
    await page.getByRole("button", { name: "Done", exact: true }).click();
    await page.getByRole("dialog", { name: "Third Eye" }).waitFor({ state: "hidden" });
    const units = before.stockTotal - matte.stock + 7;
    assert(await page.getByRole("row").filter({ hasText: "SN-STK-001" }).getByText(`${units} units`, { exact: true }).count() === 1, "product row kept a stale stock total");
    await page.getByRole("button", { name: "Add or remove stock for Third Eye" }).click();
    const reopened = page.getByRole("dialog", { name: "Third Eye" }).locator(`[data-variant-id="${variantId}"]`);
    await reopened.waitFor({ state: "visible" });
    assert(await reopened.locator("output").innerText() === "7", "reopened modal shows a stale count");
    assert(await reopened.getByLabel("Alert at").inputValue() === String(nextThreshold), "reopened modal shows a stale threshold");
    await page.keyboard.press("Escape");
    await page.getByRole("dialog", { name: "Third Eye" }).waitFor({ state: "hidden" });
  });

  await step("Inventory keeps all concurrent additions and isolates threshold, count and product edits", async () => {
    const product = (await apiProducts()).find((p) => p.slug === "third-eye");
    const before = product.variants.find((v) => v.label === "Matte Vinyl");
    const variantId = before.id;
    const patchStock = (change) => context.request.patch(`${BASE}/api/admin/inventory`, { data: { variantId, ...change } });
    const stock = async () => (await apiProducts()).find((p) => p.id === product.id).variants.find((v) => v.id === variantId);
    const checkStock = async (quantity, threshold) => {
      const current = await stock();
      assert(current.stock === quantity && current.lowStockThreshold === threshold, `expected stock ${quantity} at alert ${threshold}, saw ${current.stock} at ${current.lowStockThreshold}`);
    };
    const change = async (payload, status = 200) => {
      const res = await patchStock(payload);
      assert(res.status() === status, `${JSON.stringify(payload)} returned ${res.status()}, expected ${status}`);
      return res.json();
    };

    await page.goto(`${BASE}/admin/products/${product.id}`, { waitUntil: "networkidle" });
    const description = page.locator("#pf-desc");
    const initialDescription = await description.inputValue();
    let editSaved = false;
    try {
      const newThreshold = before.lowStockThreshold + 2;
      const additions = 12;
      const results = await Promise.all([
        ...Array.from({ length: additions }, () => change({ action: "adjust", quantity: 1 })),
        change({ action: "threshold", lowStockThreshold: newThreshold })
      ]);
      assert(new Set(results.slice(0, additions).map((result) => result.stock.quantity)).size === additions, "concurrent additions returned duplicate stock counts");
      await checkStock(before.stock + additions, newThreshold);

      await description.fill(`${initialDescription}\n\nInventory QA description edit.`);
      await page.locator("#product-form").getByRole("button", { name: "Save changes", exact: true }).first().click();
      await page.waitForURL(/\/admin\/products$/, { timeout: 15000 });
      editSaved = true;
      assert((await apiProducts()).find((p) => p.id === product.id).description.includes("Inventory QA description edit."), "product description edit did not persist");
      await checkStock(before.stock + additions, newThreshold);

      for (const quantity of [0, 1.5, "3", 1_000_001]) await change({ action: "adjust", quantity }, 400);
      await change({ action: "adjust", quantity: -(before.stock + additions + 1) }, 409);
      await change({ action: "set", quantity: -1 }, 400);
      await change({ action: "threshold", lowStockThreshold: 1.5 }, 400);
      await checkStock(before.stock + additions, newThreshold);
      await change({ action: "set", quantity: 999_999 });
      const nearLimit = await Promise.all([
        patchStock({ action: "adjust", quantity: 1 }),
        patchStock({ action: "adjust", quantity: 1 })
      ]);
      assert(nearLimit.map((res) => res.status()).sort().join(",") === "200,409", "simultaneous additions exceeded the stock limit");
      await checkStock(1_000_000, newThreshold);
      await change({ action: "set", quantity: 1 });
      const lastUnit = await Promise.all([
        patchStock({ action: "adjust", quantity: -1 }),
        patchStock({ action: "adjust", quantity: -1 })
      ]);
      assert(lastUnit.map((res) => res.status()).sort().join(",") === "200,409", "two removals took the same last unit");
      await checkStock(0, newThreshold);
      await change({ action: "set", quantity: 0 });
      await checkStock(0, newThreshold);

      await page.goto(`${BASE}/admin/inventory`, { waitUntil: "networkidle" });
      await page.locator("#inventory-search").fill(before.sku);
      const row = page.locator(`[data-variant-id="${variantId}"]`);
      await row.getByText("Out of stock", { exact: true }).waitFor();
      await row.getByLabel("Quantity amount").fill("1.5");
      assert(await row.getByRole("button", { name: "Add", exact: true }).isDisabled(), "fractional amount was still actionable");
      const total = page.locator("dl > div").filter({ hasText: "Total units in stock" }).locator("dd").first();
      const unitsBefore = Number((await total.innerText()).replaceAll(",", ""));
      await row.getByLabel("Quantity amount").fill("4");
      await row.getByRole("button", { name: "Add", exact: true }).click();
      await row.getByText("Added 4", { exact: true }).waitFor();
      assert(await row.locator("output").innerText() === "4", "saved count did not update in the inventory row");
      assert(Number((await total.innerText()).replaceAll(",", "")) === unitsBefore + 4, "inventory summary kept a stale total");
      await page.reload({ waitUntil: "networkidle" });
      await page.locator("#inventory-search").fill(before.sku);
      assert(await row.locator("output").innerText() === "4", "count did not persist after reload");
      await checkStock(4, newThreshold);
    } finally {
      await change({ action: "set", quantity: before.stock });
      await change({ action: "threshold", lowStockThreshold: before.lowStockThreshold });
      if (editSaved) {
        await page.goto(`${BASE}/admin/products/${product.id}`, { waitUntil: "networkidle" });
        await description.fill(initialDescription);
        await page.locator("#product-form").getByRole("button", { name: "Save changes", exact: true }).first().click();
        await page.waitForURL(/\/admin\/products$/, { timeout: 15000 });
      }
    }
  });

  await step("Admin inventory page loads with filters and summary", async () => {
    await page.goto(`${BASE}/admin/inventory`, { waitUntil: "networkidle" });
    assert((await page.locator("h1").innerText()).includes("INVENTORY"), "inventory heading missing");
    assert(await page.locator("#inventory-search").count(), "inventory search missing");
    await page.locator("#inventory-search").fill("Tote");
    await page.waitForTimeout(300);
    const text = await page.locator("main").innerText();
    assert(/Tote Bag/i.test(text), "inventory search did not find Tote Bag");
    await page.screenshot({ path: path.join(SHOTS, "admin-inventory.png") });
  });

  await step("Admin stock can be added and restored at 320px without horizontal scrolling", async () => {
    const product = (await apiProducts()).find((p) => p.slug === "third-eye");
    const variant = product.variants.find((v) => v.label === "Matte Vinyl");
    const mobile = await browser.newContext({
      viewport: { width: 320, height: 720 },
      isMobile: true,
      hasTouch: true,
      storageState: await context.storageState()
    });
    try {
      const view = await mobile.newPage();
      await view.goto(`${BASE}/admin/products`, { waitUntil: "networkidle" });
      await view.locator("#admin-product-search").fill(product.sku);
      const trigger = view.getByRole("button", { name: "Add or remove stock for Third Eye" });
      await trigger.tap();
      const dialog = view.getByRole("dialog", { name: "Third Eye", exact: true });
      const row = dialog.locator(`[data-variant-id="${variant.id}"]`);
      const overflow = await view.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      assert(overflow <= 0, `admin product list overflowed by ${overflow}px`);
      const controlFits = await row.getByRole("button", { name: "Add", exact: true }).evaluate((button) => {
        const rect = button.getBoundingClientRect();
        return rect.left >= 0 && rect.right <= window.innerWidth && rect.height >= 40;
      });
      assert(controlFits, "stock controls do not fit the narrow viewport");
      await row.getByLabel("Quantity amount").fill("2");
      await row.getByRole("button", { name: "Add", exact: true }).tap();
      await row.getByText("Added 2", { exact: true }).waitFor();
      assert(await row.locator("output").innerText() === String(variant.stock + 2), "mobile stock count was not updated");
      await view.screenshot({ path: path.join(SHOTS, "admin-stock-320.png") });
    } finally {
      await mobile.close();
      const restored = await context.request.patch(`${BASE}/api/admin/inventory`, {
        data: { variantId: variant.id, action: "set", quantity: variant.stock }
      });
      assert(restored.ok(), "could not restore stock following the mobile check");
    }
  });

  await step("Admin categories: create and delete a category", async () => {
    await page.goto(`${BASE}/admin/categories`, { waitUntil: "networkidle" });
    assert((await page.locator("h1").innerText()).includes("CATEGORIES"), "categories heading missing");
    await page.locator("#cat-name").fill("Zines Test");
    await page.locator("#cat-kicker").fill("07 / TEST");
    await page.locator("#cat-desc").fill("Temporary category created by QA.");
    await page.getByRole("button", { name: "Add category", exact: true }).click();
    await page.getByText(/Added “Zines Test”/).waitFor({ timeout: 6000 });
    assert((await page.locator("#cat-slug").inputValue()) === "", "category form not reset");
    // delete it
    await page.getByRole("button", { name: "Delete Zines Test" }).click();
    await page.getByRole("button", { name: "Delete category", exact: true }).click();
    await page.getByText(/Deleted “Zines Test”/).waitFor({ timeout: 6000 });
  });

  await step("Admin products: create with SP + CP, verify admin/public cost split, toggle Price TBA, upload API, delete", async () => {
    await page.goto(`${BASE}/admin/products/new`, { waitUntil: "networkidle" });
    await page.locator("#pf-name").fill("Test Zine");
    await page.locator("#pf-sku").fill("SN-TST-001");
    assert((await page.locator("#pf-slug").inputValue()) === "test-zine", "slug auto-generation failed");
    await page.locator("#pf-category").selectOption({ label: "Band Stickers" });
    await page.locator("#pf-price").fill("123");
    await page.locator("#pf-cost").fill("45");
    await page.locator("#pf-short").fill("A test zine created by the automated QA run.");
    await page.locator("#pf-desc").fill("This is a test product description that is comfortably long enough to pass validation.");
    await page.locator("#pf-img-url-0").fill("/art/products/no-signal-1.svg");
    await page.locator("#pf-img-alt-0").fill("Test zine cover");
    await page.locator("#v-sku-0").fill("SN-TST-001-STD");
    await page.locator("#v-stock-0").fill("7");
    await page.getByRole("button", { name: /Create product/i }).first().click();
    await page.waitForURL(/\/admin\/products$/, { timeout: 10000 });
    await page.locator("table").getByText("Test Zine").first().waitFor({ timeout: 6000 });
    const created = (await apiProducts()).find((p) => p.slug === "test-zine");
    assert(created && created.pricePaisa === 12300 && created.stockTotal === 7, "created product data mismatch");
    assert(created.costPaisa == null && created.variants.every((v) => v.costPaisa == null), "public API leaks CP of the created product");
    assert(created.category?.slug === "band-stickers", `expected Band Stickers category, got ${created.category?.slug}`);

    // admin-only API sees the CP (Rs. 45)
    const adminRes = await context.request.get(`${BASE}/api/products/${created.id}`);
    assert(adminRes.status() === 200, `admin GET created product → ${adminRes.status()}`);
    const adminCreated = (await adminRes.json()).product;
    assert(adminCreated.costPaisa === 4500 && adminCreated.pricePaisa === 12300, `admin CP/SP wrong for created product: ${adminCreated.costPaisa}/${adminCreated.pricePaisa}`);

    // edit page pre-fills SP/CP, then switch Price TBA on and save
    await page.goto(`${BASE}/admin/products/${created.id}`, { waitUntil: "networkidle" });
    assert((await page.locator("#pf-price").inputValue()) === "123", "edit page SP prefill wrong");
    assert((await page.locator("#pf-cost").inputValue()) === "45", "edit page CP prefill wrong");
    await page.locator('label:has-text("Price TBA (to be announced)")').click();
    assert(await page.locator("#pf-price").isDisabled(), "SP input should be disabled after switching Price TBA on");
    await page.getByRole("button", { name: /Save changes/i }).first().click();
    await page.waitForURL(/\/admin\/products$/, { timeout: 10000 });
    await page.locator("table").getByText("Test Zine").first().waitFor({ timeout: 6000 });
    const tbaProduct = (await apiProducts()).find((p) => p.slug === "test-zine");
    assert(tbaProduct && tbaProduct.priceTba === true && tbaProduct.pricePaisa === null, "Price TBA toggle did not save (public API)");
    const tbaAdmin = (await (await context.request.get(`${BASE}/api/products/${created.id}`)).json()).product;
    assert(tbaAdmin.costPaisa === 4500 && tbaAdmin.pricePaisa === null, "CP should be kept when switching to TBA");
    const tbaCartRes = await context.request.post(`${BASE}/api/cart`, { data: { productId: created.id, variantId: tbaProduct.variants[0].id, quantity: 1 } });
    assert(tbaCartRes.status() === 409, `newly-TBA product should be rejected by cart API, got ${tbaCartRes.status()}`);

    // upload API
    const iconPath = path.join(process.cwd(), "public", "icon.png");
    const up = await context.request.post(`${BASE}/api/admin/upload`, {
      multipart: { file: { name: "qa-upload.png", mimeType: "image/png", buffer: fs.readFileSync(iconPath) } }
    });
    assert(up.status() === 200, `upload API status ${up.status()}`);
    const upJson = await up.json();
    assert(upJson.url && upJson.url.startsWith("/uploads/"), "upload URL not under /uploads/");
    cleanupFiles.push(path.join(process.cwd(), "public", upJson.url.replace(/^\//, "")));
    // a non-image upload is rejected (only product images are accepted now)
    const badUp = await context.request.post(`${BASE}/api/admin/upload`, {
      multipart: { file: { name: "qa.txt", mimeType: "text/plain", buffer: Buffer.from("not an image") } }
    });
    assert(badUp.status() === 400 || badUp.status() === 415, `non-image upload should be rejected, got ${badUp.status()}`);
    // delete product through UI
    await page.getByRole("button", { name: "Delete Test Zine" }).click();
    await page.getByRole("button", { name: "Delete product", exact: true }).click();
    await page.getByText(/Deleted “Test Zine”/).waitFor({ timeout: 6000 });
    const gone = (await apiProducts()).find((p) => p.slug === "test-zine");
    assert(!gone, "test product still exists after delete");
  });

  await step("Admin orders: list, detail and status update (COD → Confirmed)", async () => {
    await page.goto(`${BASE}/admin/orders`, { waitUntil: "networkidle" });
    // each row has an order-number link and an "open" arrow link with a unique aria-label
    await page.getByRole("link", { name: `View order ${codOrder.number}` }).click();
    await page.waitForURL(/\/admin\/orders\//, { timeout: 10000 });
    await page.getByRole("heading", { level: 1, name: codOrder.number, exact: true }).waitFor();
    const detail = (await page.locator("main").innerText()).toLowerCase();
    assert(detail.includes("aayush shrestha") && detail.includes("9800000000"), "customer delivery info missing");
    assert(detail.includes("jhamsikhel"), "delivery address missing");
    assert(detail.includes("please call before delivery"), "order notes missing");
    assert(detail.includes("rs. 790") || detail.includes("790"), "COD order total Rs. 790 missing in admin detail");
    await page.locator("#order-status-select").selectOption("CONFIRMED");
    await page.getByRole("button", { name: /Mark as Confirmed/i }).click();
    await page.getByText(/Status updated to Confirmed/i).waitFor({ timeout: 6000 });
    await page.reload({ waitUntil: "networkidle" });
    assert((await page.locator("#order-status-select").inputValue()) === "CONFIRMED", "order status did not persist");
    await page.screenshot({ path: path.join(SHOTS, "admin-order-detail.png") });
    // detail view of the Test-payment order shows delivery address + no download wording
    await page.goto(`${BASE}/admin/orders`, { waitUntil: "networkidle" });
    await page.getByRole("link", { name: `View order ${testOrder.number}` }).click();
    await page.waitForURL(/\/admin\/orders\//, { timeout: 10000 });
    await page.getByRole("heading", { level: 1, name: testOrder.number, exact: true }).waitFor();
    const testDetail = await page.locator("main").innerText();
    assert(/Delivery address/i.test(testDetail) && /Patan Dhoka/.test(testDetail), "test order delivery address missing in admin");
    assert(/items? to ship/i.test(testDetail), "item-to-ship summary missing in admin");
    assert(!/download/i.test(testDetail), "stale download wording in admin order detail");
    // inline status update on the list for the Test-payment order
    await page.goto(`${BASE}/admin/orders`, { waitUntil: "networkidle" });
    const testRow = page.locator("tr", { hasText: testOrder.number }).first();
    await testRow.locator("select").selectOption("PROCESSING");
    await page.waitForTimeout(900);
    assert((await testRow.locator("select").inputValue()) === "PROCESSING", "inline order status update failed");
  });

  await step("Newsletter subscribe API + footer form", async () => {
    await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
    const email = `qa-${Date.now()}@example.com`;
    await page.locator("#newsletter-footer").scrollIntoViewIfNeeded();
    await page.locator("#newsletter-footer").fill(email);
    await page.getByRole("button", { name: /Subscribe/i }).click();
    await page.getByText(/You're in|already on the list/i).first().waitFor({ timeout: 6000 });
  });

  /* ───────── 13. MOBILE ───────── */
  await step("Mobile (390px): no overflow on home, nav drawer, shop filters, TBA product, badge, murals", async () => {
    const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const mp = await mctx.newPage();
    await mp.goto(`${BASE}/`, { waitUntil: "networkidle" });
    let overflow = await mp.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert(overflow <= 0, `home mobile overflow ${overflow}px`);
    await mp.getByRole("button", { name: "Open navigation menu" }).click();
    await mp.getByRole("dialog", { name: "Site navigation" }).waitFor();
    assert(await mp.getByRole("link", { name: /Band Posters/i }).count(), "Band Posters missing in mobile nav");
    await mp.screenshot({ path: path.join(SHOTS, "mobile-menu.png") });
    await mp.getByRole("button", { name: "Close navigation menu" }).click();
    await mp.goto(`${BASE}/shop`, { waitUntil: "networkidle" });
    overflow = await mp.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert(overflow <= 0, `shop mobile overflow ${overflow}px`);
    await mp.getByRole("button", { name: /^Filters/ }).click();
    await mp.getByRole("dialog", { name: "Filter products" }).waitFor();
    await mp.getByRole("dialog", { name: "Filter products" }).getByRole("button", { name: /^Posters/ }).click();
    await mp.waitForTimeout(300);
    await mp.screenshot({ path: path.join(SHOTS, "mobile-shop-filters.png") });
    await mp.getByRole("button", { name: /Show \d+ results?/ }).click();
    await mp.getByRole("dialog", { name: "Filter products" }).waitFor({ state: "hidden" });
    assert((await mp.locator("h1").innerText()).includes("POSTERS"), "mobile category filter did not update heading");

    await mp.goto(`${BASE}/product/experimental-art-hoodie`, { waitUntil: "networkidle" });
    overflow = await mp.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert(overflow <= 0, `TBA hoodie page mobile overflow ${overflow}px`);
    assert((await mp.locator("[data-tba-panel]").count()) === 1, "mobile TBA panel missing on hoodie");
    await mp.screenshot({ path: path.join(SHOTS, "mobile-product-tba.png") });

    await mp.goto(`${BASE}/product/chaos-club`, { waitUntil: "networkidle" });
    overflow = await mp.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert(overflow <= 0, `badge page mobile overflow ${overflow}px`);
    assert(/Rs\. 200/.test(await mp.locator("main").innerText()), "mobile badge page missing Rs. 200");
    assert((await mp.getByRole("button", { name: /^Add to bag$/i }).count()) === 1, "badge Add to bag missing on mobile");
    await mp.screenshot({ path: path.join(SHOTS, "mobile-badge.png") });

    await mp.goto(`${BASE}/product/pink-floyd-prism-sticker`, { waitUntil: "networkidle" });
    overflow = await mp.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert(overflow <= 0, `band sticker mobile overflow ${overflow}px`);
    assert(/Unofficial fan-made tribute/i.test(await mp.locator("main").innerText()), "unofficial notice missing on mobile");
    assert((await mp.locator("[data-tba-panel]").count()) === 1, "mobile TBA panel missing on band sticker");
    await mp.screenshot({ path: path.join(SHOTS, "mobile-band-sticker.png") });

    await mp.goto(`${BASE}/shop?category=band-stickers`, { waitUntil: "networkidle" });
    overflow = await mp.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert(overflow <= 0, `band stickers shop mobile overflow ${overflow}px`);

    await mp.goto(`${BASE}/wallpapers`, { waitUntil: "networkidle" });
    overflow = await mp.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert(overflow <= 0, `wallpapers mobile overflow ${overflow}px`);
    await mctx.close();
  });

  await step("All informational pages render; contact pre-fills from TBA link; FAQ has pricing + custom stickers answers", async () => {
    for (const p of ["/about", "/faqs", "/shipping", "/credits", "/account"]) {
      const res = await page.goto(`${BASE}${p}`, { waitUntil: "networkidle" });
      assert(res.status() === 200, `${p} returned ${res.status()}`);
      assert((await page.locator("h1").count()) > 0, `${p} has no h1`);
    }
    // contact composer pre-fills topic + subject from the TBA "Ask about this piece" link
    await page.goto(`${BASE}/contact?topic=${encodeURIComponent("Something else")}&subject=${encodeURIComponent("What's the price of Chaos Club (SN-BDG-001)?")}`, { waitUntil: "networkidle" });
    assert((await page.locator("h1").count()) > 0, "contact page has no h1");
    assert((await page.locator("#contact-topic").inputValue()) === "Something else", "contact topic not pre-filled from query");
    assert(/SN-BDG-001/.test(await page.locator("#contact-message").inputValue()), "contact message not pre-filled from subject query");

    // FAQs: expand the pricing answer and the custom stickers answer
    await page.goto(`${BASE}/faqs`, { waitUntil: "networkidle" });
    assert((await page.locator("h1").count()) > 0, "faqs page has no h1");
    await page.getByRole("button", { name: /How much do products cost/i }).click();
    await page.locator("#faq-panel-4, [id^='faq-panel-']").filter({ hasText: "Single stickers" }).first().waitFor({ timeout: 4000 });
    let faqText = await page.locator("main").innerText();
    assert(/Single stickers: Rs\. 70/.test(faqText) && /58 mm Rs\. 200; 32 mm Rs\. 100/.test(faqText) && /12 × 18 in\): Rs\. 200 per piece/.test(faqText), "FAQ pricing answer incomplete");
    assert(/Price TBA/i.test(faqText), "FAQ pricing answer should explain Price TBA");
    await page.getByRole("button", { name: /Can I get custom stickers/i }).click();
    await page.locator("#faq-panel-4, [id^='faq-panel-']").filter({ hasText: "Yes — custom stickers are available" }).first().waitFor({ timeout: 4000 });
    faqText = await page.locator("main").innerText();
    assert(/custom stickers are available/i.test(faqText) && /hello@stickynepal\.com/.test(faqText), "FAQ custom stickers answer missing");
    await page.screenshot({ path: path.join(SHOTS, "faqs-pricing.png"), fullPage: true });
  });

  await step("sitemap.xml and robots.txt include band stickers, the 12-piece sticker sheet, band posters and murals", async () => {
    const sm = await context.request.get(`${BASE}/sitemap.xml`);
    assert(sm.status() === 200, "sitemap status");
    const smText = await sm.text();
    assert(smText.includes("/product/pink-floyd-prism-sticker") && smText.includes("band-stickers"), "sitemap missing band sticker product/category");
    assert(smText.includes("/product/sticker-sheet-12"), "sitemap missing the 12-piece sticker sheet");
    assert(smText.includes("band-posters") && smText.includes("pink-floyd-psychedelic"), "sitemap missing band poster products/category");
    assert(smText.includes("/product/purple-dimension-wallpaper") && smText.includes("/product/third-eye-laptop-wrap"), "sitemap missing mural/laptop wrap product URLs");
    assert(!smText.includes("/wallpapers/purple-dimension"), "sitemap still lists removed digital wallpaper detail route");
    assert(!smText.includes("icarus-fall") && !smText.includes("radiohead"), "sitemap still lists removed hand-drawn products");
    const rb = await context.request.get(`${BASE}/robots.txt`);
    const rbText = await rb.text();
    assert(rbText.includes("Disallow: /admin"), "robots missing admin disallow");
  });
} finally {
  for (const f of cleanupFiles) {
    try { fs.unlinkSync(f); } catch {}
  }
  await browser.close();
}

console.log("\n──────────────────────────────");
console.log(`${results.length - failed}/${results.length} checks passed`);
if (consoleErrors.length) {
  console.log("Console errors captured:");
  [...new Set(consoleErrors)].slice(0, 12).forEach((e) => console.log("  •", e));
}
process.exit(failed > 0 ? 1 : 0);
