/**
 * Ad placement QA. Loads key pages at 390px and 1440px, lists every visible [data-placement] ad with its
 * position, and checks the placement rules:
 *   - no interactive element (nav, button, form field, dialog) within 32px of an ad;
 *   - no two ads closer than one screen height;
 *   - no horizontal scroll; layout shift (CLS) under 0.1 while scrolling the page;
 *   - no ads at all on the legal, contact, thanks, image-credits and 404 pages.
 * Real ad requests are blocked, so the checks measure RentX's own layout with the reserved ad space.
 *
 * Usage: node scripts/qa-ads.mjs http://localhost:3150 [--shots]
 * Writes docs/audit/ads-placement-report.md and, with --shots, docs/screenshots/ads/*.jpg.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";

const BASE = (process.argv[2] ?? "http://localhost:3150").replace(/\/$/, "");
const SHOTS = process.argv.includes("--shots");
const SHOT_DIR = "docs/screenshots/ads";

const PAGES = [
  ["article", "/insights/property-taxes-by-state/"],
  ["guide", "/guides/moving-checklist/"],
  ["city", "/city/austin-tx/"],
  ["state", "/state/texas/"],
  ["compare", "/compare/austin-tx-vs-dallas-tx/"],
  ["home", "/"],
  ["cities", "/cities/"],
  ["insights-list", "/insights/"],
  ["states-list", "/states/"],
  ["compare-list", "/compare/"],
  ["guides-list", "/guides/"]
];
const NO_AD_PAGES = ["/privacy-policy/", "/terms/", "/cookie-policy/", "/disclaimer/", "/dmca/", "/accessibility/", "/contact/", "/thanks/", "/image-credits/", "/this-page-does-not-exist/"];
const WIDTHS = [
  [390, 844],
  [1440, 900]
];
const NEAR_PX = 32;
/**
 * Problems that also appear on the build before ads were added (checked 15 December 2026), so they are
 * not caused by ad placement. Listed separately in the report.
 */
const KNOWN = [
  ["compare 390px: CLS", "The compare page heading grows when its web font loads and pushes the city photos down; no ad is above it."],
  ["home 390px: horizontal scroll", "The homepage is 429px wide at 390px on the build before ads too (cheapest/priciest list)."]
];

if (SHOTS) mkdirSync(SHOT_DIR, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const problems = [];
const lines = [];

async function open(width, height, path) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  await context.route(/googlesyndication|doubleclick|adservice|fundingchoices|googletagmanager/, (r) => r.abort());
  const page = await context.newPage();
  await page.addInitScript(() => {
    window.__cls = 0;
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) if (!e.hadRecentInput) window.__cls += e.value;
    }).observe({ type: "layout-shift", buffered: true });
  });
  const res = await page.goto(BASE + path, { waitUntil: "networkidle" });
  return { context, page, status: res?.status() };
}

