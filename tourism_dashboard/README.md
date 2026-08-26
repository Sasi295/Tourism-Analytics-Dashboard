# Tourism Analytics Dashboard

A Streamlit dashboard that implements the algorithm from the project report:
load → clean → aggregate → visualize → filter → export.

## 1. Install Python dependencies

```bash
pip install -r requirements.txt
```

## 2. Add the real dataset

This project ships with a small **synthetic sample** at `data/tourism_data.csv`
so you can run it immediately. To use real data:

1. Download a dataset, e.g. from Kaggle:
   - https://www.kaggle.com/datasets/bushraqurban/tourism-and-economic-impact
   - https://www.kaggle.com/datasets/rajkachhadiya/india-tourism-20142020
2. Rename/save it as `data/tourism_data.csv`.
3. Make sure the column names match what `app.py` expects, or edit the
   column names in `app.py` (`load_and_clean_data`, `compute_*` functions)
   to match your file. At minimum you need:
   - `country` (text)
   - `year` (number)
   - `tourism_arrivals` (number)
   - `tourism_receipts` (number)
   - `unemployment` (number) — used for one KPI, optional to keep

## 3. Run the dashboard

```bash
streamlit run app.py
```

This opens the dashboard in your browser at `http://localhost:8501`.

## 4. Where each algorithm step lives in the code

| Algorithm Step | Location in `app.py` |
|---|---|
| Step 1-2: Start / Imports | Top of file |
| Step 3: Load dataset | `load_and_clean_data()` |
| Step 4: Clean data | `load_and_clean_data()` |
| Step 5: Transform/aggregate | `compute_trend()`, `compute_regional()`, `compute_revenue()`, `compute_sentiment_placeholder()` |
| Step 6: Cache output | `@st.cache_data` decorators |
| Step 7: Initialize dashboard | `st.set_page_config`, `st.title` |
| Step 8: Accept filters | Sidebar widgets (`st.sidebar.slider`, `st.sidebar.multiselect`) |
| Step 9: Filter data | `filtered_df = df[...]` |
| Step 10: Visualizations | Plotly charts (`fig_trend`, `fig_region`, `fig_revenue`, `fig_sentiment`) |
| Step 11: KPIs | `st.metric()` calls |
| Step 12: Export | `st.download_button()` |
| Step 13-14: Loop / End | Handled automatically by Streamlit's re-run model |

## 5. Adding real sentiment analysis (optional)

The current sentiment chart uses placeholder numbers because the sample
dataset has no review text. If your chosen Kaggle dataset includes reviews,
install `textblob` and replace `compute_sentiment_placeholder()` — see the
comment inside that function in `app.py` for the exact code to drop in.

## 6. Deploying (optional)

Once it works locally, you can deploy for free on
[Streamlit Community Cloud](https://streamlit.io/cloud) by pushing this
folder to a GitHub repo and connecting it there.
