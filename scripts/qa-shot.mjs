// Dev QA helper: node scripts/qa-shot.mjs <url> <outfile> [width] [height] [fullPage]
import { chromium } from "playwright-core";

const [url, outfile, w = "1440", h = "900", full = "false"] = process.argv.slice(2);
const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true
});
const page = await browser.newPage({ viewport: { width: Number(w), height: Number(h) }, deviceScaleFactor: 1 });
const warnings = [];
page.on("console", (msg) => {
  if (msg.type() === "error" || msg.type() === "warning") {
    const args = msg.args();
    Promise.all(args.map((a) => a.jsonValue().catch(() => ""))).then((vals) => {
      warnings.push({ type: msg.type(), text: msg.text().slice(0, 300), vals: vals.slice(0, 3), loc: msg.location() });
    });
  }
});
page.on("pageerror", (err) => warnings.push({ type: "pageerror", text: err.message }));
await page.goto(url, { waitUntil: "networkidle", timeout: 90000 }).catch((e) => warnings.push({ type: "goto", text: e.message }));
await page.waitForTimeout(1200);
// scroll through page to trigger lazy/reveal animations
await page.evaluate(async () => {
  document.documentElement.style.scrollBehavior = "auto";
  await new Promise((resolve) => {
    let y = 0;
    const step = () => {
      y += Math.round(window.innerHeight * 0.8);
      window.scrollTo(0, y);
      if (y < document.body.scrollHeight) setTimeout(step, 140);
      else { window.scrollTo(0, 0); setTimeout(resolve, 350); }
    };
    step();
  });
});
await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(450);
await page.screenshot({ path: outfile, fullPage: full === "true", type: outfile.endsWith(".png") ? "png" : "jpeg", quality: outfile.endsWith(".png") ? undefined : 86 });
const metrics = await page.evaluate(() => ({
  title: document.title,
  scrollWidth: document.documentElement.scrollWidth,
  clientWidth: document.documentElement.clientWidth,
  scrollHeight: document.body.scrollHeight,
  h1: document.querySelector("h1")?.innerText?.slice(0, 120)
}));
console.log(JSON.stringify({ metrics, warnings }, null, 2));
await browser.close();
