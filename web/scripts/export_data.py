"""
export_data.py
==============
Turns the project's source data into a single compact JSON bundle that the
React dashboard can load statically (no Python server needed at runtime).

Sources
-------
  ../tourism_dashboard/data/world_tourism_economy_data.csv.xlsx  (yearly)
  ../tourism_dashboard/data/tourism_data_monthly.csv             (estimated monthly)

Output
------
  src/data/tourism.json

Cleaning follows app.py (strip headers, title-case countries, upper-case codes,
fix common naming variants, drop duplicates, keep real years). Unlike app.py we
do NOT median-impute values: a missing arrival count stays missing and is simply
skipped in averages, so totals are never inflated by invented numbers.

Run from the web/ folder:
    python scripts/export_data.py
"""

import json
import os
import re
from datetime import date

import pandas as pd

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(HERE, "..", "tourism_dashboard", "data")
YEARLY_SRC = os.path.join(DATA_DIR, "world_tourism_economy_data.csv.xlsx")
MONTHLY_SRC = os.path.join(DATA_DIR, "tourism_data_monthly.csv")
OUT_PATH = os.path.join(HERE, "src", "data", "tourism.json")

NAME_FIXES = {"Usa": "United States", "Uae": "United Arab Emirates"}

# World Bank aggregate / regional codes that are not countries. They are kept
# in the bundle but flagged, so the dashboard can exclude them from country
# rankings by default (otherwise "World" would top every chart).
AGG_CODES = {
    "AFE", "AFW", "ARB", "CEB", "EAP", "EAR", "EAS", "ECA", "ECS", "EMU",
    "EUU", "FCS", "HIC", "HPC", "IBD", "IBT", "IDA", "IDB", "IDX", "LAC",
    "LCN", "LIC", "LMC", "LMY", "LTE", "MEA", "MIC", "MNA", "NAC", "OED", "OSS",
    "PRE", "PSS", "PST", "SAS", "SSA", "SSF", "SST", "TEA", "TEC", "TLA",
    "TMN", "TSA", "TSS", "UMC", "WLD",
}

# A couple of long-form regional names exist in some exports without a code.
AGG_NAME = re.compile(
    r"(^world$|euro area|european union|africa (eastern|western|central|southern)|"
    r"latin america|middle east|east asia|south asia|north america|"
    r"central europe|pacific|caribbean|heavily indebted|"
    r"least developed|small states|fragile|ibrd|^ida|oecd|"
    r"income|demographic dividend|dividend|^europe &|other small states)",
    re.IGNORECASE,
)


def num(value, digits=0):
    """JSON-safe rounded number, or None for missing values."""
    if value is None or pd.isna(value):
        return None
    return round(float(value), digits)


def load_yearly():
    df = pd.read_excel(YEARLY_SRC)
    df.columns = df.columns.str.strip()

    df["country"] = df["country"].astype(str).str.strip().str.title().replace(NAME_FIXES)
    df["country_code"] = df["country_code"].astype(str).str.strip().str.upper()
    df = df.drop_duplicates()
    df = df[pd.to_numeric(df["year"], errors="coerce").between(1900, 2100)]
    df["year"] = df["year"].astype(int)

    metrics = [
        "tourism_arrivals", "tourism_receipts", "tourism_departures",
        "tourism_exports", "tourism_expenditures", "gdp", "inflation",
        "unemployment",
    ]
    for col in metrics:
        df[col] = pd.to_numeric(df[col], errors="coerce")

    # Drop rows that carry no tourism signal at all.
    df = df.dropna(subset=["tourism_arrivals", "tourism_receipts", "gdp"], how="all")
    return df


def build_payload(df):
    totals = (
        df.groupby(["country", "country_code"], as_index=False)["tourism_arrivals"]
        .sum()
        .sort_values("tourism_arrivals", ascending=False)
    )

    countries = []
    index = {}
    for _, row in totals.iterrows():
        name, code = row["country"], row["country_code"]
        key = (name, code)
        index[key] = len(countries)
        countries.append({
            "name": name,
            "code": code,
            "agg": bool(code in AGG_CODES or AGG_NAME.match(name)),
        })

    rows = []
    for rec in df.itertuples(index=False):
        key = (rec.country, rec.country_code)
        ci = index.get(key)
        if ci is None:
            continue
        rows.append([
            ci,
            int(rec.year),
            num(rec.tourism_arrivals),
            num(rec.tourism_receipts),
            num(rec.tourism_departures),
            num(rec.tourism_exports, 3),
            num(rec.gdp),
            num(rec.inflation, 2),
            num(rec.unemployment, 2),
            num(rec.tourism_expenditures, 2),
        ])

    return countries, rows


def build_monthly(countries):
    """Average estimated arrivals per calendar month, keyed by country name."""
    if not os.path.exists(MONTHLY_SRC):
        return {}

    monthly = pd.read_csv(MONTHLY_SRC)
    monthly.columns = monthly.columns.str.strip()
    monthly["country"] = monthly["country"].astype(str).str.strip().str.title()
    monthly["tourism_arrivals"] = pd.to_numeric(
        monthly["tourism_arrivals"], errors="coerce"
    )

    grouped = (
        monthly.groupby(["country", "month_num"])["tourism_arrivals"]
        .mean()
        .reset_index()
    )

    known = {c["name"] for c in countries}
    out = {}
    for name, chunk in grouped.groupby("country"):
        if name not in known:
            continue
        values = [None] * 12
        for _, row in chunk.iterrows():
            month = int(row["month_num"])
            if 1 <= month <= 12:
                values[month - 1] = num(row["tourism_arrivals"])
        if any(v is not None for v in values):
            out[name] = values

    return out


def main():
    print(f"Reading {YEARLY_SRC}")
    df = load_yearly()
    print(f"  {len(df):,} cleaned country-year rows, {df['country'].nunique()} entries")

    countries, rows = build_payload(df)
    flagged = [c["name"] for c in countries if c["agg"]]
    print(f"  {len(rows):,} rows exported for {len(countries)} entries")
    print(f"  flagged as aggregates ({len(flagged)}): {', '.join(flagged[:12])}...")

    monthly = build_monthly(countries)
    print(f"  monthly seasonality for {len(monthly)} entries")

    payload = {
        "meta": {
            "generated": date.today().isoformat(),
            "years": [int(df["year"].min()), int(df["year"].max())],
            "countries": sum(1 for c in countries if not c["agg"]),
            "records": len(rows),
            "source": "World Tourism & Economy dataset (1999-2023)",
            "note": (
                "Monthly seasonality is estimated from yearly totals using "
                "regional climate patterns; it is a planning signal, not "
                "official monthly statistics."
            ),
        },
        "countries": countries,
        "rows": rows,
        "monthly": monthly,
    }

    os.makedirs(os.path.dirname(OUT_PATH), exist_ok=True)
    with open(OUT_PATH, "w", encoding="utf-8") as handle:
        json.dump(payload, handle, separators=(",", ":"), allow_nan=False)

    size = os.path.getsize(OUT_PATH) / 1024
    print(f"Wrote {OUT_PATH} ({size:,.0f} KB)")


if __name__ == "__main__":
    main()
