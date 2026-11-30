# RentX

RentX is a `Next.js 15` site comparing U.S. cost-of-living data for states and the 100 largest metros, built from BEA Regional Price Parities and Census ACS data (see `data/README.md` and `/methodology`).

## Stack

- Framework: `Next.js`
- Language: `TypeScript`
- Styling: `Tailwind CSS`
- Package manager: `npm`

## Scripts

- Install: `npm install`
- Dev: `npm run dev`
- Build: `npm run build` (static export to `out/`)
- Rebuild data from `data/raw/`: `npm run data`
- Article covers and OG image: `npm run covers`
- Duplicate-content check: `npm run check:duplicates`
- Link and SEO crawl: `npm run check:site -- https://rentx.us` (or a local static server serving `out/`)

## Environment variables

Create a local env file from `.env.example` when you want to override the production site URL used for SEO metadata.

```bash
cp .env.example .env.local
```

Available variables:

- `NEXT_PUBLIC_SITE_URL` - public site URL such as `https://your-domain.com`
- `NEXT_PUBLIC_ADSENSE_CLIENT` - AdSense publisher ID (default: `ca-pub-3635656048122177`)
- `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` - Google Search Console site verification token (optional)

## AdSense & ads.txt
The root of the domain serves the required AdSense publisher authorization file at `public/ads.txt`. The publisher ID defined in `public/ads.txt` must match the `NEXT_PUBLIC_ADSENSE_CLIENT` environment variable and the active AdSense account to ensure correct ad delivery.

## Google Search Console Verification
To verify ownership in Google Search Console via HTML meta tag, add your verification token to the `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` environment variable. The layout metadata system will dynamically render `<meta name="google-site-verification" content="TOKEN" />` in the HTML output.

## Local development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Production build

```bash
npm run build          # writes the static site to out/
```

## Hosting: Cloudflare Worker (rentx.us)

The `rentx` project in Cloudflare is a **Worker with static assets**, connected to GitHub through Workers Builds. It is not a Pages project.

- `wrangler.toml` serves `./out` through `[assets]`; only `/api/*` runs Worker code (`run_worker_first`).
- `worker/index.ts` is the entry point; `POST /api/contact` is handled in `worker/contact.ts` and sends email through Resend.
- Cloudflare build settings (Workers & Pages > rentx > Settings > Build): build command `npm run build`, deploy command `npx wrangler deploy`, root directory `/`.
- Build variables (baked in at build time): `NEXT_PUBLIC_ADSENSE_SLOT_HOME`, `NEXT_PUBLIC_ADSENSE_SLOT_ARTICLE`, optional `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`.
- Runtime secrets (never in git): `npx wrangler secret put RESEND_API_KEY` and `npx wrangler secret put CONTACT_TO_EMAIL`.
- Manual deploy from a local machine: `npm run build && npx wrangler deploy`.

## Pre-Launch SEO Audit

RentX includes an automated pre-launch SEO audit script to validate sitemaps, titles, meta descriptions, canonical URLs, headers, robots directives, internal links, structured data (JSON-LD schemas), ads.txt, and AdSense script tags.

The script runs locally against the production build output.

### How to Run the Audit

1. **Compile the production build:**
   ```bash
   npm run build
   ```

2. **Execute the SEO audit script:**
   ```bash
   npm run seo:audit
   ```

### Output Format

- If all validations pass, the script outputs:
  ```
  ✅ STATUS: PASSED! All SEO validations completed successfully.
  ```
  And exits with code `0`.

- If issues are detected, the script lists each issue with its type, affected route, and a suggested fix, for example:
  ```
  ❌ STATUS: FAILED with 1 audit issues.

  [1] Issue: MISSING ADS.TXT
      Route: /ads.txt
      Fix:   Create a public ads.txt file under the public directory.
  --------------------------------------------------
  ```
  And exits with code `1`, allowing it to block failing builds or deployments in CI/CD environments.