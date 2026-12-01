/**
 * Every photo must have a credit: each id in lib/generated/photos.json needs an entry in
 * data/image-credits.json with author, licence and source, and every file in
 * public/images/photos must belong to a listed photo.
 *
 *   node scripts/check-image-credits.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const photos = JSON.parse(fs.readFileSync(path.join(ROOT, "lib/generated/photos.json"), "utf8"));
const credits = JSON.parse(fs.readFileSync(path.join(ROOT, "data/image-credits.json"), "utf8"));
const problems = [];
for (const [id, p] of Object.entries(photos)) {
  const c = credits[p.credit];
  if (!c) problems.push(`no credit: ${id}`);
  else for (const f of ["author", "license", "licenseUrl", "sourceUrl", "source"]) if (!c[f]) problems.push(`credit ${id} missing ${f}`);
  for (const w of p.widths) if (!fs.existsSync(path.join(ROOT, "public/images/photos", `${id}-${w}.webp`))) problems.push(`missing file ${id}-${w}.webp`);
}
for (const f of fs.readdirSync(path.join(ROOT, "public/images/photos"))) {
  const id = f.replace(/-\d+\.webp$/, "");
  if (!photos[id]) problems.push(`orphan file ${f}`);
}
const bySource = Object.values(photos).reduce((a, p) => ((a[credits[p.credit]?.source ?? "?"] = (a[credits[p.credit]?.source ?? "?"] ?? 0) + 1), a), {});
const byLicence = Object.values(photos).reduce((a, p) => ((a[credits[p.credit]?.license ?? "?"] = (a[credits[p.credit]?.license ?? "?"] ?? 0) + 1), a), {});
console.log(`Photos: ${Object.keys(photos).length}`, bySource);
console.log("Licences:", byLicence);
if (problems.length) {
  console.log(`FAIL (${problems.length}):\n  ` + problems.slice(0, 30).join("\n  "));
  process.exit(1);
}
console.log("PASS: every photo has a complete credit and its files");
