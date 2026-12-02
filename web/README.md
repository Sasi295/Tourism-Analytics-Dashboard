# Tourism Vision Dashboard

A React + MUI rebuild of the Tourism Analytics dashboard, following the
[Straightforward Brand Guidelines](https://www.figma.com/community/file/1498061139983086023/straightforward-brand-guidelines)
system: warm paper background, near-black ink, hairline rules, tight headings and
one accent colour — sky blue (`#38BDF8` / `#0EA5E9`) in place of the template's
orange. Flat surfaces only, no gradients, blur or glow. It reads the same dataset
as the Streamlit app in `../tourism_dashboard/` and computes every figure from it
— no invented numbers.

## Why a separate app

The original Streamlit dashboard still works (`streamlit run app.py`). Streamlit
cannot be restyled to match a React component library, so this folder is a
front-end replacement that keeps the analytics identical:

| View | What it shows |
|---|---|
| Overview | Visitor arrivals vs departures, tourism income, income per visitor, top destinations, revenue and spending charts |
| Destinations | Ranking by arrivals or receipts, destination scorecard, average annual growth |
| Seasonality | Estimated monthly profile per destination, peak month and when to prepare |
| Economic impact | Tourism exports vs unemployment (bubble sized by GDP), economic context table |
| Data explorer | Cleaned rows, definitions, filtered CSV download |

## Run it

```bash
cd web
npm install
npm run dev          # http://127.0.0.1:5173
```

Production build:

```bash
npm run build        # output in web/dist
npm run preview
```

## Data

`src/data/tourism.json` is generated from the project data by:

```bash
python scripts/export_data.py
```

It contains 6,489 country-year rows (1999–2023) plus estimated monthly
seasonality. Re-run the script whenever the source workbook changes.

Notes on the data handling:

- Country names/codes are standardised and duplicates removed, matching `app.py`.
- Unlike `app.py`, missing values are **not** median-imputed: they are skipped in
  averages so totals are never inflated by invented numbers.
- World Bank regional aggregates (World, Euro Area, income groups…) are included
  but flagged, and hidden from rankings unless you enable *Regional aggregates*
  in the sidebar.
- Monthly seasonality remains an estimate derived from yearly totals — the UI
  labels it as such.

## Filters

The sidebar drives every view: year range, destination multi-select, regional
aggregates toggle, and the number of rows shown in rankings. **Export CSV**
downloads exactly the records currently in view.
