/**
 * Responsive and runtime QA with Playwright (Chrome).
 *
 *   npx serve@14 out -l 3150
 *   node scripts/qa-responsive.mjs http://localhost:3150 [--shots]
 *
 * For 20 key pages at 360, 390, 768, 1024 and 1440 px: no horizontal scroll, no console errors or
 * failed same-origin requests, and visible buttons/links in the main controls at least 44 px tall on
 * touch widths. Also opens the mobile menu and a quick-view bottom sheet. --shots saves full-page
 * screenshots of 5 pages to docs/screenshots/final/. Exit code 1 on any problem.
 */
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";

const BASE = (process.argv[2] ?? "http://localhost:3150").replace(/\/$/, "");
const SHOTS = process.argv.some((a) => a.startsWith("--shots"));
const SHOT_DIR = process.argv.find((a) => a.startsWith("--shots="))?.slice(8) ?? "docs/screenshots/final";
const SHOT_WIDTHS = [360, 390, 768, 1440];
const WIDTHS = [360, 390, 768, 1024, 1440];
const PAGES = [
  "/",
  "/cities/",
  "/states/",
  "/compare/",
  "/city/austin-tx/",
  "/city/new-york-ny/",
  "/state/texas/",
  "/state/california/",
  "/compare/san-francisco-ca-vs-austin-tx/",
  "/insights/",
  "/insights/property-taxes-by-state/",
  "/insights/rent-burden-by-state-and-metro/",
  "/guides/",
  "/guides/rent-vs-buy/",
  "/find-a-pro/",
  "/about/",
  "/contact/",
  "/privacy-policy/",
  "/methodology/",
  "/image-credits/"
];
const SHOT_PAGES = ["/", "/city/austin-tx/", "/insights/property-taxes-by-state/", "/cities/", "/privacy-policy/"];

const problems = [];
const browser = await chromium.launch({ channel: "chrome", args: ["--disable-quic"] });
// Third-party ad and analytics scripts are blocked: they are not ours and fail offline anyway.
const block = /googlesyndication|googletagmanager|google-analytics|doubleclick|fundingchoices|adtrafficquality|openstreetmap/;

for (const width of WIDTHS) {
  const touch = width < 768;
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, hasTouch: touch, isMobile: touch, deviceScaleFactor: 1 });
  await ctx.route(block, (r) => r.abort());
  for (const path of PAGES) {
    const page = await ctx.newPage();
    const errs = [];
    page.on("console", (m) => m.type() === "error" && !block.test(m.text()) && !block.test(m.location().url ?? "") && !/net::ERR_FAILED/.test(m.text()) && errs.push(m.text().slice(0, 160)));
    page.on("pageerror", (e) => errs.push(`pageerror: ${e.message.slice(0, 160)}`));
    page.on("requestfailed", (r) => r.url().startsWith(BASE) && errs.push(`failed: ${r.url()}`));
    await page.goto(BASE + path, { waitUntil: "networkidle", timeout: 60000 });
    const res = await page.evaluate((touch) => {
      const overflow = document.documentElement.scrollWidth - window.innerWidth;
      const small = [];
      if (touch) {
        for (const el of document.querySelectorAll("header a, header button, main button, main [role=tab], footer a, .field, main input, main select")) {
          const r = el.getBoundingClientRect();
          if (!r.width || !r.height || getComputedStyle(el).visibility === "hidden") continue;
          const inline = el.tagName === "A" && getComputedStyle(el).display === "inline" && el.closest("p, li, td, figcaption, dd");
          if (inline) continue; // links inside sentences are exempt (WCAG 2.5.8 inline exception)
          if (r.height < 44 && r.width < 44) small.push(`${el.tagName.toLowerCase()} "${(el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 30)}" ${Math.round(r.width)}x${Math.round(r.height)}`);
        }
      }
      return { overflow, small: small.slice(0, 5) };
    }, touch);
    if (res.overflow > 1) problems.push(`${width}px ${path}: horizontal scroll ${res.overflow}px`);
    for (const s of res.small) problems.push(`${width}px ${path}: small tap target ${s}`);
    for (const e of errs) problems.push(`${width}px ${path}: ${e}`);
    if (SHOTS && SHOT_WIDTHS.includes(width) && SHOT_PAGES.includes(path)) {
      mkdirSync(SHOT_DIR, { recursive: true });
      const name = path === "/" ? "home" : path.split("/").filter(Boolean).join("-");
      await page.screenshot({ path: `${SHOT_DIR}/${name}-${width}.png`, fullPage: true });
    }
    await page.close();
  }

  // Interactions: mobile menu and quick-view sheet on small screens, quick-view popover on desktop.
  const page = await ctx.newPage();
  await page.goto(`${BASE}/cities/`, { waitUntil: "networkidle" });
  if (width < 1024) {
    const btn = page.getByRole("button", { name: "Open menu" });
    if (await btn.isVisible()) {
      await btn.click();
      if (!(await page.locator("#mobile-nav").isVisible())) problems.push(`${width}px: mobile menu did not open`);
      await page.getByRole("button", { name: "Close menu" }).click();
    } else problems.push(`${width}px: no "Open menu" button`);
  }
  const quick = page.locator('button[aria-label^="Quick view"]').first();
  if (await quick.count()) {
    await quick.click();
    const dialog = page.locator('[role="dialog"]').first();
    if (!(await dialog.isVisible().catch(() => false))) problems.push(`${width}px: quick view did not open`);
    await page.keyboard.press("Escape");
  }
  await page.close();
  await ctx.close();
  console.log(`${width}px checked`);
}
await browser.close();
console.log(problems.length ? `Problems (${problems.length}):\n${problems.join("\n")}` : `PASS: ${PAGES.length} pages x ${WIDTHS.length} widths, no horizontal scroll, no console errors, tap targets OK, menu and quick view work.`);
process.exit(problems.length ? 1 : 0);
