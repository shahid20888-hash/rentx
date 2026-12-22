/**
 * Downloads, optimises and credits RentX photos. Re-runnable: existing photos are kept unless
 * --force is passed. Pinned choices in data/photo-overrides.json always win.
 *
 *   node scripts/fetch-photos.mjs                 # places (Wikimedia Commons) + lifestyle (Pexels, if key)
 *   node scripts/fetch-photos.mjs --only=places   # or --only=lifestyle
 *   node scripts/fetch-photos.mjs --force --only=places --slug=austin-tx
 *
 * Sources and licences
 *   Places:    Wikimedia Commons. Only Public domain, CC0, CC BY and CC BY-SA are accepted (read from
 *              extmetadata); NC, ND and unclear licences are rejected.
 *   Lifestyle: Pexels API (PEXELS_API_KEY in .env.local). Pexels licence allows download and self-hosting.
 *
 * Output
 *   public/images/photos/<id>-<width>.webp   (400/800/1200/1600, EXIF stripped)
 *   lib/generated/photos.json                (dimensions, blur placeholder, alt text, credit id)
 *   data/image-credits.json                  (author, licence, links, source, where used)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = path.join(ROOT, "public", "images", "photos");
const MANIFEST = path.join(ROOT, "lib", "generated", "photos.json");
const CREDITS = path.join(ROOT, "data", "image-credits.json");
const OVERRIDES = path.join(ROOT, "data", "photo-overrides.json");
const UA = "RentXPhotoFetcher/1.0 (https://rentx.us/image-credits/)";

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, "").split("=");
    return [k, v ?? true];
  })
);

function loadEnvLocal() {
  const f = path.join(ROOT, ".env.local");
  if (!fs.existsSync(f)) return;
  for (const line of fs.readFileSync(f, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
loadEnvLocal();

const readJson = (f, fallback) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : fallback);
const manifest = readJson(MANIFEST, {});
const credits = readJson(CREDITS, {});
const overrides = readJson(OVERRIDES, {});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- AdSense-safe filter ----------
const BAD = /\b(protest|riot|rally|march(?:ers)?|demonstrat|police|swat|crime|shooting|gun|rifle|weapon|military|army|soldier|war|tank|fire|wildfire|burn|smoke|flood|hurricane|tornado|storm damage|damage|destroy|ruin|collapse|crash|accident|wreck|disaster|explosion|funeral|cemetery|grave|memorial|tomb|prison|jail|homeless|nude|naked|topless|beach party|bikini|logo|brand|advert|billboard|sign\b|map\b|diagram|chart|graph|flag|seal of|coat of arms|stamp|poster|screenshot|meme|text|banner|kid|child|children|baby|school bus|election|campaign|trump|biden|obama|church service|mosque|synagogue|temple|night club|bar\b|casino|strip club|drunk|tattoo|blood|dead|death|cows? slaughter|zoo animal|highway system|postcard|post card|illustration|drawing|painting|mural|u-haul|uhaul|ryder|penske|pub|tavern|brewery|liquor|lava|eruption|volcan|habs|haer|18\d\d|19[0-5]\d|oil on canvas|watercolor|lithograph|engraving|relief map|topographic|spider|fish|insect|bird|snake|frog|toad|lizard|butterfly|moth|beetle|bee|post office|antenna|radio tower|interior|office|lobby|room\b|bird's-eye|birds-eye|birdseye|traffic|parking|fitness|gym|bank of america|chase bank|walmart|target store|mcdonald|starbucks|ambulance|fire truck|fighter|jet\b|aircraft|airplane|f-\d\d|thunderbirds|blue angels|santa|speedo|marathon|parade|festival|crowd|people|portrait|woman|women|\bman\b|\bmen\b|girl|boy|student|wedding|concert|hallway|corridor|tunnel|cave|store front|storefront|shop\b|restaurant|hotel room|selfie|team|paddl|kayak|canoe|swimmer|sunbath|dpla|scenically yours)/i;

// ---------- Wikimedia Commons ----------
// commons.wikimedia.org/w/api.php is unreachable from some networks, so search goes through the
// Wikimedia REST API (api.wikimedia.org) and file details through en.wikipedia.org, which serves
// Commons files' imageinfo and extmetadata (licence, author, categories) as a shared repository.
async function getJson(url) {
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": UA } });
      if (res.status === 429 || res.status >= 500) throw new Error(String(res.status));
      return await res.json();
    } catch {
      await sleep(2000 * (attempt + 1));
    }
  }
  throw new Error(`API failed: ${url}`);
}

async function imageInfo(titles) {
  const data = await getJson(
    "https://en.wikipedia.org/w/api.php?" +
      new URLSearchParams({ action: "query", format: "json", formatversion: "2", titles: titles.join("|"), prop: "imageinfo", iiprop: "url|size|extmetadata|mime", iiurlwidth: "1600" })
  );
  return data?.query?.pages ?? [];
}

const stripHtml = (s = "") => s.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();

function licenceOk(meta) {
  const short = (meta.LicenseShortName?.value ?? "").toLowerCase();
  const lic = (meta.License?.value ?? "").toLowerCase();
  const all = `${short} ${lic}`;
  if (/\bnc\b|non-?commercial|\bnd\b|no-?deriv|fair use|copyrighted|all rights reserved/.test(all)) return null;
  if (/public domain|\bpd\b|^pd-|cc0|cc-zero/.test(all)) return { name: short.includes("cc0") ? "CC0" : "Public domain", url: meta.LicenseUrl?.value ?? "https://creativecommons.org/publicdomain/mark/1.0/" };
  const m = all.match(/cc[- ]by(?:[- ]sa)?[- ]?([0-9.]+)?/);
  if (m) {
    const sa = /by[- ]sa/.test(m[0]);
    const v = m[1] ?? "4.0";
    return { name: `CC BY${sa ? "-SA" : ""} ${v}`, url: meta.LicenseUrl?.value ?? `https://creativecommons.org/licenses/${sa ? "by-sa" : "by"}/${v}/` };
  }
  return null;
}

/** Gallery photos must name a scenic subject in the file title. */
const SCENIC = /skyline|downtown|panorama|aerial|cityscape|view|river|riverfront|lake|park|bridge|bay|harbor|harbour|waterfront|capitol|mountain|sunset|sunrise|beach|plaza|square|garden/i;

