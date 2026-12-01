/**
 * Favicons and app icons from the largest logo source available.
 *
 *   node scripts/make-icons.mjs [source.png]
 *
 * Writes public/favicon-16x16.png, favicon-32x32.png, icon-192.png, icon-512.png, apple-touch-icon.png (180)
 * and a real multi-size public/favicon.ico (16, 32 and 48 px PNG frames).
 * Replace the source with a 512 px or larger logo for sharper large icons.
 */
import fs from "node:fs";
import sharp from "sharp";

const SRC = process.argv[2] ?? "scripts/icon-source.png";
const src = fs.readFileSync(SRC);
const png = (size) => sharp(src).resize(size, size, { kernel: "lanczos3" }).png({ compressionLevel: 9 }).toBuffer();

for (const [file, size] of [
  ["public/favicon-16x16.png", 16],
  ["public/favicon-32x32.png", 32],
  ["public/icon-192.png", 192],
  ["public/icon-512.png", 512],
  ["public/apple-touch-icon.png", 180]
]) {
  fs.writeFileSync(file, await png(size));
  console.log(`${file} ${size}px`);
}

// ICO container with PNG-compressed frames (supported by all current browsers).
const frames = await Promise.all([16, 32, 48].map(async (s) => ({ s, data: await png(s) })));
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(frames.length, 4);
let offset = 6 + 16 * frames.length;
const dir = frames.map(({ s, data }) => {
  const e = Buffer.alloc(16);
  e.writeUInt8(s, 0);
  e.writeUInt8(s, 1);
  e.writeUInt16LE(1, 4);
  e.writeUInt16LE(32, 6);
  e.writeUInt32LE(data.length, 8);
  e.writeUInt32LE(offset, 12);
  offset += data.length;
  return e;
});
fs.writeFileSync("public/favicon.ico", Buffer.concat([header, ...dir, ...frames.map((f) => f.data)]));
console.log("public/favicon.ico 16/32/48");
