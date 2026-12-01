/**
 * Thin / duplicate content audit over the static build.
 *
 *   npm run build && node scripts/audit-content.mjs [--verbose]
 *
 * For every URL in out/sitemap.xml it reads out/<path>/index.html, keeps the main content
 * (<main> without nav, aside, forms, ads and the site footer) and reports:
 *   - total words and "unique" words (words in sentences that appear on no other page);
 *   - long paragraphs (25+ words) that appear word-for-word on another page.
 * Thresholds: articles and guides >= 1,200 words; city, state and compare pages >= 350 unique words.
 * Exit code 1 when a page is under its threshold or shares a long paragraph.
 */
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { parse } from "node-html-parser";

const VERBOSE = process.argv.includes("--verbose");
const sitemap = readFileSync("out/sitemap.xml", "utf8");
const paths = [...sitemap.matchAll(/<loc>https:\/\/rentx\.us([^<]*)<\/loc>/g)].map((m) => m[1]);

const kindOf = (p) =>
  /^\/insights\/.+/.test(p) ? "article" : /^\/guides\/.+/.test(p) ? "guide" : /^\/city\//.test(p) ? "city" : /^\/state\//.test(p) ? "state" : /^\/compare\/.+/.test(p) ? "compare" : "other";
const MIN = { article: 1200, guide: 1200, city: 350, state: 350, compare: 350 };

const norm = (s) => s.toLowerCase().replace(/[^a-z0-9$%. ]+/g, " ").replace(/\s+/g, " ").trim();
const words = (s) => (s.match(/[A-Za-z0-9$%][A-Za-z0-9$%.,'’-]*/g) ?? []).length;

const pages = [];
for (const p of paths) {
  const file = `out${p}index.html`;
  if (!existsSync(file)) continue;
  const root = parse(readFileSync(file, "utf8"));
  const main = root.querySelector("main") ?? root;
  main.querySelectorAll("nav, aside, form, script, style, noscript, footer, [aria-hidden='true'], .ad-slot, details.lg\\:col-span-2").forEach((n) => n.remove());
  const blocks = main
    .querySelectorAll("p, li, h1, h2, h3, h4, td, th, dd, dt, figcaption, blockquote, summary")
    .map((n) => n.text.replace(/\s+/g, " ").trim())
    .filter(Boolean);
  const sentences = blocks.flatMap((b) => b.split(/(?<=[.!?])\s+(?=[A-Z$0-9])/)).map((s) => s.trim()).filter((s) => words(s) >= 4);
  pages.push({ path: p, kind: kindOf(p), blocks, sentences, total: words(blocks.join(" ")) });
}

// Sentence and paragraph frequency across pages.
const sentenceCount = new Map();
const paraPages = new Map();
for (const pg of pages) {
  for (const s of new Set(pg.sentences.map(norm))) sentenceCount.set(s, (sentenceCount.get(s) ?? 0) + 1);
  for (const b of new Set(pg.blocks.filter((b) => words(b) >= 25).map(norm))) (paraPages.get(b) ?? paraPages.set(b, []).get(b)).push(pg.path);
}

const rows = [];
const problems = [];
for (const pg of pages) {
  const unique = pg.sentences.filter((s) => sentenceCount.get(norm(s)) === 1).reduce((n, s) => n + words(s), 0);
  // Listing pages repeat article descriptions by design; only programmatic place pages must not share paragraphs.
  const programmatic = pg.kind === "city" || pg.kind === "state" || pg.kind === "compare";
  const sharedParas = !programmatic ? [] : pg.blocks.filter((b) => words(b) >= 25 && (paraPages.get(norm(b))?.length ?? 0) > 1);
  const min = MIN[pg.kind];
  const measured = pg.kind === "article" || pg.kind === "guide" ? pg.total : unique;
  const ok = !min || measured >= min;
  rows.push({ ...pg, unique, sharedParas: sharedParas.length, ok, measured, min });
  if (!ok) problems.push(`${pg.path} (${pg.kind}): ${measured} ${pg.kind === "article" || pg.kind === "guide" ? "words" : "unique words"}, needs ${min}`);
  for (const b of sharedParas) problems.push(`${pg.path}: paragraph also on ${paraPages.get(norm(b)).filter((x) => x !== pg.path).slice(0, 2).join(", ")}: "${b.slice(0, 90)}..."`);
}

const byKind = {};
for (const r of rows) {
  const k = (byKind[r.kind] ??= { n: 0, min: Infinity, max: 0, sum: 0, fail: 0 });
  k.n++;
  k.min = Math.min(k.min, r.measured);
  k.max = Math.max(k.max, r.measured);
  k.sum += r.measured;
  if (!r.ok) k.fail++;
}
const lines = ["# Content audit", "", `Pages: ${rows.length}`, "", "| Type | Pages | Measure | Min | Avg | Max | Under threshold |", "|---|---|---|---|---|---|---|"];
for (const [k, v] of Object.entries(byKind))
  lines.push(`| ${k} | ${v.n} | ${k === "article" || k === "guide" ? "words" : k === "other" ? "unique words" : "unique words"} | ${v.min} | ${Math.round(v.sum / v.n)} | ${v.max} | ${v.fail} |`);
lines.push("", problems.length ? `## Problems (${problems.length})\n\n${problems.map((p) => `- ${p}`).join("\n")}` : "No problems found.");
if (VERBOSE) {
  lines.push("", "## All pages", "", "| Page | Words | Unique words |", "|---|---|---|");
  for (const r of rows.sort((a, b) => a.unique - b.unique)) lines.push(`| ${r.path} | ${r.total} | ${r.unique} |`);
}
mkdirSync("docs/audit", { recursive: true });
writeFileSync("docs/audit/content-report.md", lines.join("\n"));
console.log(lines.slice(0, 6 + Object.keys(byKind).length + 1).join("\n"));
console.log(problems.length ? `Problems: ${problems.length} (first: ${problems[0]})` : "PASS");
console.log("Report: docs/audit/content-report.md");
process.exit(problems.length ? 1 : 0);
