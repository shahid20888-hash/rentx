/**
 * Builds lib/generated/us-states-paths.json: one SVG path per state (Albers USA, Alaska and Hawaii
 * inset) from the U.S. Census Bureau cartographic boundary files, via the us-atlas package
 * (states-albers-10m, 975x610 viewBox). Census boundary files are public domain.
 *
 *   node scripts/build-map.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { feature } from "topojson-client";
import { presimplify, simplify, quantile, filter, filterWeight } from "topojson-simplify";
import { geoPath } from "d3-geo";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const raw = JSON.parse(fs.readFileSync(path.join(ROOT, "node_modules", "us-atlas", "states-albers-10m.json"), "utf8"));
// Simplify for the web: keep the most significant 0.7% of points (shared borders stay aligned).
const pre = presimplify(raw);
const simple = simplify(pre, quantile(pre, 0.993));
// Drop tiny islands that are invisible at this size.
const topo = filter(simple, filterWeight(simple, 12));
const filtered = new Map(feature(topo, topo.objects.states).features.filter((f) => f.geometry).map((f) => [f.id, f]));
// A state whose only ring was dropped by the island filter (DC) keeps its unfiltered shape.
const states = feature(simple, simple.objects.states).features.map((f) => filtered.get(f.id) ?? f);
const gen = geoPath(); // data is already projected
const round = (d) => d.replace(/(\d+)\.\d+/g, "$1");
/** Rewrites absolute M/L commands as relative ones (shorter numbers), keeping each ring's start absolute. */
function relative(d) {
  return d.replace(/M([^MZ]+)(Z?)/g, (_, body, z) => {
    const pts = body.split("L").map((p) => p.split(",").map(Number));
    let [px, py] = pts[0];
    let s = `M${px},${py}`;
    for (const [x, y] of pts.slice(1)) {
      const dx = x - px, dy = y - py;
      if (dx || dy) s += `l${dx},${dy}`;
      px = x; py = y;
    }
    return s + z;
  });
}

const out = {};
for (const f of states) {
  const fips = String(f.id).padStart(2, "0");
  const [cx, cy] = gen.centroid(f);
  out[fips] = { name: f.properties.name, d: relative(round(gen(f))), cx: Math.round(cx), cy: Math.round(cy) };
}
fs.writeFileSync(path.join(ROOT, "lib", "generated", "us-states-paths.json"), JSON.stringify({ viewBox: "0 0 975 610", states: out }) + "\n");
console.log(`States: ${Object.keys(out).length}, ${(JSON.stringify(out).length / 1024).toFixed(0)} KB`);
