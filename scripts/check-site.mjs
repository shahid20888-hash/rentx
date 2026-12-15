/**
 * Crawls a running build of the site and checks links and SEO tags.
 *
 *   npm run build                                   (static export into out/)
 *   python -m http.server 3123 --directory out     (or any static file server)
 *   node scripts/check-site.mjs http://localhost:3123
 *
 * Internal: every page reachable from / and sitemap.xml must return 200 (or a deliberate 404 for
 * the test URL), and indexable pages need a unique <title>, a unique meta description, a canonical
 * URL and an og:image. External: every outbound link is requested once; 404/410/5xx and DNS errors
 * are reported as broken, 401/403/405/429 as "blocks automated requests" (check by hand).
 */
const BASE = (process.argv[2] ?? "http://localhost:3123").replace(/\/$/, "");
const SITE = "https://rentx.us";
const CONCURRENCY = 8;

const pages = new Map(); // path -> info
const external = new Map(); // url -> Set(pages)
const queue = ["/"];

function attr(html, re) {
  const m = html.match(re);
  return m ? m[1].replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"') : null;
}

function norm(href, from) {
  if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:") || href.startsWith("javascript:")) return null;
  const u = new URL(href, BASE + from);
  if (u.origin === BASE || u.origin === SITE) {
    if (u.pathname.startsWith("/_next/")) return null; // framework assets and the image optimizer
    if (/\.(png|jpe?g|webp|svg|ico|txt|xml|json|pdf|webmanifest|css|js)$/.test(u.pathname)) return { asset: u.pathname };
    return { path: u.pathname.endsWith("/") ? u.pathname : `${u.pathname}/` };
  }
  return { external: u.href.split("#")[0] };
}

async function fetchPage(path) {
  const res = await fetch(BASE + path, { redirect: "manual" });
  const html = res.status === 200 ? await res.text() : "";
  const info = {
    status: res.status,
    title: attr(html, /<title>([^<]*)<\/title>/),
    description: attr(html, /<meta name="description" content="([^"]*)"/),
    canonical: attr(html, /<link rel="canonical" href="([^"]*)"/),
    ogImage: attr(html, /<meta property="og:image" content="([^"]*)"/),
    noindex: /<meta name="robots" content="[^"]*noindex/.test(html),
    links: []
  };
  for (const m of html.matchAll(/<a [^>]*href="([^"]+)"/g)) info.links.push(m[1].replace(/&amp;/g, "&"));
  for (const m of html.matchAll(/<(?:img|iframe)[^>]*src="([^"]+)"/g)) info.links.push(m[1].replace(/&amp;/g, "&"));
  return info;
}

async function pool(items, fn) {
  const results = [];
  let i = 0;
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      while (i < items.length) {
        const idx = i++;
        results[idx] = await fn(items[idx]);
      }
    })
  );
  return results;
}

// Seed from the sitemap too.
const sm = await (await fetch(`${BASE}/sitemap.xml`)).text();
for (const m of sm.matchAll(/<loc>([^<]+)<\/loc>/g)) queue.push(new URL(m[1]).pathname);
const sitemapPaths = new Set([...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname));

const assets = new Map();
while (queue.length) {
  const batch = [...new Set(queue.splice(0))].filter((p) => !pages.has(p));
  for (const p of batch) pages.set(p, null);
  const infos = await pool(batch, fetchPage);
  batch.forEach((p, k) => {
    const info = infos[k];
    pages.set(p, info);
    for (const href of info.links) {
      const n = norm(href, p);
      if (!n) continue;
      if (n.path && !pages.has(n.path)) queue.push(n.path);
      if (n.asset) assets.set(n.asset, p);
      if (n.external) {
        if (!external.has(n.external)) external.set(n.external, new Set());
        external.get(n.external).add(p);
      }
    }
  });
}

// ---- internal report ----
const problems = [];
for (const [p, i] of pages) if (i.status !== 200) problems.push(`HTTP ${i.status}  ${p}`);
const assetResults = await pool([...assets.keys()], async (a) => [a, (await fetch(BASE + a, { method: "HEAD" })).status]);
for (const [a, s] of assetResults) if (s !== 200) problems.push(`asset HTTP ${s}  ${a} (linked from ${assets.get(a)})`);

const indexable = [...pages].filter(([, i]) => i.status === 200 && !i.noindex);
const dup = (key) => {
  const seen = new Map();
  for (const [p, i] of indexable) {
    const v = i[key];
    if (!v) problems.push(`missing ${key}  ${p}`);
    else seen.set(v, [...(seen.get(v) ?? []), p]);
  }
  for (const [v, ps] of seen) if (ps.length > 1) problems.push(`duplicate ${key} on ${ps.length} pages: "${v.slice(0, 70)}" (${ps.slice(0, 3).join(", ")})`);
};
dup("title");
dup("description");
dup("canonical");
for (const [p, i] of indexable) if (!i.ogImage) problems.push(`missing og:image  ${p}`);
for (const [p, i] of indexable) if (i.canonical && new URL(i.canonical).pathname !== p) problems.push(`canonical mismatch  ${p} -> ${i.canonical}`);
for (const sp of sitemapPaths) {
  const i = pages.get(sp);
  if (!i || i.status !== 200 || i.noindex) problems.push(`sitemap lists non-indexable page  ${sp}`);
}

console.log(`Pages crawled: ${pages.size} (indexable ${indexable.length}, in sitemap ${sitemapPaths.size}), assets: ${assets.size}`);
console.log(problems.length ? `Internal problems (${problems.length}):\n  ${problems.join("\n  ")}` : "Internal: no problems found");

// ---- external report ----
const urls = [...external.keys()];
const results = await pool(urls, async (u) => {
  try {
    const ctl = AbortSignal.timeout(20000);
    let r = await fetch(u, { method: "GET", redirect: "follow", signal: ctl });
    return [u, r.status];
  } catch (e) {
    return [u, `error: ${e.cause?.code ?? e.name}`];
  }
});
const broken = [];
const blocked = [];
for (const [u, s] of results) {
  if (typeof s === "number" && s < 400) continue;
  if ([401, 403, 405, 429, 202].includes(s)) blocked.push(`${s}  ${u}`);
  else broken.push(`${s}  ${u}  (from ${[...external.get(u)].slice(0, 2).join(", ")})`);
}
console.log(`\nExternal links: ${urls.length} unique, ${urls.length - broken.length - blocked.length} OK`);
if (blocked.length) console.log(`Blocks automated requests, check by hand (${blocked.length}):\n  ${blocked.join("\n  ")}`);
if (broken.length) console.log(`Broken or unreachable (${broken.length}):\n  ${broken.join("\n  ")}`);
process.exit(problems.length || broken.length ? 1 : 0);
