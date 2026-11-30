/**
 * Generates 1200x630 PNG cover images for articles and the default Open Graph image.
 * Pure typography on the RentX "highway sign" palette: no photos, no people.
 *
 *   node scripts/make-covers.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const W = 1200;
const H = 630;
const C = { ink: "#14212B", paper: "#F2F4F1", sign: "#0A5C45", deep: "#07463A", amber: "#E8A317", white: "#FFFFFF" };

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function wrap(text, maxChars) {
  const words = text.split(" ");
  const lines = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > maxChars) {
      lines.push(cur.trim());
      cur = w;
    } else cur += " " + w;
  }
  if (cur.trim()) lines.push(cur.trim());
  return lines;
}

/** A small bar motif whose heights come from the slug, so no two covers share the same pattern. */
function bars(seed) {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const out = [];
  for (let i = 0; i < 7; i++) {
    h = (h * 1103515245 + 12345) >>> 0;
    const height = 40 + (h % 120);
    out.push(`<rect x="${940 + i * 26}" y="${520 - height}" width="16" height="${height}" rx="3" fill="${i === 3 ? C.amber : "rgba(255,255,255,0.35)"}"/>`);
  }
  return out.join("") + `<line x1="930" x2="1130" y1="440" y2="440" stroke="${C.white}" stroke-width="2" stroke-dasharray="6 6" opacity="0.8"/>`;
}

function coverSvg({ kicker, title, stat, slug }) {
  const lines = wrap(title, 26).slice(0, 4);
  const size = lines.length > 3 ? 54 : 60;
  const titleSvg = lines
    .map((l, i) => `<text x="88" y="${210 + i * (size + 12)}" font-size="${size}" font-weight="800" fill="${C.white}" font-family="Arial, Helvetica, sans-serif">${esc(l)}</text>`)
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="${C.paper}"/>
  <rect x="28" y="28" width="${W - 56}" height="${H - 56}" rx="26" fill="${C.sign}"/>
  <rect x="44" y="44" width="${W - 88}" height="${H - 88}" rx="18" fill="none" stroke="${C.white}" stroke-width="4"/>
  <rect x="88" y="96" width="${esc(kicker).length * 15 + 40}" height="44" rx="8" fill="${C.amber}"/>
  <text x="108" y="127" font-size="24" font-weight="700" fill="${C.ink}" font-family="Arial, Helvetica, sans-serif">${esc(kicker.toUpperCase())}</text>
  ${titleSvg}
  <text x="88" y="540" font-size="28" font-weight="700" fill="${C.amber}" font-family="Arial, Helvetica, sans-serif">${esc(stat)}</text>
  <text x="${W - 88}" y="128" text-anchor="end" font-size="30" font-weight="800" fill="${C.white}" font-family="Arial, Helvetica, sans-serif">RentX</text>
  ${bars(slug)}
</svg>`;
}

async function render(svg, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  await sharp(Buffer.from(svg)).png({ compressionLevel: 9, palette: true }).toFile(dest);
}

const articles = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts", "covers.json"), "utf8"));
for (const a of articles) {
  await render(coverSvg(a), path.join(ROOT, "public", "images", "insights", `${a.slug}.png`));
}

await render(
  coverSvg({
    kicker: "Cost of living, from federal data",
    title: "Compare prices, rents and incomes across US cities and states",
    stat: "BEA price levels · Census rents and incomes",
    slug: "og-default"
  }),
  path.join(ROOT, "public", "og-default.png")
);

console.log(`Wrote ${articles.length} covers and public/og-default.png`);
