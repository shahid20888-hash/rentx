# Images report

Run: 2 December 2026, against https://rentx.us (live) and the ./out build of the same commit.

## Summary

| Check | Result |
|---|---|
| Every `<img>` on every page returns 200 (live crawl, 1,230 files and images) | Pass |
| Every `<img>` has `alt` text (or `alt=""` when decorative) | Pass |
| Every `<img>` has explicit `width` and `height` | Pass |
| Every image file is under 250 KB (hero and cover images included) | Pass |
| `og:image` present on every indexable page and returns 200 | Pass |
| One photo per subject: perceptual hash (dHash) across 341 photos and 186 subjects | Pass |
| Same source file never used twice (two subjects, or a hero and a gallery photo of one place) | Fixed, now Pass |
| Every article and guide has its own cover | Pass (23 covers, all different) |
| Every photo credited in `data/image-credits.json` and on `/image-credits/` | Pass (341 of 341) |
| Licenses: Public domain, CC0, CC BY, CC BY-SA, Pexels only | Pass |
| Credit links open | Pass, except 3 Wikimedia file pages that rate-limited this network (HTTP 429); see external-links-report.md |
| Visual review of every photo (contact sheets of all 341) | Pass |

## Fixed

- **Virginia Beach**: the gallery photo `city-virginia-beach-va-g1` was a second crop of the same Commons file as
  the page hero ("Virginia Beach from Back Bay National Wildlife Refuge 2019.jpg"), so the same picture appeared
  twice on `/city/virginia-beach-va/`. Replaced with "Virginia Beach City Hall (243493177).jpeg" (CC BY-SA 3.0),
  credited in `data/image-credits.json`.
- `scripts/audit-images.mjs` now also flags a source file used twice for the same subject.

## Visual review

All 341 photos were reviewed on contact sheets (city heroes and galleries, state heroes, article and guide covers,
page heroes). None show violence, nudity, weapons, disasters, protests, children as the main subject, a logo as the
subject, or a watermark. People appear only incidentally (for example distant hikers on the Illinois state hero).

## How to re-run

```
node scripts/audit-images.mjs
npm run check:credits
node scripts/audit-live.mjs https://rentx.us
```
