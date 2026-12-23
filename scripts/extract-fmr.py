"""HUD Fair Market Rents for the RentX cities: data/raw/hud/*.xlsx -> data/raw/hud/fmr-cities.csv.

Run after downloading a new FMR year (needs openpyxl), then `npm run data`.
Each city gets the HUD metro area whose name contains the city's name. The script stops if a city
matches no area or more than one, so a wrong match can never pass silently.
"""
import csv
import io
import json
import re
import zipfile
from pathlib import Path

import openpyxl

ROOT = Path(__file__).resolve().parent.parent
HUD = ROOT / "data" / "raw" / "hud"
YEAR, FILE = 2027, "FY27_FMRs.xlsx"
PREVIOUS_YEAR, PREVIOUS_FILE = 2026, "FY26_FMRs_revised.xlsx"
# Areas where HUD kept the FY 2026 rents in effect on October 1, 2026 while it reevaluates the FY 2027
# ones (Reevaluation-Requests-FY27-FMRs.pdf). Only areas that contain a RentX city are listed.
KEEP_PREVIOUS = {"madison-wi", "milwaukee-wi", "oxnard-ca", "san-jose-ca"}


def load(name):
    # Drop the file properties: HUD writes a date there that openpyxl refuses to read.
    clean = io.BytesIO()
    with zipfile.ZipFile(HUD / name) as src, zipfile.ZipFile(clean, "w") as dst:
        for item in src.namelist():
            if item != "docProps/core.xml":
                dst.writestr(item, src.read(item))
    rows = list(openpyxl.load_workbook(clean).worksheets[0].iter_rows(values_only=True))
    head = [str(c) for c in rows[0]]
    return [dict(zip(head, r)) for r in rows[1:] if r[0]]


def match(rows, city, state):
    word = re.compile(r"(^|-| )" + re.escape(city) + r"( City)?(-|,)")
    found = {}
    for r in rows:
        name = r["hud_area_name"]
        if r["stusps"] == state and int(r["metro"]) == 1 and word.search(name) and f"{city} County" not in name:
            found[name] = tuple(int(r[f"fmr_{b}"]) for b in range(5))
    if len(found) != 1:
        raise SystemExit(f"{city}, {state}: expected one HUD area, found {found}")
    return next(iter(found.items()))


current, previous = load(FILE), load(PREVIOUS_FILE)
cities = json.loads((ROOT / "lib" / "generated" / "places.json").read_text(encoding="utf-8"))["cities"]
with open(HUD / "fmr-cities.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f)
    w.writerow(["slug", "fiscal_year", "hud_area_name", "fmr_0", "fmr_1", "fmr_2", "fmr_3", "fmr_4"])
    for c in cities:
        old = c["slug"] in KEEP_PREVIOUS
        area, rents = match(previous if old else current, c["cityName"], c["stateCode"])
        w.writerow([c["slug"], PREVIOUS_YEAR if old else YEAR, area, *rents])
print("wrote", len(cities), "cities")