const norm = (s) => s.toLowerCase().replace(/[_\-–.,()]/g, " ").replace(/\s+/g, " ");
const ALL_CITY_NAMES = () => places.cities.map((c) => norm(c.cityName));

/** The file title must name the place, and must not name a different RentX city. */
function relevant(title, must, otherNames) {
  const t = ` ${norm(title.replace(/^File:/, "").replace(/\.[a-z]+$/i, ""))} `;
  if (!t.includes(` ${norm(must)} `)) return false;
  return !otherNames.some((n) => n !== norm(must) && t.includes(` ${n} `) && !norm(must).includes(n));
}

async function searchCommons(query, { minWidth = 1600, must, others = [] } = {}) {
  const res = await getJson(`https://api.wikimedia.org/core/v1/commons/search/page?${new URLSearchParams({ q: `${query} filetype:bitmap`, limit: "30" })}`);
  const titles = (res.pages ?? []).map((p) => p.title).filter((t) => t.startsWith("File:"));
  if (!titles.length) return [];
  const pages = await imageInfo(titles);
  const out = [];
  for (const p of pages) {
    const ii = p.imageinfo?.[0];
    if (!ii || !/jpe?g|png|webp/.test(ii.mime)) continue;
    if (ii.width < minWidth || ii.width / ii.height < 1.25) continue;
    const meta = ii.extmetadata ?? {};
    const licence = licenceOk(meta);
    if (!licence) continue;
    const desc = stripHtml(meta.ImageDescription?.value ?? "");
    const cats = stripHtml(meta.Categories?.value ?? "");
    if (BAD.test(`${p.title} ${desc} ${cats}`)) continue;
    if (must && !relevant(p.title, must, others)) continue;
    let score = 0;
    if (/Featured pictures/i.test(cats)) score += 6;
    if (/Quality images/i.test(cats)) score += 4;
    if (/Valued images/i.test(cats)) score += 2;
    if (/skyline|downtown|panorama|aerial|cityscape/i.test(p.title)) score += 2;
    if (/night/i.test(p.title)) score -= 1;
    score += Math.min(ii.width, 4000) / 4000;
    out.push({ title: p.title, ii, meta, licence, desc, score });
  }
  return out.sort((a, b) => b.score - a.score);
}