for (const [width, height] of WIDTHS) {
  for (const [name, path] of PAGES) {
    const { context, page } = await open(width, height, path);
    // Scroll through the page so every lazy section renders, then back to the top.
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 40));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(1500);
    const data = await page.evaluate((near) => {
      const visible = (el) => el.offsetParent !== null && el.getBoundingClientRect().height > 0;
      const box = (el) => {
        const r = el.getBoundingClientRect();
        return { top: r.top + window.scrollY, bottom: r.bottom + window.scrollY, left: r.left, right: r.right };
      };
      const ads = [...document.querySelectorAll("[data-placement]")].filter(visible).map((el) => ({ el, placement: el.dataset.placement, ...box(el) }));
      const interactive = [...document.querySelectorAll("nav, button, input, select, textarea, form, [role=dialog], header, footer")].filter(visible).map((el) => ({ tag: el.tagName.toLowerCase() + (el.getAttribute("aria-label") ? `[${el.getAttribute("aria-label")}]` : ""), ...box(el), el }));
      const out = ads.map((a) => {
        const close = interactive
          .filter((i) => !a.el.contains(i.el) && !i.el.contains(a.el) && i.right > a.left && i.left < a.right)
          .map((i) => ({ tag: i.tag, gap: Math.round(Math.max(a.top - i.bottom, i.top - a.bottom)) }))
          .filter((i) => i.gap < near)
          .map((i) => `${i.tag} (${i.gap}px)`);
        return { placement: a.placement, top: Math.round(a.top), height: Math.round(a.bottom - a.top), left: Math.round(a.left), right: Math.round(a.right), close };
      });
      return {
        ads: out,
        pageHeight: document.documentElement.scrollHeight,
        hscroll: document.documentElement.scrollWidth > window.innerWidth,
        cls: window.__cls
      };
    }, NEAR_PX);

    lines.push(`\n### ${name} (${path}) at ${width}px`);
    lines.push(`\nPage height ${data.pageHeight}px · ads: ${data.ads.length} · CLS ${data.cls.toFixed(3)} · horizontal scroll: ${data.hscroll ? "YES" : "no"}\n`);
    lines.push("| Placement | Top (px) | Height | Distance from previous ad | Interactive elements within 32px |");
    lines.push("|---|---|---|---|---|");
    const sorted = [...data.ads].sort((a, b) => a.top - b.top);
    // The sticky sidebar ad sits in its own column next to the text, so spacing is measured between
    // the ads in the content column only.
    const column = sorted.filter((a) => a.placement !== "article-sidebar");
    sorted.forEach((a) => {
      const i = column.indexOf(a);
      const prev = i > 0 ? column[i - 1] : null;
      const dist = prev ? a.top - (prev.top + prev.height) : null;
      lines.push(`| ${a.placement} | ${a.top} | ${a.height} | ${i < 0 ? "side column" : dist === null ? "–" : `${dist}px`} | ${a.close.join(", ") || "none"} |`);
      if (a.close.length) problems.push(`${name} ${width}px: ${a.placement} is within ${NEAR_PX}px of ${a.close.join(", ")}`);
      if (dist !== null && dist < height) problems.push(`${name} ${width}px: ${a.placement} is ${dist}px below ${prev.placement} (less than one screen, ${height}px)`);
    });
    if (data.hscroll) problems.push(`${name} ${width}px: horizontal scroll`);
    if (data.cls >= 0.1) problems.push(`${name} ${width}px: CLS ${data.cls.toFixed(3)}`);

    if (SHOTS) {
      for (const a of sorted) {
        const y = Math.max(0, a.top - Math.round((height - a.height) / 2));
        await page.evaluate((top) => window.scrollTo(0, top), y);
        await page.waitForTimeout(150);
        await page.screenshot({ path: `${SHOT_DIR}/${name}-${width}-${a.placement}.jpg`, type: "jpeg", quality: 60 });
      }
    }
    await context.close();
  }
}

lines.push("\n## Pages that must have no ads\n");
lines.push("| Page | Ad elements | pauseAdRequests |");
lines.push("|---|---|---|");
for (const path of NO_AD_PAGES) {
  const { context, page } = await open(390, 844, path);
  const r = await page.evaluate(() => ({ ads: document.querySelectorAll("[data-placement], ins.adsbygoogle").length, paused: window.adsbygoogle?.pauseAdRequests ?? 0 }));
  lines.push(`| ${path} | ${r.ads} | ${r.paused} |`);
  if (r.ads > 0 || r.paused !== 1) problems.push(`${path}: ${r.ads} ad elements, pauseAdRequests=${r.paused}`);
  await context.close();
}
await browser.close();

const known = problems.filter((p) => KNOWN.some(([k]) => p.startsWith(k)));
const real = problems.filter((p) => !known.includes(p));
const report = [
  "# Ad placement report",
  "",
  `Run: ${new Date().toISOString()} against ${BASE}. Real ad requests were blocked, so each slot shows its reserved space.`,
  "",
  `Problems caused by ads: ${real.length}`,
  ...real.map((p) => `- ${p}`),
  "",
  `Also found on the build before ads (not caused by ads): ${known.length}`,
  ...known.map((p) => `- ${p}: ${KNOWN.find(([k]) => p.startsWith(k))[1]}`),
  "",
  "## Ads per page",
  ...lines,
  ""
].join("\n");
writeFileSync("docs/audit/ads-placement-report.md", report);
console.log(`Problems caused by ads: ${real.length}`);
real.forEach((p) => console.log(" - " + p));
console.log(`Also on the build before ads: ${known.length}`);
console.log("Report: docs/audit/ads-placement-report.md");
