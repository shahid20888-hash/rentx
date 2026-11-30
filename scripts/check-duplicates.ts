/**
 * Duplicate-content check for articles and guides.
 *
 *   node scripts/check-duplicates.ts          (Node 22.6+ runs TypeScript directly)
 *
 * For every pair of documents in content/insights and content/guides it reports:
 *   - sentence overlap: share of the shorter document's sentences that also appear, normalized,
 *     in the other document
 *   - 8-word phrase overlap: share of the shorter document's 8-word sequences found in the other,
 *     which also catches lightly reworded copies
 * The check fails (exit code 1) if any pair reaches 5% on either measure.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const DIRS = ["content/insights", "content/guides"];
const LIMIT = 0.05;
const MIN_WORDS = 1500;
const MAX_WORDS = 2500;

type Doc = { id: string; sentences: Set<string>; shingles: Set<string>; words: number; isArticle: boolean };

function prose(src: string): string {
  return src
    .replace(/^export const meta[\s\S]*?\n};?\s*$/m, " ")
    .replace(/<[A-Z][\s\S]*?\/>/g, " ") // self-closing data components
    .replace(/<\/?[a-zA-Z][^>]*>/g, " ") // other tags
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1") // links -> text
    .replace(/[#*_`>|]/g, " ")
    .replace(/&apos;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function normalize(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
}

function load(): Doc[] {
  const docs: Doc[] = [];
  for (const dir of DIRS) {
    for (const file of fs.readdirSync(path.join(ROOT, dir))) {
      if (!file.endsWith(".mdx")) continue;
      const text = prose(fs.readFileSync(path.join(ROOT, dir, file), "utf8"));
      const sentences = new Set(
        text
          .split(/(?<=[.!?])\s+/)
          .map(normalize)
          .filter((s) => s.split(" ").length >= 6)
      );
      const words = normalize(text).split(" ").filter(Boolean);
      const shingles = new Set<string>();
      for (let i = 0; i + 8 <= words.length; i++) shingles.add(words.slice(i, i + 8).join(" "));
      docs.push({ id: `${path.basename(dir)}/${file.replace(/\.mdx$/, "")}`, sentences, shingles, words: words.length, isArticle: dir.endsWith("insights") });
    }
  }
  return docs;
}

function overlap(a: Set<string>, b: Set<string>): number {
  const [small, big] = a.size <= b.size ? [a, b] : [b, a];
  if (small.size === 0) return 0;
  let shared = 0;
  for (const x of small) if (big.has(x)) shared++;
  return shared / small.size;
}

const docs = load();
const rows: { a: string; b: string; sent: number; phr: number }[] = [];
for (let i = 0; i < docs.length; i++) {
  for (let j = i + 1; j < docs.length; j++) {
    rows.push({ a: docs[i].id, b: docs[j].id, sent: overlap(docs[i].sentences, docs[j].sentences), phr: overlap(docs[i].shingles, docs[j].shingles) });
  }
}
rows.sort((x, y) => Math.max(y.sent, y.phr) - Math.max(x.sent, x.phr));

const pct = (n: number) => `${(n * 100).toFixed(2)}%`;
console.log(`Documents: ${docs.length}   Pairs compared: ${rows.length}   Limit: ${pct(LIMIT)}\n`);
console.log("Word counts (prose only):");
for (const d of docs) {
  const flag = d.isArticle && (d.words < MIN_WORDS || d.words > MAX_WORDS) ? "  <-- outside 1,500-2,500" : "";
  console.log(`  ${String(d.words).padStart(5)}  ${d.id}${flag}`);
}
console.log("\nHighest-overlap pairs:");
for (const r of rows.slice(0, 15)) console.log(`  sentences ${pct(r.sent).padStart(7)}  phrases ${pct(r.phr).padStart(7)}  ${r.a}  <->  ${r.b}`);
const worst = rows[0];
const failing = rows.filter((r) => r.sent >= LIMIT || r.phr >= LIMIT);
console.log(`\nMaximum overlap: sentences ${pct(Math.max(...rows.map((r) => r.sent)))}, phrases ${pct(Math.max(...rows.map((r) => r.phr)))}`);
if (failing.length) {
  console.log(`FAIL: ${failing.length} pair(s) at or above ${pct(LIMIT)}`);
  process.exit(1);
}
console.log(`PASS: every pair is under ${pct(LIMIT)} (worst pair: ${worst?.a} <-> ${worst?.b})`);