async function commonsByTitle(title) {
  const p = (await imageInfo([title.startsWith("File:") ? title : `File:${title}`]))[0];
  const ii = p?.imageinfo?.[0];
  if (!ii) throw new Error(`Override not found on Commons: ${title}`);
  const licence = licenceOk(ii.extmetadata ?? {});
  if (!licence) throw new Error(`Override has an unaccepted licence: ${title}`);
  return { title: p.title, ii, meta: ii.extmetadata ?? {}, licence, desc: stripHtml(ii.extmetadata?.ImageDescription?.value ?? "") };
}

// ---------- image processing ----------
const WIDTHS = [400, 800, 1200, 1600];
const LIMITS = { 1600: 180_000, 1200: 120_000, 800: 60_000, 400: 25_000 };

async function processImage(buffer, id, maxWidth = 1600) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const base = sharp(buffer, { failOn: "none" }).rotate(); // apply EXIF orientation, metadata dropped on output
  const meta = await base.metadata();
  const ratio = meta.height / meta.width;
  const widths = WIDTHS.filter((w) => w <= meta.width && w <= maxWidth);
  for (const w of widths) {
    let q = 72;
    let out;
    do {
      out = await base.clone().resize({ width: w }).webp({ quality: q, effort: 4 }).toBuffer();
      q -= 6;
    } while (out.length > LIMITS[w] && q > 24);
    fs.writeFileSync(path.join(OUT_DIR, `${id}-${w}.webp`), out);
  }
  const blur = await base.clone().resize({ width: 16 }).webp({ quality: 40 }).toBuffer();
  return { widths, width: widths[widths.length - 1], height: Math.round(widths[widths.length - 1] * ratio), blur: `data:image/webp;base64,${blur.toString("base64")}` };
}

async function download(url) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (res.ok) return Buffer.from(await res.arrayBuffer());
    await sleep(2000 * (attempt + 1));
  }
  throw new Error(`Download failed: ${url}`);
}

function save() {
  fs.mkdirSync(path.dirname(MANIFEST), { recursive: true });
  fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 1) + "\n");
  fs.writeFileSync(CREDITS, JSON.stringify(credits, null, 1) + "\n");
}

async function addCommonsPhoto(id, cand, alt, usedOn, maxWidth = 1600) {
  const buf = await download(cand.ii.thumburl ?? cand.ii.url);
  const img = await processImage(buf, id, maxWidth);
  const author = stripHtml(cand.meta.Artist?.value ?? "") || "Unknown author";
  manifest[id] = { ...img, alt, credit: id };
  credits[id] = {
    source: "Wikimedia Commons",
    title: cand.title.replace(/^File:/, ""),
    author,
    license: cand.licence.name,
    licenseUrl: cand.licence.url,
    sourceUrl: cand.ii.descriptionurl,
    changes: "Resized and converted to WebP",
    usedOn
  };
}

// ---------- places ----------
const places = JSON.parse(fs.readFileSync(path.join(ROOT, "lib", "generated", "places.json"), "utf8"));
const stateName = Object.fromEntries(places.states.map((s) => [s.code, s.name]));

