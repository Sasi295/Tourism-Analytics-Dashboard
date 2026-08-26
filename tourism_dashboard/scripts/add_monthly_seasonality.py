"""
add_monthly_seasonality.py
============================
Takes the yearly tourism dataset (country, year, tourism_arrivals, ...)
and produces an ESTIMATED monthly breakdown, using typical regional
seasonality patterns (not official monthly statistics - your source
dataset only has yearly totals).

Why this is needed:
The real dataset has one row per country per year. To answer "which
month will arrivals spike in a given location," you need month-level
numbers. Since official monthly data isn't available here, this script
distributes each year's total across 12 months using a seasonality
curve chosen by the country's general climate/hemisphere - e.g. Gulf
countries peak in winter (avoiding summer heat), Southern Hemisphere
countries peak Dec-Feb (their summer), tropical Asia peaks in the dry
season, and most of Europe/North America/East Asia peaks Jun-Aug.

IMPORTANT: Clearly label any chart built from this as "estimated
seasonal pattern" in your report/presentation - it is a reasonable
approximation for demonstrating the dashboard's forecasting concept,
not verified monthly tourism statistics.

Usage:
    python scripts/add_monthly_seasonality.py

Reads:  data/world_tourism_economy_data.csv.xlsx  (or .csv)
Writes: data/tourism_data_monthly.csv
"""

import pandas as pd
import numpy as np
import os

SOURCE_PATH_CANDIDATES = [
    "data/world_tourism_economy_data.csv.xlsx",
    "data/world_tourism_economy_data.xlsx",
    "data/world_tourism_economy_data.csv",
    "data/tourism_data.csv",
]
OUTPUT_PATH = "data/tourism_data_monthly.csv"

MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
          "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

# ----------------------------------------------------------------------
# Seasonality archetypes (12 monthly weights, sum to 1.0)
# Rough, illustrative curves based on well-known tourism seasonality.
# ----------------------------------------------------------------------
SEASONALITY_PATTERNS = {
    # Most of Europe, North America, East Asia: summer peak (Jun-Aug)
    "temperate_summer_peak": [0.05, 0.05, 0.06, 0.07, 0.09, 0.12,
                               0.14, 0.13, 0.10, 0.07, 0.06, 0.06],
    # Tropical South/Southeast Asia, parts of Africa: dry-season peak (Nov-Feb)
    "tropical_dry_season_peak": [0.12, 0.11, 0.09, 0.06, 0.05, 0.05,
                                  0.06, 0.06, 0.07, 0.08, 0.11, 0.14],
    # Southern Hemisphere (Australia, NZ, South America south, S. Africa):
    # peak during their summer, Dec-Feb
    "southern_hemisphere_summer_peak": [0.13, 0.12, 0.09, 0.06, 0.05, 0.05,
                                         0.06, 0.06, 0.07, 0.08, 0.09, 0.14],
    # Gulf / desert climates: avoid extreme summer heat, peak Nov-Mar
    "desert_winter_peak": [0.12, 0.11, 0.10, 0.07, 0.05, 0.04,
                            0.04, 0.04, 0.05, 0.08, 0.13, 0.17],
    # Fallback for anything unclassified: mild, slightly summer-leaning
    "generic_balanced": [0.07, 0.07, 0.08, 0.08, 0.08, 0.09,
                          0.10, 0.10, 0.09, 0.08, 0.08, 0.08],
}

