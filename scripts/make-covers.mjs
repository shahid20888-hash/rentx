/**
 * Branded 1200x630 Open Graph images: the page's cover photo, a dark gradient, the title in
 * Fraunces and the RentX logo. Rendered in Chrome (Playwright) so the site's own web fonts are used.
 *
 *   npm run build
 *   python -m http.server 3141 --directory out      (any static server for ./out)
 *   node scripts/make-covers.mjs http://localhost:3141
 *
 * Output: public/images/og/insight-<slug>.jpg, guide-<slug>.jpg and public/og-default.png (palette PNG)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE = (process.argv[2] ?? "http://localhost:3141").replace(/\/$/, "");
const OUT = path.join(ROOT, "public", "images", "og");
fs.mkdirSync(OUT, { recursive: true });

const css = fs.readdirSync(path.join(ROOT, "out", "_next", "static", "css")).map((f) => `${BASE}/_next/static/css/${f}`);
const photos = JSON.parse(fs.readFileSync(path.join(ROOT, "lib", "generated", "photos.json"), "utf8"));

function entries(file, kind) {
  const src = fs.readFileSync(path.join(ROOT, "lib", file), "utf8");
  return [...src.matchAll(/slug: "([^"]+)",\s*meta: \{\s*slug: "[^"]+",\s*title: ("(?:[^"\\]|\\.)*")/g)].map((m) => ({ kind, slug: m[1], title: JSON.parse(m[2]) }));
}

const jobs = [
  ...entries("insights.ts", "insight").map((e) => ({ ...e, photo: `cover-${e.slug}`, eyebrow: "RentX Insights", out: `insight-${e.slug}.jpg` })),
  ...entries("guides.ts", "guide").map((e) => ({ ...e, photo: `cover-guide-${e.slug}`, eyebrow: "RentX Moving guide", out: `guide-${e.slug}.jpg` })),
  { kind: "default", title: "Find a city you can afford to love.", photo: "page-home", eyebrow: "Cost of living from official BEA and Census data", out: "../../og-default.png" }
];

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

const browser = await chromium.launch({ channel: "chrome", args: ["--disable-quic"] });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
for (const j of jobs) {
  const p = photos[j.photo];
  const img = p ? `${BASE}/images/photos/${j.photo}-${Math.max(...p.widths.filter((w) => w <= 1600))}.webp` : "";
  await page.setContent(
    `<!doctype html><html><head>${css.map((c) => `<link rel="stylesheet" href="${c}">`).join("")}
    <style>
      *{margin:0;box-sizing:border-box}
      body{width:1200px;height:630px;position:relative;overflow:hidden;background:#0B1220;font-family:"Plus Jakarta Sans",sans-serif}
      .bg{position:absolute;inset:0;background:url('${img}') center/cover}
      .g{position:absolute;inset:0;background:linear-gradient(90deg,rgba(11,18,32,.92) 0%,rgba(11,18,32,.72) 48%,rgba(11,18,32,.15) 100%),linear-gradient(0deg,rgba(11,18,32,.7),transparent 55%)}
      .c{position:absolute;left:72px;right:300px;bottom:72px;color:#fff}
      .e{font-size:22px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.8)}
      h1{color:#fff !important;font-family:"Fraunces",Georgia,serif;font-weight:600;font-size:${j.title.length > 60 ? 54 : 64}px;line-height:1.05;margin-top:18px;letter-spacing:-.01em}
      .logo{position:absolute;left:72px;top:60px;display:flex;align-items:center;gap:14px;color:#fff;font-family:"Fraunces",Georgia,serif;font-size:34px;font-weight:600}
      .logo img{width:52px;height:52px;border-radius:14px}
      .bar{position:absolute;left:72px;top:140px;width:72px;height:6px;border-radius:3px;background:#2557D6}
    </style></head><body>
      <div class="bg"></div><div class="g"></div>
      <div class="logo"><img src="${BASE}/logo-rentx.png">RentX</div><div class="bar"></div>
      <div class="c"><div class="e">${esc(j.eyebrow)}</div><h1>${esc(j.title)}</h1></div>
    </body></html>`,
    { waitUntil: "networkidle" }
  );
  await page.evaluate(() => document.fonts.ready);
  const file = path.join(OUT, j.out);
  if (file.endsWith(".png")) await page.screenshot({ path: file, type: "png" });
  else await page.screenshot({ path: file, type: "jpeg", quality: 84 });
}
await browser.close();
console.log(`Wrote ${jobs.length} OG images`);

// Shrink the default PNG with a palette (Open Graph scrapers accept PNG up to a few MB, but smaller is faster).
const sharp = (await import("sharp")).default;
const def = path.join(ROOT, "public", "og-default.png");
const small = await sharp(def).png({ palette: true, quality: 82, compressionLevel: 9 }).toBuffer();
fs.writeFileSync(def, small);