function placeJobs() {
  const jobs = [];
  for (const c of places.cities) {
    const st = stateName[c.stateCode];
    const where = `${c.cityName} ${st}`;
    const base = { must: c.cityName, usedOn: [`/city/${c.slug}/`], kind: "city" };
    const pin = CITY_HERO_LANDMARKS[c.slug];
    jobs.push(
      pin
        ? { ...base, id: `city-${c.slug}-hero`, kind: "cover", must: pin[1], queries: [pin[0], pin[1]], alt: `${pin[2]}, ${c.cityName}, ${st}` }
        : { ...base, id: `city-${c.slug}-hero`, queries: [`${where} skyline`, `${where} downtown`, `${where} aerial`, `${where}`], alt: `Skyline of ${c.cityName}, ${st}` }
    );
    jobs.push({ ...base, id: `city-${c.slug}-g1`, gallery: true, subject: true, queries: [`${where} skyline`, `${where} downtown view`, `${where} panorama`], alt: `Downtown ${c.cityName}, ${st}` });
    jobs.push({ ...base, id: `city-${c.slug}-g2`, gallery: true, subject: true, queries: [`${where} river`, `${where} park`, `${where} lake`, `${where} bridge`, `${where} aerial`], alt: `${c.cityName}, ${st}` });
  }
  for (const s of places.states) {
    const pinned = STATE_LANDMARKS[s.code];
    jobs.push(
      pinned
        ? { id: `state-${s.slug}-hero`, must: pinned[1], kind: "cover", queries: [pinned[0], pinned[1]], alt: `${pinned[2]}, ${s.name}`, usedOn: [`/state/${s.slug}/`] }
        : { id: `state-${s.slug}-hero`, must: s.name, kind: "state", queries: [`${s.name} landscape`, `${s.name} scenery`, `${s.name} state park`, `${s.name}`], alt: `Landscape in ${s.name}`, usedOn: [`/state/${s.slug}/`] }
    );
  }
  // Article and guide covers: a real place or object tied to each topic (no people as the subject).
  for (const [slug, q, must, alt] of ARTICLE_COVERS) {
    jobs.push({ id: `cover-${slug}`, kind: "cover", must, queries: [q, must], alt, usedOn: [slug.startsWith("guide-") ? `/guides/${slug.slice(6)}/` : `/insights/${slug}/`] });
  }
  for (const [key, q, must, alt] of PAGE_HEROES) {
    jobs.push({ id: `page-${key}`, kind: "cover", must, queries: [q, must], alt, usedOn: [key === "home" ? "/" : `/${key}/`] });
  }
  return jobs;
}

/** Landmarks for cities whose generic skyline search returned a weak photo: [search, word the title must contain, caption]. */
const CITY_HERO_LANDMARKS = {
  "palm-bay-fl": ["Palm Bay Florida Turkey Creek", "Palm Bay", "Palm Bay"],
  "ogden-ut": ["Ogden Utah Wasatch mountains city", "Ogden", "Ogden below the Wasatch Range"],
  "orlando-fl": ["Lake Eola Orlando skyline", "Lake Eola", "Lake Eola and downtown"],
  "raleigh-nc": ["Raleigh North Carolina downtown skyline", "Raleigh", "Downtown"],
  "jackson-ms": ["Mississippi State Capitol Jackson", "Mississippi State Capitol", "The Mississippi State Capitol"],
  "syracuse-ny": ["Clinton Square Syracuse", "Clinton Square", "Clinton Square"],
  "virginia-beach-va": ["Virginia Beach oceanfront skyline", "Virginia Beach", "The oceanfront skyline"],
  "charleston-sc": ["Ravenel Bridge Charleston", "Ravenel", "The Ravenel Bridge"],
  "durham-nc": ["American Tobacco Campus Durham", "American Tobacco", "The American Tobacco Campus"],
  "oxnard-ca": ["Channel Islands Harbor Oxnard", "Channel Islands Harbor", "Channel Islands Harbor"],
  "new-haven-ct": ["New Haven Green", "New Haven Green", "The New Haven Green"],
  "new-orleans-la": ["French Quarter New Orleans", "French Quarter", "The French Quarter"],
  "fresno-ca": ["Fresno California downtown", "Fresno", "Downtown"],
  "harrisburg-pa": ["Pennsylvania State Capitol Harrisburg", "Pennsylvania State Capitol", "The Pennsylvania State Capitol"],
  "deltona-fl": ["Deltona Florida lake", "Deltona", "Deltona"],
  "cape-coral-fl": ["Cape Coral Florida canal", "Cape Coral", "Cape Coral"],
  "greensboro-nc": ["Greensboro North Carolina downtown", "Greensboro", "Downtown"]
};