# Country -> archetype lookup (extend this as needed for your dataset)
COUNTRY_SEASONALITY = {
    # Gulf / desert
    "United Arab Emirates": "desert_winter_peak", "Saudi Arabia": "desert_winter_peak",
    "Qatar": "desert_winter_peak", "Kuwait": "desert_winter_peak",
    "Oman": "desert_winter_peak", "Bahrain": "desert_winter_peak",
    "Egypt": "desert_winter_peak", "Jordan": "desert_winter_peak",

    # Southern Hemisphere
    "Australia": "southern_hemisphere_summer_peak", "New Zealand": "southern_hemisphere_summer_peak",
    "South Africa": "southern_hemisphere_summer_peak", "Argentina": "southern_hemisphere_summer_peak",
    "Chile": "southern_hemisphere_summer_peak", "Brazil": "southern_hemisphere_summer_peak",
    "Uruguay": "southern_hemisphere_summer_peak", "Peru": "southern_hemisphere_summer_peak",

    # Tropical Asia / dry-season peak
    "India": "tropical_dry_season_peak", "Thailand": "tropical_dry_season_peak",
    "Indonesia": "tropical_dry_season_peak", "Philippines": "tropical_dry_season_peak",
    "Vietnam": "tropical_dry_season_peak", "Malaysia": "tropical_dry_season_peak",
    "Sri Lanka": "tropical_dry_season_peak", "Cambodia": "tropical_dry_season_peak",
    "Kenya": "tropical_dry_season_peak", "Tanzania": "tropical_dry_season_peak",
    "Mexico": "tropical_dry_season_peak", "Dominican Republic": "tropical_dry_season_peak",
    "Jamaica": "tropical_dry_season_peak",

    # Temperate summer peak (default-ish for developed Northern Hemisphere)
    "France": "temperate_summer_peak", "Spain": "temperate_summer_peak",
    "Italy": "temperate_summer_peak", "Germany": "temperate_summer_peak",
    "United Kingdom": "temperate_summer_peak", "United States": "temperate_summer_peak",
    "Japan": "temperate_summer_peak", "China": "temperate_summer_peak",
    "Turkey": "temperate_summer_peak", "Greece": "temperate_summer_peak",
    "Portugal": "temperate_summer_peak", "Canada": "temperate_summer_peak",
    "South Korea": "temperate_summer_peak", "Russia": "temperate_summer_peak",
}


def get_pattern(country: str) -> list:
    archetype = COUNTRY_SEASONALITY.get(country, "generic_balanced")
    return SEASONALITY_PATTERNS[archetype]


def find_source_file() -> str:
    for path in SOURCE_PATH_CANDIDATES:
        if os.path.exists(path):
            return path
    raise FileNotFoundError(
        "Could not find the yearly dataset. Checked: "
        + ", ".join(SOURCE_PATH_CANDIDATES)
        + ". Edit SOURCE_PATH_CANDIDATES in this script if your file has a different name."
    )


def load_yearly_data(path: str) -> pd.DataFrame:
    if path.lower().endswith((".xlsx", ".xls")):
        return pd.read_excel(path)
    for enc in ("utf-8", "utf-8-sig", "cp1252", "latin1"):
        try:
            return pd.read_csv(path, encoding=enc)
        except UnicodeDecodeError:
            continue
    raise ValueError(f"Could not read {path} with any common encoding.")


def disaggregate_to_monthly(df: pd.DataFrame) -> pd.DataFrame:
    df.columns = df.columns.str.strip()
    df["country"] = df["country"].astype(str).str.strip().str.title()

    monthly_rows = []
    for _, row in df.iterrows():
        weights = get_pattern(row["country"])
        for m_idx, month_name in enumerate(MONTHS):
            w = weights[m_idx]
            new_row = row.to_dict()
            new_row["month"] = month_name
            new_row["month_num"] = m_idx + 1
            # Distribute flow variables (arrivals, receipts, etc.) by weight.
            # Stock/rate variables (gdp, inflation, unemployment) stay as
            # the yearly figure since they don't have a monthly breakdown.
            for flow_col in ["tourism_arrivals", "tourism_receipts",
                              "tourism_departures", "tourism_expenditures"]:
                if flow_col in new_row and pd.notna(new_row[flow_col]):
                    new_row[flow_col] = new_row[flow_col] * w
            monthly_rows.append(new_row)

    monthly_df = pd.DataFrame(monthly_rows)
    return monthly_df


if __name__ == "__main__":
    src = find_source_file()
    print(f"Reading yearly data from: {src}")
    yearly_df = load_yearly_data(src)
    print(f"Loaded {len(yearly_df)} yearly rows.")

    monthly_df = disaggregate_to_monthly(yearly_df)
    print(f"Generated {len(monthly_df)} monthly rows (estimated).")

    monthly_df.to_csv(OUTPUT_PATH, index=False)
    print(f"Saved to: {OUTPUT_PATH}")
    print("\nNOTE: Monthly figures are ESTIMATES based on general seasonality")
    print("patterns, not official monthly statistics. Label charts built from")
    print("this file accordingly in your report/presentation.")