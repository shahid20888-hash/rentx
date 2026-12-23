# RentX source data

Everything under `raw/` is an unedited copy (or a row filter) of a public file from a US federal agency.
`scripts/build-data.mjs` turns these into `lib/generated/places.json` and `lib/generated/search-index.json`.
Do not edit the generated files by hand. Rebuild with:

```
node scripts/build-data.mjs
```

| File | Source | Downloaded from |
| --- | --- | --- |
| `raw/bea/SARPP_STATE_2008_2025.csv` | BEA Regional Price Parities by state, 2008–2025 (released December 10, 2026; revises 2021–2024) | https://apps.bea.gov/regional/zip/SARPP.zip |
| `raw/bea/MARPP_MSA_2008_2025.csv` | BEA Regional Price Parities by metro area, 2008–2025 (released December 10, 2026; revises 2021–2024) | https://apps.bea.gov/regional/zip/MARPP.zip |
| `raw/bea/*_2008_2024.csv` | Previous BEA release (updated Feb 19, 2026), kept for reference; no longer read by any script | same |
| `raw/bea/*__definition.xml`, `*__Footnotes.html` | BEA line definitions and footnotes from the same zips | same |
| `raw/acs/acsdt5y2024-b25064.psv` | ACS 5-year 2020–2024, B25064 median gross rent | https://www2.census.gov/programs-surveys/acs/summary_file/2024/table-based-SF/data/5YRData/acsdt5y2024-b25064.dat |
| `raw/acs/acsdt5y2024-b25077.psv` | ACS 5-year 2020–2024, B25077 median home value | …/acsdt5y2024-b25077.dat |
| `raw/acs/acsdt5y2024-b19013.psv` | ACS 5-year 2020–2024, B19013 median household income | …/acsdt5y2024-b19013.dat |
| `raw/acs/acsdt5y2024-b25103.psv` | ACS 5-year 2020–2024, B25103 median real estate taxes paid | …/acsdt5y2024-b25103.dat |
| `raw/acs/acsdt5y2024-b08013.psv` | ACS 5-year 2020–2024, B08013 aggregate travel time to work (minutes) | …/acsdt5y2024-b08013.dat |
| `raw/acs/acsdt5y2024-b08303.psv` | ACS 5-year 2020–2024, B08303 travel time to work (total = workers who did not work from home) | …/acsdt5y2024-b08303.dat |
| `raw/acs/acsdt5y2024-b25070.psv` | ACS 5-year 2020–2024, B25070 gross rent as a percentage of household income | …/acsdt5y2024-b25070.dat |
| `raw/acs/acsdt5y2024-b25071.psv` | ACS 5-year 2020–2024, B25071 median gross rent as a percentage of household income | …/acsdt5y2024-b25071.dat |
| `raw/acs/acsdt5y2024-b25010.psv` | ACS 5-year 2020–2024, B25010 average household size | …/acsdt5y2024-b25010.dat |
| `raw/acs/acsdt5y2024-b19113.psv` | ACS 5-year 2020–2024, B19113 median family income | …/acsdt5y2024-b19113.dat |
| `raw/census/cbsa-est2024-metros.csv` | Census Vintage 2024 population estimates, metro areas only (columns CBSA, NAME, POPESTIMATE2024) | https://www2.census.gov/programs-surveys/popest/datasets/2020-2024/metro/totals/cbsa-est2024-alldata.csv |
| `raw/census/gaz2024-places.tsv` | Census 2024 Gazetteer, places (USPS, GEOID, NAME, INTPTLAT, INTPTLONG) | https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2024_Gazetteer/2024_Gaz_place_national.zip |

The ACS `.psv` files keep only the national (`0100000US`), state (`0400000US…`), metro (`310M700US…`)
and place (`1600000US…`) rows of the original pipe-separated files.

HUD Fair Market Rents: `raw/hud/FY27_FMRs.xlsx` (fiscal year 2027, in effect from October 1, 2026) and
`raw/hud/FY26_FMRs_revised.xlsx`, both from https://www.huduser.gov/portal/datasets/fmr.html.
`scripts/extract-fmr.py` (Python, needs `openpyxl`) picks the HUD area of each city and writes
`raw/hud/fmr-cities.csv`, which `build-data.mjs` reads. Madison, Milwaukee, Oxnard and San Jose use the
revised 2026 rents, which HUD kept in effect there while it reevaluates the 2027 ones
(Reevaluation-Requests-FY27-FMRs.pdf on the same page; decisions follow after January 8, 2027).

## Yearly update

1. BEA publishes new RPPs in December: add the two CSVs, update the file names and `LATEST` in
   `scripts/build-data.mjs`, the years in `lib/sources.ts` and `scripts/spot-check-numbers.mjs`, `DATA_UPDATED` in `app/sitemap.ts`,
   and the figures quoted in article text.
2. Census publishes new ACS 5-year tables in December: replace the three `.psv` extracts and the
   table year in `lib/sources.ts`.
3. Run the script, then `npm run build`.

Derived figures: mean commute = B08013_001 ÷ B08303_001; share of renters paying 30%+ of income =
B25070_007…010 ÷ (B25070_001 − B25070_011, "not computed"); 50%+ = B25070_010 ÷ the same base.

## Sources used only by articles

Processed by `scripts/extract-sources.py` (Python, needs `pypdf` and `openpyxl`) into small CSVs, then by
`scripts/build-article-data.mjs` into `lib/generated/article-data.json` (part of `npm run data`).

| File | Source | Downloaded from |
| --- | --- | --- |
| `raw/naic/naic-homeowners-report-data-2023.pdf` (not committed, 7.5 MB) | NAIC, Dwelling Fire, Homeowners Owner-Occupied, and Homeowners Tenant and Condominium/Cooperative Unit Owner's Insurance Report: Data for 2023 (July 2026) | https://content.naic.org/sites/default/files/publication-hmr-zu-homeowners-report.pdf |
| `raw/naic/ho4-average-premium-2023.csv`, `ho4-by-coverage-2023-countrywide.csv` | Extracted from Table 5 of the report above | `scripts/extract-sources.py` |
| `raw/dol/NDCP-State-Level-Estimates-2018-2023.xlsx` | U.S. Department of Labor, Women's Bureau, National Database of Childcare Prices, 2018 and 2023 state-level estimates | https://www.dol.gov/sites/dolgov/files/WB/media/NDCP-State-Level-Estimates-2018-2023.xlsx (dol.gov blocks scripts; download in a browser) |
| `raw/dol/ndcp-state-2023.csv` | 2023-dollar columns of the file above | `scripts/extract-sources.py` |
| `raw/irs/irs-standard-mileage-rates.html` | IRS, Standard mileage rates (saved December 1, 2026) | https://www.irs.gov/tax-professionals/standard-mileage-rates |
| `raw/irs/standard-mileage-rates.csv` | Rates table from the page above | `scripts/extract-sources.py` |