/** A well-known natural or civic landmark per state: [search, word the file title must contain, caption]. */
const STATE_LANDMARKS = {
  AL: ["Gulf Shores Alabama beach", "Gulf Shores", "The beach at Gulf Shores"],
  AR: ["Hawksbill Crag Arkansas", "Hawksbill Crag", "Hawksbill Crag in the Ozarks"],
  DC: ["Washington Monument National Mall", "Washington Monument", "The Washington Monument"],
  FL: ["Everglades National Park", "Everglades", "The Everglades"],
  HI: ["Waimea Canyon Kauai", "Waimea Canyon", "Waimea Canyon on Kauai"],
  MD: ["Maryland State House Annapolis", "State House", "The Maryland State House in Annapolis"],
  MA: ["Cape Cod beach", "Cape Cod", "Cape Cod"],
  ME: ["Acadia National Park", "Acadia", "Acadia National Park"],
  MN: ["Split Rock Lighthouse Lake Superior", "Split Rock", "Split Rock Lighthouse on Lake Superior"],
  NE: ["Chimney Rock Nebraska", "Chimney Rock", "Chimney Rock"],
  NV: ["Red Rock Canyon Nevada", "Red Rock Canyon", "Red Rock Canyon"],
  NH: ["White Mountains New Hampshire", "White Mountains", "The White Mountains"],
  NM: ["White Sands National Park", "White Sands", "White Sands"],
  NC: ["Outer Banks North Carolina", "Outer Banks", "The Outer Banks"],
  ND: ["Theodore Roosevelt National Park", "Theodore Roosevelt National Park", "Theodore Roosevelt National Park"],
  PA: ["Ohiopyle State Park", "Ohiopyle", "Ohiopyle State Park"],
  DE: ["Cape Henlopen State Park", "Cape Henlopen", "Cape Henlopen State Park"],
  IL: ["Starved Rock State Park", "Starved Rock", "Starved Rock State Park"],
  MO: ["Ha Ha Tonka State Park", "Ha Ha Tonka", "Ha Ha Tonka State Park"]
};

const PAGE_HEROES = [
  ["home", "Chicago skyline dusk", "Chicago", "The Chicago skyline at dusk"],
  ["cities", "Seattle skyline Mount Rainier", "Seattle", "Seattle with Mount Rainier"],
  ["states", "Monument Valley", "Monument Valley", "Monument Valley on the Arizona–Utah border"],
  ["compare", "Brooklyn Bridge Manhattan", "Brooklyn Bridge", "The Brooklyn Bridge and Manhattan"],
  ["insights", "Denver Union Station", "Union Station", "Denver Union Station"],
  ["guides", "Blue Ridge Mountains overlook", "Blue Ridge", "The Blue Ridge Mountains"],
  ["about", "Grand Canyon", "Grand Canyon", "The Grand Canyon"],
  ["contact", "Savannah Georgia historic district", "Savannah", "Savannah's historic district"],
  ["find-a-pro", "Rainbow Row Charleston", "Rainbow Row", "Rainbow Row in Charleston"],
  ["methodology", "Library of Congress reading room", "Library of Congress", "The Library of Congress reading room"]
];

