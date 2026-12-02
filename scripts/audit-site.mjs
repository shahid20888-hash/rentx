/**
 * Full site audit: crawl, links, images and SEO tags.
 *
 *   npm run build && npx serve@14 out -l 3150
 *   node scripts/audit-site.mjs http://localhost:3150             (the build)
 *   node scripts/audit-site.mjs https://rentx.us --external       (the live site, with outbound links)
 *
 * Options:
 *   --external          also check every outbound link (browser User-Agent, HEAD then GET, one retry;
 *                       anything still failing is opened in a real browser with Playwright)
 *   --report=<file>     write a Markdown report (default docs/audit/link-report.md)
 *
 * Exit code 1 when any problem is found.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { parse } from "node-html-parser";

const args = process.argv.slice(2);
const BASE = (args.find((a) => !a.startsWith("--")) ?? "http://localhost:3150").replace(/\/$/, "");
const CHECK_EXTERNAL = args.includes("--external");
const REPORT = args.find((a) => a.startsWith("--report="))?.slice(9) ?? "docs/audit/link-report.md";
const SITE = "https://rentx.us";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const MAX_IMAGE_BYTES = 250 * 1024;
const NOINDEX_ALLOWED = new Set(["/thanks/", "/404/", "/this-page-does-not-exist-audit/"]);
const TITLE_MAX = 60;
const DESC_MAX = 155;

const problems = []; // { kind, detail, where }
const add = (kind, detail, where = "") => problems.push({ kind, detail, where });

const pages = new Map(); // path -> info
const assets = new Map(); // path -> Set(from)
const external = new Map(); // url -> Set(from)
const linkedFrom = new Map(); // path -> Set(from)

const isInternal = (u) => u.origin === BASE || u.origin === SITE;

function classify(href, from) {
  if (!href) return null;
  href = href.trim();
  if (/^(#|mailto:|tel:|javascript:|data:|sms:)/i.test(href)) return null;
  let u;
  try {
    u = new URL(href, BASE + from);
  } catch {
    add("bad-href", href, from);
    return null;
  }
  if (!/^https?:$/.test(u.protocol)) return null;
  if (!isInternal(u)) return { external: u.href.split("#")[0] };
  if (u.pathname.startsWith("/_next/") || u.pathname.startsWith("/api/") || u.pathname.startsWith("/cdn-cgi/")) return null;
  if (/\.[a-z0-9]+$/i.test(u.pathname)) return { asset: u.pathname };
  return { page: u.pathname, slashless: !u.pathname.endsWith("/") };
}

async function get(url, opts = {}) {
  return fetch(url, { redirect: "manual", headers: { "User-Agent": UA }, ...opts });
}

async function crawlPage(path) {
  const res = await get(BASE + path);
  const info = { status: res.status, location: res.headers.get("location"), xRobots: res.headers.get("x-robots-tag") };
  pages.set(path, info);
  if (res.status !== 200) return [];
  const html = await res.text();
  const root = parse(html);
  const meta = (sel) => root.querySelector(sel)?.getAttribute("content") ?? null;
  info.title = root.querySelector("title")?.text.trim() ?? null;
  info.description = meta('meta[name="description"]');
  info.canonical = root.querySelector('link[rel="canonical"]')?.getAttribute("href") ?? null;
  info.ogImage = meta('meta[property="og:image"]');
  info.robots = meta('meta[name="robots"]');
  info.h1 = root.querySelectorAll("h1").length;
  info.noindex = /noindex/i.test(info.robots ?? "") || /noindex/i.test(info.xRobots ?? "");

  for (const img of root.querySelectorAll("img")) {
    const src = img.getAttribute("src");
    const alt = img.getAttribute("alt");
    const decorative = alt === "" || img.getAttribute("aria-hidden") === "true" || img.getAttribute("role") === "presentation";
    if (alt == null) add("img-missing-alt", src ?? "(no src)", path);
    else if (!decorative && alt.trim().length < 3) add("img-weak-alt", `${src} alt="${alt}"`, path);
    if (!img.getAttribute("width") || !img.getAttribute("height")) add("img-no-dimensions", src ?? "(no src)", path);
    const srcs = [src, ...(img.getAttribute("srcset") ?? "").split(",").map((s) => s.trim().split(/\s+/)[0])].filter(Boolean);
    for (const s of srcs) {
      const c = classify(s, path);
      if (c?.asset) (assets.get(c.asset) ?? assets.set(c.asset, new Set()).get(c.asset)).add(path);
      else if (c?.external) add("img-external", s, path);
    }
  }
  if (info.ogImage) {
    const c = classify(info.ogImage, path);
    if (c?.asset) (assets.get(c.asset) ?? assets.set(c.asset, new Set()).get(c.asset)).add(path);
  }

  const next = [];
  for (const a of root.querySelectorAll("a[href]")) {
    const c = classify(a.getAttribute("href"), path);
    if (!c) continue;
    if (c.external) (external.get(c.external) ?? external.set(c.external, new Set()).get(c.external)).add(path);
    else if (c.asset) (assets.get(c.asset) ?? assets.set(c.asset, new Set()).get(c.asset)).add(path);
    else {
      if (c.slashless) add("link-no-trailing-slash", c.page, path);
      const p = c.slashless ? `${c.page}/` : c.page;
      (linkedFrom.get(p) ?? linkedFrom.set(p, new Set()).get(p)).add(path);
      next.push(p);
    }
  }
  return next;
}

async function pool(items, n, fn) {
  const queue = [...items];
  await Promise.all(
    Array.from({ length: n }, async () => {
      while (queue.length) await fn(queue.shift());
    })
  );
}

// ---- 1. robots.txt and sitemap.xml
const robotsRes = await get(`${BASE}/robots.txt`);
const robots = robotsRes.status === 200 ? await robotsRes.text() : "";
if (robotsRes.status !== 200) add("robots", `robots.txt returned ${robotsRes.status}`);
if (!/^sitemap:\s*https:\/\/rentx\.us\/sitemap\.xml/im.test(robots)) add("robots", "robots.txt does not point to https://rentx.us/sitemap.xml");
// Only groups that apply to Google Search and AdSense matter. Cloudflare's managed robots.txt adds
// "Disallow: /" groups for AI-training crawlers (GPTBot, CCBot, Google-Extended...), which affect neither.
{
  const CARE = new Set(["*", "googlebot", "mediapartners-google"]);
  let agents = [];
  let inRules = false;
  for (const raw of robots.split("\n")) {
    const line = raw.replace(/#.*/, "").trim();
    const ua = line.match(/^user-agent:\s*(.+)$/i);
    if (ua) {
      if (inRules) agents = [];
      agents.push(ua[1].trim().toLowerCase());
      inRules = false;
      continue;
    }
    const m = line.match(/^disallow:\s*(\S*)/i);
    if (m || /^allow:/i.test(line)) inRules = true;
    if (m && agents.some((a) => CARE.has(a)) && (m[1] === "/" || /^\/(city|state|insights|guides|compare|cities|states)\b/.test(m[1])))
      add("robots", `robots.txt blocks content for ${agents.join(", ")}: ${line}`);
  }
}

