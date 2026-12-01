"""
Turns the downloaded agency files in data/raw/ into small CSVs that scripts/build-article-data.mjs reads.
Nothing is typed in by hand: every value is read from the original file.

    pip install pypdf openpyxl
    python scripts/extract-sources.py

Inputs (see data/README.md for download links):
  data/raw/naic/naic-homeowners-report-data-2023.pdf   NAIC homeowners/renters report, Data for 2023 (July 2026), Table 5
  data/raw/dol/NDCP-State-Level-Estimates-2018-2023.xlsx   DOL Women's Bureau, National Database of Childcare Prices
  data/raw/irs/irs-standard-mileage-rates.html          IRS standard mileage rates page (saved copy)
Outputs:
  data/raw/naic/ho4-average-premium-2023.csv
  data/raw/dol/ndcp-state-2023.csv
  data/raw/irs/standard-mileage-rates.csv
"""
import csv
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "data" / "raw"
STATES = [s["name"] for s in json.loads((ROOT / "lib" / "generated" / "places.json").read_text(encoding="utf-8"))["states"]]
ALIAS = {"Dist. of Columbia": "District of Columbia"}


def naic():
    import pypdf

    reader = pypdf.PdfReader(str(RAW / "naic" / "naic-homeowners-report-data-2023.pdf"))
    rows = []
    for i, page in enumerate(reader.pages):
        text = page.extract_text() or ""
        if "Table 5" not in text or "Total Exposure" not in text:
            continue
        lines = [ALIAS.get(l.strip(), l.strip()) for l in text.split("\n")]
        names = [l for l in lines if l in STATES or l == "Countrywide"]
        # Last block on each state page: Total exposure / premium / average for HO-4, HO-6 and both.
        m = re.search(r"Total Exposure\s+([\d,.]+)[\s\S]*?Premium\s+([\d,]+)[\s\S]*?Average\s+\$([\d,]+)\s+\$([\d,]+)\s+\$([\d,]+)", text)
        if not names or not m:
            continue
        rows.append(
            {
                "state": names[-1],
                "ho4_policy_years": m.group(1).replace(",", ""),
                "ho4_written_premium": m.group(2).replace(",", ""),
                "ho4_avg_premium": m.group(3).replace(",", ""),
                "ho6_avg_premium": m.group(4).replace(",", ""),
                "pdf_page": i + 1,
            }
        )
    assert len(rows) == 52, f"expected countrywide + 51 states, got {len(rows)}"
    write(RAW / "naic" / "ho4-average-premium-2023.csv", rows)

    # Countrywide HO-4 by amount of insurance (the countrywide page of Table 5).
    page = rows[0]["pdf_page"] - 1
    text = reader.pages[page].extract_text()
    bands = []
    for m in re.finditer(
        r"(\$[\d,]+(?: to| and)?)\s+Exposure\s+([\d,.]+)\s+([\d.]+)[^\n]*\n\s*(\$[\d,]+|Under|Over)\s+Premium[^\n]*\n\s*Average\s+\$([\d,]+)",
        text,
    ):
        low, tail = m.group(1), m.group(4)
        label = f"{low.replace(' to', '')} to {tail}" if low.endswith("to") else f"{low.replace(' and', '')} and {tail.lower()}"
        bands.append({"coverage": label, "ho4_policy_years": m.group(2).replace(",", ""), "ho4_share_pct": m.group(3), "ho4_avg_premium": m.group(5).replace(",", "")})
    assert len(bands) >= 14, bands
    write(RAW / "naic" / "ho4-by-coverage-2023-countrywide.csv", bands)


def ndcp():
    import openpyxl

    ws = openpyxl.load_workbook(RAW / "dol" / "NDCP-State-Level-Estimates-2018-2023.xlsx", data_only=True).worksheets[0]
    head = [c.value for c in ws[2]]
    want = {
        "Infant center-based price: 2023 ($)": "infant_center",
        "Infant home-based price: 2023 ($)": "infant_home",
        "Toddler center-based price: 2023 ($)": "toddler_center",
        "Toddler home-based price: 2023 ($)": "toddler_home",
        "Preschool center-based price: 2023 ($)": "preschool_center",
        "Preschool home-based price: 2023 ($)": "preschool_home",
        "School-age center-based price: 2023 ($)": "schoolage_center",
        "School-age home-based price:  2023 ($)": "schoolage_home",
    }
    idx = {want[h]: i for i, h in enumerate(head) if h in want}
    assert len(idx) == len(want), f"columns not found: {set(want) - set(head)}"
    rows = []
    for r in ws.iter_rows(min_row=3, values_only=True):
        if r[0] not in STATES:
            continue
        row = {"state": r[0]}
        for k, i in idx.items():
            v = r[i]
            row[k] = "" if v in (None, "NR") else round(float(v))
        rows.append(row)
    assert len(rows) == 51, len(rows)
    write(RAW / "dol" / "ndcp-state-2023.csv", rows)


def irs():
    text = html.unescape(re.sub(r"<[^>]+>", " ", (RAW / "irs" / "irs-standard-mileage-rates.html").read_text(encoding="utf-8")))
    text = re.sub(r"\s+", " ", text).replace("–", "-").replace("�", "-")
    table = text[text.index("Mileage rates for all years") :]
    rows = []
    for m in re.finditer(r"(20\d\d(?: \([A-Za-z.]+ \d+ - [A-Za-z.]+ \d+\))?) (\d+(?:\.\d+)?) (\d+(?:\.\d+)?) (\d+(?:\.\d+)?) (IR-\d{4}-\d+)", table):
        rows.append({"period": m.group(1), "business_cents": m.group(2), "charity_cents": m.group(3), "medical_moving_cents": m.group(4), "source": m.group(5)})
        if len(rows) >= 6:
            break
    assert rows and rows[0]["period"].startswith("2026"), rows[:2]
    write(RAW / "irs" / "standard-mileage-rates.csv", rows)


def write(path, rows):
    with open(path, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        w.writeheader()
        w.writerows(rows)
    print(f"Wrote {path.relative_to(ROOT)} ({len(rows)} rows)")


if __name__ == "__main__":
    naic()
    ndcp()
    irs()
