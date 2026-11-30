# RentX source data

Everything under `raw/` is an unedited copy (or a row filter) of a public file from a US federal agency.
`scripts/build-data.mjs` turns these into `lib/generated/places.json` and `lib/generated/search-index.json`.
Do not edit the generated files by hand. Rebuild with:

```
node scripts/build-data.mjs
```

| File | Source | Downloaded from |
| --- | --- | --- |
| `raw/bea/SARPP_STATE_2008_2024.csv` | BEA Regional Price Parities by state, 2008–2024 (updated Feb 19, 2026) | https://apps.bea.gov/regional/zip/SARPP.zip |
| `raw/bea/MARPP_MSA_2008_2024.csv` | BEA Regional Price Parities by metro area, 2008–2024 (updated Feb 19, 2026) | https://apps.bea.gov/regional/zip/MARPP.zip |
| `raw/bea/*__definition.xml`, `*__Footnotes.html` | BEA line definitions and footnotes from the same zips | same |
| `raw/acs/acsdt5y2024-b25064.psv` | ACS 5-year 2020–2024, B25064 median gross rent | https://www2.census.gov/programs-surveys/acs/summary_file/2024/table-based-SF/data/5YRData/acsdt5y2024-b25064.dat |
| `raw/acs/acsdt5y2024-b25077.psv` | ACS 5-year 2020–2024, B25077 median home value | …/acsdt5y2024-b25077.dat |
| `raw/acs/acsdt5y2024-b19013.psv` | ACS 5-year 2020–2024, B19013 median household income | …/acsdt5y2024-b19013.dat |
| `raw/census/cbsa-est2024-metros.csv` | Census Vintage 2024 population estimates, metro areas only (columns CBSA, NAME, POPESTIMATE2024) | https://www2.census.gov/programs-surveys/popest/datasets/2020-2024/metro/totals/cbsa-est2024-alldata.csv |
| `raw/census/gaz2024-places.tsv` | Census 2024 Gazetteer, places (USPS, GEOID, NAME, INTPTLAT, INTPTLONG) | https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2024_Gazetteer/2024_Gaz_place_national.zip |

The ACS `.psv` files keep only the national (`0100000US`), state (`0400000US…`), metro (`310M700US…`)
and place (`1600000US…`) rows of the original pipe-separated files.

Not used yet: HUD Fair Market Rents. huduser.gov refuses automated downloads, so the FY2026 file
has to be downloaded by hand before it can be added.

## Yearly update

1. BEA publishes new RPPs in December: replace the two CSVs.
2. Census publishes new ACS 5-year tables in December: replace the three `.psv` extracts and the
   table year in `lib/sources.ts`.
3. Run the script, then `npm run build`.