const smRes = await get(`${BASE}/sitemap.xml`);
const sitemap = smRes.status === 200 ? [...(await smRes.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim()) : [];
if (!sitemap.length) add("sitemap", `sitemap.xml missing or empty (status ${smRes.status})`);
const sitemapPaths = new Set();
for (const loc of sitemap) {
  const u = new URL(loc);
  if (u.origin !== SITE) add("sitemap", `URL not on ${SITE}: ${loc}`);
  if (!u.pathname.endsWith("/")) add("sitemap", `no trailing slash: ${loc}`);
  sitemapPaths.add(u.pathname);
}

// ---- 2. Crawl every page reachable from / and the sitemap
const seen = new Set();
let frontier = ["/", ...sitemapPaths, "/this-page-does-not-exist-audit/"];
while (frontier.length) {
  const batch = [...new Set(frontier)].filter((p) => !seen.has(p));
  batch.forEach((p) => seen.add(p));
  const found = [];
  await pool(batch, 8, async (p) => {
    try {
      found.push(...(await crawlPage(p)));
    } catch (e) {
      add("fetch-error", `${p}: ${e.message}`);
    }
  });
  frontier = found;
}

// ---- 3. Page checks
const indexable = [];
let noindexCompare = 0;
for (const [path, info] of pages) {
  if (path === "/this-page-does-not-exist-audit/") {
    if (info.status !== 404) add("404-page", `unknown URL returned ${info.status}, expected 404`);
    continue;
  }
  if (info.status !== 200) {
    const from = [...(linkedFrom.get(path) ?? [])].slice(0, 3).join(", ");
    add("internal-link", `${path} -> ${info.status}${info.location ? ` (${info.location})` : ""}`, from);
    continue;
  }
  if (info.noindex) {
    // Compare pairs below the content threshold are deliberately noindex (and left out of the sitemap).
    if (path.startsWith("/compare/") && path !== "/compare/") noindexCompare++;
    else if (!NOINDEX_ALLOWED.has(path)) add("noindex", `unexpected noindex on ${path}`);
    if (sitemapPaths.has(path)) add("sitemap", `noindex page is in the sitemap: ${path}`);
    continue;
  }
  indexable.push(path);
  if (!info.title) add("seo-title", "missing <title>", path);
  else if (info.title.length > TITLE_MAX) add("seo-title-long", `${info.title.length} chars: ${info.title}`, path);
  if (/\|\s*RentX\s*\|\s*RentX/i.test(info.title ?? "")) add("seo-title", `duplicated suffix: ${info.title}`, path);
  if (!info.description) add("seo-description", "missing meta description", path);
  else if (info.description.length > DESC_MAX) add("seo-description-long", `${info.description.length} chars`, path);
  if (!info.canonical) add("seo-canonical", "missing canonical", path);
  else if (info.canonical !== `${SITE}${path}`) add("seo-canonical", `canonical is ${info.canonical}`, path);
  if (!info.ogImage) add("seo-og-image", "missing og:image", path);
  if (info.h1 === 0) add("seo-h1", "no <h1>", path);
  if (info.h1 > 1) add("seo-h1", `${info.h1} <h1> elements`, path);
  if (!sitemapPaths.has(path)) add("sitemap", `indexable page missing from sitemap: ${path}`);
}
for (const p of sitemapPaths) {
  const info = pages.get(p);
  if (!info || info.status !== 200) add("sitemap", `sitemap URL does not return 200: ${p} (${info?.status})`);
}
for (const field of ["title", "description"]) {
  const by = new Map();
  for (const p of indexable) {
    const v = pages.get(p)[field];
    if (v) (by.get(v) ?? by.set(v, []).get(v)).push(p);
  }
  for (const [v, ps] of by) if (ps.length > 1) add(`duplicate-${field}`, `"${v.slice(0, 80)}" on ${ps.length} pages`, ps.slice(0, 4).join(", "));
}

// ---- 4. Assets (images, files)
await pool([...assets.keys()], 12, async (path) => {
  const res = await get(BASE + path, { method: "HEAD" });
  const from = [...assets.get(path)].slice(0, 2).join(", ");
  if (res.status !== 200) return add("asset", `${path} -> ${res.status}`, from);
  const len = Number(res.headers.get("content-length") ?? 0);
  const isImage = /\.(png|jpe?g|webp|gif|avif|svg)$/i.test(path);
  if (isImage && len > MAX_IMAGE_BYTES) add("img-too-large", `${path} ${Math.round(len / 1024)} KB`, from);
});

// ---- 5. External links
const externalResults = [];
if (CHECK_EXTERNAL) {
  const failed = [];
  const check = async (url) => {
    for (let attempt = 0; attempt < 2; attempt++) {
      for (const method of ["HEAD", "GET"]) {
        try {
          const res = await fetch(url, { method, redirect: "follow", headers: { "User-Agent": UA, Accept: "text/html,*/*" }, signal: AbortSignal.timeout(20000) });
          if (res.status < 400) return { ok: true, status: res.status };
          if (method === "GET" && attempt === 1) return { ok: false, status: res.status };
        } catch (e) {
          if (method === "GET" && attempt === 1) return { ok: false, status: e.cause?.code ?? e.name };
        }
      }
    }
    return { ok: false, status: "unknown" };
  };
  await pool([...external.keys()], 10, async (url) => {
    const r = await check(url);
    if (!r.ok) failed.push({ url, ...r });
  });

  // Anything that still failed: open it in a real browser (some government sites block scripts).
  let browser;
  try {
    const { chromium } = await import("playwright");
    browser = await chromium.launch({ channel: "chrome", args: ["--disable-quic"] });
  } catch {
    browser = null;
  }
  for (const f of failed) {
    let browserStatus = "not tried";
    if (browser) {
      const page = await browser.newPage({ userAgent: UA });
      try {
        const resp = await page.goto(f.url, { timeout: 30000, waitUntil: "domcontentloaded" });
        browserStatus = resp ? resp.status() : "no response";
      } catch (e) {
        browserStatus = e.message.split("\n")[0].replace(/^page\.goto: /, "");
      }
      await page.close();
    }
    const ok = typeof browserStatus === "number" && browserStatus < 400;
    externalResults.push({ ...f, browserStatus, ok });
    if (!ok) {
      const unreachable = typeof f.status === "string" && (typeof browserStatus !== "number");
      add(unreachable ? "external-unreachable" : "external-broken", `${f.url} (script: ${f.status}; browser: ${browserStatus})`, [...external.get(f.url)].slice(0, 2).join(", "));
    }
  }
  await browser?.close();
}

// ---- Report
const byKind = new Map();
for (const p of problems) (byKind.get(p.kind) ?? byKind.set(p.kind, []).get(p.kind)).push(p);
const lines = [
  `# Site audit: ${BASE}`,
  "",
  `Run: ${new Date().toISOString()}`,
  "",
  `- Pages crawled: ${pages.size} (indexable: ${indexable.length}, sitemap URLs: ${sitemapPaths.size})`,
  `- Deliberately noindex compare pages (not in sitemap): ${noindexCompare}`,
  `- Files and images checked: ${assets.size}`,
  `- External links: ${CHECK_EXTERNAL ? `${external.size} checked, ${externalResults.filter((r) => r.ok).length} needed a real browser and passed` : "not checked (use --external)"}`,
  `- Problems: ${problems.length}`,
  ""
];
for (const [kind, list] of byKind) {
  lines.push(`## ${kind} (${list.length})`, "");
  for (const p of list) lines.push(`- ${p.detail}${p.where ? `  (on ${p.where})` : ""}`);
  lines.push("");
}
if (!problems.length) lines.push("No problems found.");
mkdirSync(dirname(REPORT), { recursive: true });
writeFileSync(REPORT, lines.join("\n"));
console.log(lines.slice(0, 9).join("\n"));
for (const [kind, list] of byKind) console.log(`  ${kind}: ${list.length}${list[0] ? `  e.g. ${list[0].detail}${list[0].where ? ` (on ${list[0].where})` : ""}` : ""}`);
console.log(`Report: ${REPORT}`);
process.exit(problems.length ? 1 : 0);