const ARTICLE_COVERS = [
  ["property-taxes-by-state", "suburban houses residential street New Jersey", "houses", "Houses on a residential street"],
  ["commute-times-by-metro", "Metro-North Railroad train station", "Metro-North", "A Metro-North commuter train"],
  ["rent-burden-by-state-and-metro", "apartment buildings exterior", "apartment", "Apartment buildings"],
  ["childcare-costs-by-state", "wooden toy blocks", "blocks", "Wooden toy blocks"],
  ["renters-insurance-by-state", "apartment building entrance door", "door", "The entrance of an apartment building"],
  ["cheapest-states-to-rent-in", "Baltimore rowhouses", "rowhouses", "Rowhouses in Locust Point, Baltimore"],
  ["salary-comparison-by-city", "Chicago skyline", "Chicago", "The downtown Chicago skyline"],
  ["is-renters-insurance-worth-it", "empty apartment living room", "apartment", "An empty apartment living room"],
  ["most-and-least-expensive-states-2024", "Golden Gate Bridge San Francisco", "Golden Gate", "The Golden Gate Bridge in San Francisco"],
  ["where-income-goes-furthest", "Utah State Capitol Salt Lake City", "Utah State Capitol", "The Utah State Capitol in Salt Lake City"],
  ["price-to-rent-ratios-by-metro", "Painted Ladies San Francisco houses", "Painted Ladies", "Victorian houses known as the Painted Ladies in San Francisco"],
  ["hud-fair-market-rents-explained", "apartment buildings Chicago", "apartment", "Apartment buildings"],
  ["moving-from-california-to-texas", "Texas State Capitol Austin", "Texas State Capitol", "The Texas State Capitol in Austin"],
  ["new-york-vs-florida-cost-of-living", "Miami Beach skyline", "Miami Beach", "Miami Beach"],
  ["cheapest-large-metros-for-renters", "Pittsburgh skyline Point State Park", "Pittsburgh", "Pittsburgh from Point State Park"],
  ["salary-needed-before-relocating", "Denver skyline Rocky Mountains", "Denver skyline", "Denver skyline with the Rocky Mountains"],
  ["utility-prices-by-state", "Hoover Dam", "Hoover Dam", "Hoover Dam on the Colorado River"],
  ["how-to-verify-a-real-estate-agent-license", "craftsman house porch", "house", "A house with a front porch"],
  ["hud-approved-housing-counseling", "public library reading room", "library", "A public library reading room"],
  ["hidden-costs-of-moving-to-another-state", "Interstate highway interchange", "interchange", "An interstate highway interchange"],
  ["what-a-cost-of-living-index-can-tell-you", "farmers market vegetables", "farmers market", "Produce at a farmers market"],
  ["remote-work-lower-cost-metro-near-a-hub", "30th Street Station Philadelphia", "30th Street Station", "30th Street Station in Philadelphia"],
  ["first-time-buyer-programs-state-housing-finance-agencies", "Baltimore row houses", "Baltimore", "Row houses in Baltimore"],
  ["guide-cost-of-living-basics", "Denver Union Station", "Union Station", "Union Station in Denver"],
  ["guide-moving-checklist", "Glenwood Canyon Interstate 70", "Glenwood Canyon", "Interstate 70 through Glenwood Canyon"],
  ["guide-rent-vs-buy", "Brooklyn brownstones street", "brownstone", "A street of brownstone row houses"]
];

async function runPlaces() {
  // Titles already used, plus ones rejected after review (data/photo-rejected.json), are never picked again.
  const rejected = readJson(path.join(ROOT, "data", "photo-rejected.json"), []);
  const usedTitles = new Set([...Object.values(credits).map((c) => c.title), ...rejected]);
  let jobs = placeJobs();
  if (args.slug) jobs = jobs.filter((j) => j.id.includes(args.slug));
  let done = 0;
  let skipped = 0;
  const failed = [];

  async function runJob(job) {
    if (manifest[job.id] && !args.force && !overrides[job.id]) {
      skipped++;
      return;
    }
    try {
      let cand;
      if (overrides[job.id]) cand = await commonsByTitle(overrides[job.id]);
      else {
        const others = job.kind === "city" ? ALL_CITY_NAMES() : job.kind === "state" ? places.states.map((x) => norm(x.name)) : [];
        for (const q of job.queries) {
          const found = (await searchCommons(q, { must: job.must, others, minWidth: job.gallery ? 1200 : 1600 })).filter(
            (c) => !usedTitles.has(c.title.replace(/^File:/, "")) && (!job.subject || SCENIC.test(c.title))
          );
          if (found.length) {
            cand = found[0];
            break;
          }
        }
      }
      if (!cand) {
        failed.push(job.id);
        return;
      }
      usedTitles.add(cand.title.replace(/^File:/, ""));
      fs.mkdirSync(OUT_DIR, { recursive: true });
      for (const f of fs.readdirSync(OUT_DIR).filter((f) => f.startsWith(`${job.id}-`))) fs.rmSync(path.join(OUT_DIR, f));
      await addCommonsPhoto(job.id, cand, job.alt, job.usedOn, job.gallery ? 1200 : 1600);
      done++;
      if (done % 10 === 0) {
        save();
        console.log(`  ${done} downloaded...`);
      }
    } catch (e) {
      failed.push(`${job.id} (${e.message})`);
    }
  }

  // Photos of one place run in order (so they never pick the same file); places run 5 at a time.
  const groups = new Map();
  for (const j of jobs) {
    const key = j.kind === "cover" ? j.id : j.id.replace(/-(hero|g1|g2)$/, "");
    groups.set(key, [...(groups.get(key) ?? []), j]);
  }
  const queue = [...groups.values()];
  const CONCURRENCY = Number(args.concurrency ?? 5);
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      while (queue.length) {
        const group = queue.shift();
        for (const job of group) await runJob(job);
      }
    })
  );
  save();
  console.log(`Places: ${done} new, ${skipped} kept, ${failed.length} without a suitable photo`);
  if (failed.length) console.log("  " + failed.join("\n  "));
}

