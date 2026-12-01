/**
 * Full-page screenshots of key pages at mobile and desktop widths.
 *
 *   node scripts/screenshots.mjs https://rentx.us docs/screenshots/before
 *
 * Uses the locally installed Google Chrome (no browser download).
 */
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const BASE = (process.argv[2] ?? "https://rentx.us").replace(/\/$/, "");
const OUT = process.argv[3] ?? "docs/screenshots/after";
const PAGES = [
  ["home", "/"],
  ["article", "/insights/new-york-vs-florida-cost-of-living/"],
  ["city", "/city/denver-co/"],
  ["state", "/state/texas/"],
  ["cities", "/cities/"]
];
const WIDTHS = [390, 1440];

fs.mkdirSync(OUT, { recursive: true });
// HTTP/3 (QUIC) to Cloudflare fails on some networks; plain HTTPS is fine for screenshots.
const browser = await chromium.launch({ channel: "chrome", args: ["--disable-quic"] });
for (const w of WIDTHS) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 800 ? 844 : 900 }, deviceScaleFactor: 1, isMobile: w < 800, hasTouch: w < 800 });
  const page = await ctx.newPage();
  for (const [name, p] of PAGES) {
    await page.goto(BASE + p, { waitUntil: "networkidle", timeout: 90000 });
    // Scroll through once so lazy images load.
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 60));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(500);
    const file = path.join(OUT, `${name}-${w}.png`);
    await page.screenshot({ path: file, fullPage: true });
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    console.log(`${file}  height=${h}px`);
  }
  await ctx.close();
}
await browser.close();
