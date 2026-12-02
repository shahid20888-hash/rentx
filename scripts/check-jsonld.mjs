/**
 * Validates the JSON-LD structured data in every built page (out/).
 *
 *   npm run build && node scripts/check-jsonld.mjs
 *
 * Every <script type="application/ld+json"> must parse, and each schema type must carry the
 * properties Google uses for it. Exit code 1 on any error.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const REQUIRED = {
  Organization: ["name", "url", "logo"],
  WebSite: ["name", "url"],
  Article: ["headline", "datePublished", "dateModified", "author", "publisher", "image", "mainEntityOfPage"],
  BreadcrumbList: ["itemListElement"],
  FAQPage: ["mainEntity"],
  Person: ["name", "url"],
  Dataset: ["name", "description"],
  ItemList: ["itemListElement"]
};

function walk(dir, out = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (f.endsWith(".html")) out.push(p);
  }
  return out;
}

const errors = [];
const counts = {};
const check = (node, file) => {
  const type = Array.isArray(node["@type"]) ? node["@type"][0] : node["@type"];
  counts[type] = (counts[type] ?? 0) + 1;
  for (const key of REQUIRED[type] ?? []) if (node[key] == null || node[key] === "" || (Array.isArray(node[key]) && !node[key].length)) errors.push(`${file}: ${type} missing ${key}`);
  if (type === "WebSite" && node.potentialAction) {
    const t = node.potentialAction.target?.urlTemplate ?? node.potentialAction.target;
    if (!String(t).includes("{search_term_string}")) errors.push(`${file}: SearchAction target has no {search_term_string}`);
  }
  if (type === "BreadcrumbList")
    node.itemListElement.forEach((it, i) => {
      if (it.position !== i + 1 || !it.name || (!it.item && i !== node.itemListElement.length - 1)) errors.push(`${file}: breadcrumb item ${i + 1} incomplete`);
    });
  if (type === "BreadcrumbList")
    for (const it of node.itemListElement) if (it.item && !/^https:\/\/rentx\.us\/(.*\/)?$/.test(it.item)) errors.push(`${file}: breadcrumb item is not a canonical https://rentx.us/.../ URL: ${it.item}`);
  if (type === "FAQPage")
    node.mainEntity.forEach((q) => {
      if (q["@type"] !== "Question" || !q.name || !q.acceptedAnswer?.text) errors.push(`${file}: FAQ question "${q.name ?? "?"}" has no answer text`);
    });
  if (type === "Article") {
    if (!node.author?.name) errors.push(`${file}: Article author has no name`);
    if (Number.isNaN(Date.parse(node.datePublished))) errors.push(`${file}: Article datePublished not a date`);
  }
};

const files = walk("out");
for (const file of files) {
  const html = readFileSync(file, "utf8");
  for (const m of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    let data;
    try {
      data = JSON.parse(m[1]);
    } catch (e) {
      errors.push(`${file}: invalid JSON (${e.message})`);
      continue;
    }
    for (const node of Array.isArray(data) ? data : data["@graph"] ?? [data]) check(node, file.replace(/\\/g, "/"));
  }
}

console.log(`Pages: ${files.length}. Structured data found: ${Object.entries(counts).map(([k, v]) => `${k} ${v}`).join(", ")}`);
console.log(errors.length ? `Errors (${errors.length}):\n${[...new Set(errors)].slice(0, 40).join("\n")}` : "PASS: all JSON-LD parses and has the required properties.");
process.exit(errors.length ? 1 : 0);
