/**
 * Checks every external link on the site.
 *
 *   npm run build
 *   node scripts/check-external-links.mjs                 (all links; report to docs/audit/external-links-report.md)
 *   node scripts/check-external-links.mjs --only-failed   (only links that failed last time, from docs/audit/external-links-failed.json)
 *   node scripts/check-external-links.mjs --no-browser    (skip the Playwright retry)
 *
 * Links come from every page in ./out (the same build that is live). Each is requested with a real
 * browser User-Agent: GET, follow redirects, 15 s timeout, one retry. Links that still fail are opened in
 * Chromium with Playwright. Exit code 1 when any link still fails.
 */
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const args = process.argv.slice(2);
const ONLY_FAILED = args.includes("--only-failed");
const NO_BROWSER = args.includes("--no-browser");
const FAILED_FILE = "docs/audit/external-links-failed.json";
const REPORT = "docs/audit/external-links-report.md";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

function walk(dir, out = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (f.endsWith(".html")) out.push(p);
  }
  return out;
}

const links = new Map(); // url -> Set(page)
if (!existsSync("out")) {
  console.error("No ./out folder. Run `npm run build` first.");
  process.exit(2);
}
for (const file of walk("out")) {
  const page = "/" + file.split("\\").join("/").replace(/^out\//, "").replace(/index\.html$/, "").replace(/\.html$/, "/");
  const html = readFileSync(file, "utf8");
  for (const m of html.matchAll(/<a\b[^>]*\bhref="(https?:\/\/[^"]+)"/g)) {
    const url = m[1].replace(/&amp;/g, "&").split("#")[0];
    if (/^https?:\/\/(www\.)?rentx\.us(\/|$)/.test(url)) continue;
    (links.get(url) ?? links.set(url, new Set()).get(url)).add(page);
  }
}

let urls = [...links.keys()].sort();
if (ONLY_FAILED) {
  const prev = existsSync(FAILED_FILE) ? JSON.parse(readFileSync(FAILED_FILE, "utf8")) : [];
  urls = urls.filter((u) => prev.includes(u));
  console.log(`Re-checking ${urls.length} links that failed last time.`);
} else console.log(`Checking ${urls.length} external links...`);

async function check(url) {
  let last = "";
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, { redirect: "follow", headers: { "User-Agent": UA, Accept: "text/html,application/xhtml+xml,*/*;q=0.8", "Accept-Language": "en-US,en;q=0.9" }, signal: AbortSignal.timeout(15000) });
      await res.body?.cancel();
      if (res.status < 400) return { ok: true, status: res.status, final: res.url };
      last = res.status;
    } catch (e) {
      last = e.cause?.code ?? e.name;
    }
  }
  return { ok: false, status: last };
}

const results = new Map();
const queue = [...urls];
await Promise.all(
  Array.from({ length: 10 }, async () => {
    while (queue.length) {
      const u = queue.shift();
      results.set(u, await check(u));
    }
  })
);

// Retry failures in a real browser: many government sites block non-browser clients.
const failed = urls.filter((u) => !results.get(u).ok);
if (failed.length && !NO_BROWSER) {
  let browser = null;
  try {
    const { chromium } = await import("playwright");
    browser = await chromium.launch({ channel: "chrome", args: ["--disable-quic"] }).catch(() => chromium.launch());
  } catch {
    browser = null;
  }
  if (browser) {
    const ctx = await browser.newContext({ userAgent: UA });
    for (const u of failed) {
      const page = await ctx.newPage();
      try {
        const resp = await page.goto(u, { timeout: 30000, waitUntil: "domcontentloaded" });
        const st = resp ? resp.status() : 0;
        if (st && st < 400) results.set(u, { ok: true, status: st, final: page.url(), via: "browser" });
        else results.get(u).browser = st || "no response";
      } catch (e) {
        results.get(u).browser = e.message.split("\n")[0].replace(/^page\.goto: /, "").slice(0, 80);
      }
      await page.close();
    }
    await browser.close();
  }
}

const bad = urls.filter((u) => !results.get(u).ok);
const lines = [
  "# External links report",
  "",
  `Run: ${new Date().toISOString()}${ONLY_FAILED ? " (only links that failed before)" : ""}`,
  "",
  `- Links checked: ${urls.length}`,
  `- OK: ${urls.length - bad.length} (${urls.filter((u) => results.get(u).via === "browser").length} needed a real browser)`,
  `- Still failing: ${bad.length}`,
  ""
];
if (bad.length) {
  lines.push("## Still failing", "", "| Link | Script | Browser | Used on |", "|---|---|---|---|");
  for (const u of bad) {
    const r = results.get(u);
    lines.push(`| ${u} | ${r.status} | ${r.browser ?? "not tried"} | ${[...links.get(u)].slice(0, 3).join(", ")} |`);
  }
  lines.push("");
}
const moved = urls.filter((u) => results.get(u).ok && results.get(u).final && new URL(results.get(u).final).hostname !== new URL(u).hostname);
if (moved.length) {
  lines.push("## Redirects to another host (check these still point to the official page)", "");
  for (const u of moved) lines.push(`- ${u} -> ${results.get(u).final}`);
  lines.push("");
}
if (!ONLY_FAILED) {
  writeFileSync(REPORT, lines.join("\n"));
  writeFileSync(FAILED_FILE, JSON.stringify(bad, null, 2) + "\n");
}
console.log(lines.join("\n"));
process.exit(bad.length ? 1 : 0);
