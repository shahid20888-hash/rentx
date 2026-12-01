// Lists files in public/images that no source file references (pages, components, MDX, data, generated JSON).
// Usage: node scripts/find-unused-images.mjs
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

const ROOT = process.cwd();
const IMG_DIR = join(ROOT, "public", "images");
const SOURCE_DIRS = ["app", "components", "lib", "content", "data", "styles", "worker"];
const SOURCE_EXT = /\.(tsx?|mjs|js|mdx|json|css)$/;

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

const corpus = SOURCE_DIRS.flatMap((d) => {
  try {
    return walk(join(ROOT, d));
  } catch {
    return [];
  }
})
  .filter((f) => SOURCE_EXT.test(f))
  .map((f) => readFileSync(f, "utf8"))
  .join("\n");

// Photos are referenced by id in lib/generated/photos.json ("city-austin-tx-hero" -> files city-austin-tx-hero-800.webp etc.).
const unused = [];
for (const file of walk(IMG_DIR)) {
  const rel = "/" + relative(join(ROOT, "public"), file).split(sep).join("/");
  const base = rel.split("/").pop();
  const id = base.replace(/-(400|800|1200|1600)\.webp$/, "").replace(/\.[a-z]+$/, "");
  // Social cards are built from a template path: `/images/og/insight-${slug}.jpg`, `/images/og/guide-${slug}.jpg`.
  const og = rel.match(/^\/images\/og\/(insight|guide)-(.+)\.jpg$/);
  if (og && corpus.includes(`/images/og/${og[1]}-`) && corpus.includes(og[2])) continue;
  if (corpus.includes(rel) || corpus.includes(base) || corpus.includes(`"${id}"`) || corpus.includes(`/${id}.`)) continue;
  unused.push(`${rel}  (${Math.round(statSync(file).size / 1024)} KB)`);
}

console.log(unused.length ? `Unused images (${unused.length}):\n${unused.join("\n")}` : "No unused images.");