// ---------- lifestyle (Pexels) ----------
const LIFESTYLE = [
  { id: "life-moving-family", query: "family moving boxes new home", alt: "A couple carrying moving boxes into a new home" },
  { id: "life-unpacking", query: "couple unpacking boxes apartment", alt: "Unpacking boxes in a bright apartment" },
  { id: "life-budgeting", query: "person budgeting laptop calculator", alt: "Working through a household budget at a laptop" },
  { id: "life-remote-work", query: "remote work laptop cafe", alt: "Working remotely on a laptop in a café" },
  { id: "life-balcony", query: "friends apartment balcony city", alt: "Friends on an apartment balcony overlooking a city" },
  { id: "life-house-keys", query: "new house keys hand", alt: "Holding the keys to a new home" },
  { id: "life-apartment-tour", query: "empty apartment living room bright", alt: "An empty, bright apartment living room" },
  { id: "life-paperwork", query: "signing lease documents desk", alt: "Reading and signing documents at a desk" },
  { id: "life-road-trip", query: "moving truck highway", alt: "A moving truck on a highway" },
  { id: "life-suburb-homes", query: "suburban houses street", alt: "A street of suburban houses" }
];

async function runLifestyle() {
  const key = process.env.PEXELS_API_KEY;
  if (!key) {
    console.log("Lifestyle: PEXELS_API_KEY not set in .env.local, skipped.");
    return;
  }
  let done = 0;
  for (const item of LIFESTYLE) {
    if (manifest[item.id] && !args.force) continue;
    const res = await fetch(`https://api.pexels.com/v1/search?${new URLSearchParams({ query: item.query, orientation: "landscape", per_page: "15" })}`, {
      headers: { Authorization: key }
    });
    if (!res.ok) {
      console.log(`  Pexels ${res.status} for ${item.query}`);
      continue;
    }
    const data = await res.json();
    const pick = (data.photos ?? []).find((p) => p.width >= 1600 && !BAD.test(`${p.alt ?? ""} ${p.url}`));
    if (!pick) continue;
    const buf = await download(pick.src.original + "?auto=compress&w=2000");
    const img = await processImage(buf, item.id);
    manifest[item.id] = { ...img, alt: item.alt, credit: item.id };
    credits[item.id] = {
      source: "Pexels",
      title: pick.alt || item.alt,
      author: pick.photographer,
      authorUrl: pick.photographer_url,
      license: "Pexels License",
      licenseUrl: "https://www.pexels.com/license/",
      sourceUrl: pick.url,
      changes: "Resized and converted to WebP",
      usedOn: []
    };
    done++;
    await sleep(300);
  }
  save();
  console.log(`Lifestyle: ${done} new`);
}

if (args.only !== "lifestyle") await runPlaces();
if (args.only !== "places") await runLifestyle();
