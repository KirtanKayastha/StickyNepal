// Read-only browser checks for the homepage. Pass an output directory to capture screenshots.
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright-core";

const [base = "http://localhost:3005", output] = process.argv.slice(2);
const executablePath = process.env.CHROME_EXECUTABLE || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const softwareWebGL = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"];
if (output) await mkdir(output, { recursive: true });

const browser = await chromium.launch({ executablePath, args: softwareWebGL });
const errors = [];
function watch(page) {
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error" || /priority property|LCP image|shader error/i.test(message.text())) {
      errors.push(message.text());
    }
  });
}

async function shot(page, name, fullPage = false) {
  if (output) await page.screenshot({ path: path.join(output, `${name}.jpg`), fullPage, quality: 90 });
}

async function homepage(page) {
  watch(page);
  await page.goto(base, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const peel = page.getByRole("button", { name: "Peel sticker" });
  const stage = page.locator("main figure").filter({ has: page.locator("canvas") });
  await peel.waitFor();
  return { peel, stage, canvas: stage.locator("canvas") };
}

async function verifyWidth(page, width) {
  const measures = await page.evaluate(() => {
    const root = document.documentElement;
    const run = document.createRange();
    run.selectNodeContents(document.querySelector("#hero-heading"));
    const title = [...run.getClientRects()];
    return {
      overhead: root.scrollWidth - root.clientWidth,
      titleLeft: Math.min(...title.map((r) => r.left)),
      titleRight: Math.max(...title.map((r) => r.right)),
      viewport: root.clientWidth
    };
  });
  assert.ok(measures.overhead <= 0, `${width}px layout overflows ${measures.overhead}px`);
  assert.ok(measures.titleLeft >= 0 && measures.titleRight <= measures.viewport, `${width}px headline is clipped`);
}

try {
  for (const [width, height] of [[320, 800], [390, 844], [820, 1180], [1440, 900]]) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
    // Observe requests for a rendering context without creating one in the test.
    await page.addInitScript(() => {
      window.webglContexts = 0;
      const getContext = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        if (type === "webgl2" || type === "webgl") window.webglContexts++;
        return getContext.call(this, type, ...args);
      };
    });
    const { peel, stage, canvas } = await homepage(page);
    await verifyWidth(page, width);
    assert.equal(await page.evaluate(() => window.webglContexts), 0, "WebGL loaded before interaction");
    assert.equal(await canvas.isVisible(), false, "The canvas should start hidden");
    for (const image of await stage.locator("img").all()) {
      await image.evaluate((node) => node.decode());
      assert.ok(await image.evaluate((node) => node.naturalWidth), "Hero artwork failed to load");
    }
    if (output) {
      // Load below-the-fold images before taking the full-page reference.
      await page.evaluate(async () => {
        await Promise.allSettled([...document.querySelectorAll("main img")].map((img) => {
          img.loading = "eager";
          return img.decode();
        }));
      });
      await shot(page, `sticky-home-${width}`, true);
    }

    if (width === 1440) {
      await peel.focus();
      await page.keyboard.press("Enter");
      const flat = page.getByRole("button", { name: "Lay flat" });
      await flat.waitFor();
      await canvas.waitFor({ state: "visible" });
      await page.waitForTimeout(500);
      await shot(page, "sticky-peel-desktop");
      await flat.press("Space");
      await peel.waitFor();
      const box = await canvas.boundingBox();
      await canvas.click();
      await flat.waitFor();
      await canvas.click();
      await peel.waitFor();
      const x = box.x + box.width * 0.75;
      const y = box.y + box.height * 0.57;
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x - box.width * 0.22, y, { steps: 8 });
      await page.mouse.up();
      await flat.waitFor();
      assert.equal(await page.evaluate(() => window.webglContexts), 1, "The same renderer should be reused");
      assert.equal(await stage.locator("img").last().evaluate((node) => getComputedStyle(node.parentElement).opacity), "0");

      await canvas.evaluate((node) => {
        const extension = node.getContext("webgl2")?.getExtension("WEBGL_lose_context");
        if (!extension) throw new Error("Browser did not expose WEBGL_lose_context");
        extension.loseContext();
      });
      await stage.getByRole("status").getByText("3D preview unavailable").waitFor();
      await canvas.waitFor({ state: "hidden" });
      assert.equal(await stage.locator("img").last().evaluate((node) => getComputedStyle(node.parentElement).opacity), "1");
    }
    await page.close();
    console.log(`✓ Homepage at ${width}px`);
  }

  const touch = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
    deviceScaleFactor: 1
  });
  const { peel: touchPeel, canvas: touchCanvas, stage: touchStage } = await homepage(touch);
  const sticker = await touchStage.getByRole("img", { name: "Third Eye" }).boundingBox();
  await touch.touchscreen.tap(sticker.x + sticker.width / 2, sticker.y + sticker.height / 2);
  const touchFlat = touch.getByRole("button", { name: "Lay flat" });
  await touchFlat.waitFor();
  await shot(touch, "sticky-peel-mobile");
  await touchFlat.tap();
  await touchPeel.waitFor();
  const session = await touch.context().newCDPSession(touch);
  const bounds = await touchCanvas.boundingBox();
  const y = bounds.y + bounds.height * 0.55;
  const start = bounds.x + bounds.width * 0.77;
  await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: start, y }] });
  for (let i = 1; i <= 5; i++) {
    await session.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x: start - (bounds.width * 0.25 * i) / 5, y }]
    });
  }
  await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await touchFlat.waitFor();
  await touch.close();
  console.log("✓ Keyboard, mouse, touch, reduced motion and WebGL context loss");
} finally {
  await browser.close();
}

const noWebGL = await chromium.launch({ executablePath, args: ["--disable-webgl"] });
try {
  const page = await noWebGL.newPage({ viewport: { width: 390, height: 844 } });
  const { peel, stage, canvas } = await homepage(page);
  await peel.click();
  await stage.getByRole("status").getByText("3D preview unavailable").waitFor();
  await canvas.waitFor({ state: "hidden" });
  assert.equal(await stage.locator("img").last().evaluate((node) => getComputedStyle(node.parentElement).opacity), "1");
  assert.equal(await peel.getAttribute("aria-disabled"), "true");
  const product = page.getByRole("link", { name: "Third Eye", exact: true });
  assert.equal(await product.getAttribute("href"), "/product/third-eye");
  await Promise.all([
    page.waitForURL("**/product/third-eye", { waitUntil: "domcontentloaded" }),
    product.click()
  ]);
  await page.getByRole("heading", { name: "Third Eye", exact: true, level: 1 }).waitFor();
  console.log("✓ Static fallback still links to the product with WebGL disabled");
} finally {
  await noWebGL.close();
}

assert.deepEqual(errors, [], "Browser reported an error or image loading warning");
