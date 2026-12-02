/**
 * Image audit: one photo = one subject.
 *
 *   node scripts/audit-images.mjs
 *
 * - Every photo id belongs to one subject (a city, a state, an article/guide cover or a page hero).
 * - The same source file (Commons title / URL) must not be used twice (two subjects, or hero + gallery).
 * - Perceptual hash (dHash, 9x8 grey) of every photo catches near-duplicates even when resized or re-encoded.
 * - Every photo has a complete credit with an allowed licence; every credit has a photo.
 * Exit code 1 when a problem is found.
 */
import { readFileSync } from "node:fs";
import sharp from "sharp";

const photos = JSON.parse(readFileSync("lib/generated/photos.json", "utf8"));
const credits = JSON.parse(readFileSync("data/image-credits.json", "utf8"));
const NEAR = 6; // Hamming distance on a 64-bit dHash
const ALLOWED = /^(public domain|pd|cc0|cc by(-sa)? [0-9.]+( [a-z]+)?|cc by(-sa)?|unsplash license|pexels license)$/i;

const problems = [];
const subjectOf = (id) => {
  let m;
  if ((m = id.match(/^city-(.+)-(hero|g\d)$/))) return `city:${m[1]}`;
  if ((m = id.match(/^state-(.+)-hero$/))) return `state:${m[1]}`;
  if ((m = id.match(/^cover-guide-(.+)$/))) return `guide:${m[1]}`;
  if ((m = id.match(/^cover-(.+)$/))) return `article:${m[1]}`;
  if ((m = id.match(/^page-(.+)$/))) return `page:${m[1]}`;
  if ((m = id.match(/^life-(.+)$/))) return `lifestyle:${m[1]}`;
  return `other:${id}`;
};

// Credits: complete, allowed licence, both directions.
for (const id of Object.keys(photos)) {
  const c = credits[photos[id].credit ?? id];
  if (!c) {
    problems.push(`no credit: ${id}`);
    continue;
  }
  for (const f of ["source", "title", "author", "license", "sourceUrl"]) if (!c[f]) problems.push(`credit missing ${f}: ${id}`);
  if (c.license && !ALLOWED.test(c.license.trim())) problems.push(`licence not allowed (${c.license}): ${id}`);
}
for (const id of Object.keys(credits)) if (!photos[id]) problems.push(`credit without photo: ${id}`);

// Same source file used for two subjects.
const bySource = new Map();
for (const [id, c] of Object.entries(credits)) {
  const key = (c.sourceUrl ?? c.title ?? id).toLowerCase();
  (bySource.get(key) ?? bySource.set(key, []).get(key)).push(id);
}
for (const [src, ids] of bySource) {
  const subjects = new Set(ids.map(subjectOf));
  if (subjects.size > 1) problems.push(`same source file for ${[...subjects].join(" + ")}: ${ids.join(", ")} (${src})`);
  // Same subject too: a hero and a gallery photo cut from one file would show the same picture twice on a page.
  else if (ids.length > 1) problems.push(`same source file used twice on one page: ${ids.join(", ")} (${src})`);
}

// Perceptual near-duplicates across different subjects.
async function meanColour(file) {
  const { channels } = await sharp(file).stats();
  return channels.slice(0, 3).map((c) => c.mean);
}
async function dhash(file) {
  const px = await sharp(file).greyscale().resize(9, 8, { fit: "fill" }).raw().toBuffer();
  let h = 0n;
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) h = (h << 1n) | (px[y * 9 + x] > px[y * 9 + x + 1] ? 1n : 0n);
  return h;
}
const bits = (n) => n.toString(2).replace(/0/g, "").length;
const hashes = [];
for (const id of Object.keys(photos)) {
  const file = `public/images/photos/${id}-400.webp`;
  hashes.push({ id, h: await dhash(file), c: await meanColour(file) });
}
for (let i = 0; i < hashes.length; i++)
  for (let j = i + 1; j < hashes.length; j++) {
    const a = hashes[i], b = hashes[j];
    if (subjectOf(a.id) === subjectOf(b.id)) continue;
    const d = bits(a.h ^ b.h);
    // Same structure AND similar average colour: a grey-scale hash alone confuses e.g. a sunset with a night river.
    const colourGap = Math.max(...a.c.map((v, k) => Math.abs(v - b.c[k])));
    if (d <= NEAR && colourGap < 25) problems.push(`near-duplicate (distance ${d}): ${a.id} ~ ${b.id}`);
  }

console.log(`Photos: ${Object.keys(photos).length}, credits: ${Object.keys(credits).length}, subjects: ${new Set(Object.keys(photos).map(subjectOf)).size}`);
console.log(problems.length ? `Problems (${problems.length}):\n${problems.join("\n")}` : "PASS: one photo per subject, no near-duplicates, all credits complete with allowed licences.");
process.exit(problems.length ? 1 : 0);
