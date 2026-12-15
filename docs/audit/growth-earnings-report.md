# Growth and earnings task: report (December 15, 2026)

Spec: `CLAUDE-CODE-GROWTH-EARNINGS.md`. Ad code, ad slot IDs, ad density and `ads.txt` were not changed.

## Data

- NAIC renters (HO-4) premiums: latest data year **2023** (report published July 2026). The live NAIC PDF was compared with the repo copy and is identical.
- Data file: `/data/naic-ho4.json` (also `data/naic-ho4.json`), 51 states plus countrywide, with source, year and rank.
- Census ACS 5-year 2020–2024 (B25064, B25071, B25070, B19013, B08303, B08013); BEA Regional Price Parities 2024; IRS standard mileage rates (IR-2026-29).

## Pages changed or added

| Area | Change |
|---|---|
| `/insights/renters-insurance-by-state/` | Rebuilt as the hub: short answer, disclaimer, sortable 51-state table, bar chart, coverage table, required/covered/not covered, how to lower the premium, 7 FAQs, FAQPage + Dataset + Article + BreadcrumbList JSON-LD |
| `/insights/cheapest-states-to-rent-in/` | New article (about 1,530 words) |
| `/insights/is-renters-insurance-worth-it/` | New article (about 1,590 words) |
| `/insights/hidden-costs-of-moving-to-another-state/` | Improved instead of a new "moving costs" article: driving cost at the IRS mileage rate, renters insurance line |
| `/insights/property-taxes-by-state/` | Full 50-state + DC sortable table |
| State pages (51) | New title template, "Typical rent" section, renters insurance line linking to the hub, 3–4 question FAQ (FAQPage) |
| City pages (102) | New title template, renters insurance (state average) row, commute-time section (ACS B08303/B08013), "Next, compare" block |
| Compare pages | New title template, "Moving from A to B: costs to consider" section and a data-only verdict |
| Articles and guides | "Next, compare" block at the end |
| Footer, homepage guides area, 3 articles | Links to the hub |

## Checks

- `npm run lint`: pass. `npm run build`: pass.
- Content audit: PASS (no duplicate paragraphs across pages after making the new sections place-specific).
- `check:duplicates`: every pair under 5% (worst: the hub and the new "worth it" article).
- JSON-LD: PASS. FAQPage 251, Article 25, BreadcrumbList 271, Dataset 1.
- Internal links (`check-site.mjs`): no problems. External 403s are government sites that block automated requests.
- Spelling (cspell): 0 issues.

## Lighthouse (mobile, local static build)

| Page | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| /insights/renters-insurance-by-state/ | 88 | 100 | 79 | 100 |
| /state/maryland/ | 88 | 100 | 79 | 100 |
| /city/rochester-ny/ | 89 | 100 | 79 | 100 |
| /compare/boston-ma-vs-raleigh-nc/ | 87 | 100 | 79 | 100 |
| /insights/cheapest-states-to-rent-in/ | 93 | 100 | 79 | 100 |

Best practices is 79 on every page because of AdSense third-party cookies (`third-party-cookies`, `inspector-issues`). Ad code is out of scope.

## Skipped, with reasons

- **Commute mode shares (drive, transit, work from home) and the county comparison for Rochester:** the Census API now requires a key and the downloaded tables have no county rows. The commute section uses travel-time bands and the mean (B08303, B08013) for the metro, state and US instead.
- **"Salary to live comfortably in the 25 largest cities":** no state and local tax data in the repo, and the topic overlaps two existing articles (`salary-needed-before-relocating`, `where-income-goes-furthest`).
- **"Most affordable cities for remote workers" (FCC broadband):** an existing article covers remote work and no FCC data was available; not duplicated.
- **Texas Department of Insurance:** unreachable from this machine; the "is it required" section cites NAIC and New York DFS only.
- **Compare pages for 52 cities with none built:** new compare pages would be thin. Their "Next, compare" links use the quick compare tool instead.
