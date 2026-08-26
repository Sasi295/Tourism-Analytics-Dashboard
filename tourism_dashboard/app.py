"""
Tourism Analytics Dashboard
============================
Built for the "Tourism and Economic Impact" style dataset:
  country, country_code, year, tourism_receipts, tourism_arrivals,
  tourism_exports, tourism_departures, tourism_expenditures,
  gdp, inflation, unemployment

Implements the algorithm exactly as documented in the project report:
  Step 1-2  : Setup / imports
  Step 3    : Load dataset
  Step 4    : Clean the data
  Step 5    : Transform & aggregate (trend, regional, revenue, economic)
  Step 6    : Cache processed output
  Step 7    : Initialize dashboard
  Step 8-9  : Accept & apply user filters
  Step 10   : Generate visualizations
  Step 11   : Display KPIs
  Step 12   : Export report
  Step 13-14: Interaction loop / end (handled automatically by Streamlit)

Run with:  streamlit run app.py
"""

import os
import sqlite3
from io import BytesIO
from pathlib import Path
import pandas as pd
import numpy as np
import streamlit as st
import plotly.express as px

# ----------------------------------------------------------------------
# STEP 2: Imports done above (pandas, numpy, streamlit, plotly)
# ----------------------------------------------------------------------

MONTHS_LOOKUP = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
                  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

DATA_CANDIDATES = [
    "data/tourism_data.csv",
    "data/world_tourism_economy_data.csv.xlsx",
    "data/tourism_data_monthly.csv",
]
DATA_PATH = next((path for path in DATA_CANDIDATES if Path(path).exists()), DATA_CANDIDATES[0])


# ----------------------------------------------------------------------
# STEP 3 & 4: Load + Clean the data
# ----------------------------------------------------------------------
@st.cache_data  # STEP 6: cache processed output so filters don't reload/recompute from scratch
def load_and_clean_data(path: str) -> pd.DataFrame:
    # The data file might actually be an Excel workbook even if its name
    # contains ".csv" (e.g. "data.csv.xlsx") - detect real Excel files by
    # extension and read them with read_excel instead of read_csv.
    if path.lower().endswith((".xlsx", ".xls")):
        df = pd.read_excel(path)
        return _clean_dataframe(df)

    # Kaggle/Excel-exported CSVs are often saved as Windows-1252 or Latin-1
    # rather than UTF-8, which raises UnicodeDecodeError on read_csv().
    # They can also use a different delimiter (semicolon, tab) than comma,
    # which raises ParserError ("Expected N fields, saw M"). Try comma
    # first with several encodings, then fall back to auto-detecting the
    # delimiter (engine="python", sep=None) and finally to skipping any
    # genuinely malformed rows rather than crashing the whole app.
    df = None
    last_error = None

    for enc in ("utf-8", "utf-8-sig", "cp1252", "latin1"):
        try:
            df = pd.read_csv(path, encoding=enc)
            break
        except UnicodeDecodeError as e:
            last_error = e
            continue
        except pd.errors.ParserError as e:
            last_error = e
            # Comma isn't the right delimiter for this encoding - try
            # auto-detecting it before moving on to the next encoding.
            try:
                df = pd.read_csv(path, encoding=enc, engine="python", sep=None)
                break
            except Exception as e2:
                last_error = e2
                continue

    if df is None:
        # Last resort: comma-separated, skip any row that doesn't fit
        try:
            df = pd.read_csv(path, encoding="utf-8", on_bad_lines="skip", engine="python")
        except Exception:
            # Final fallback: maybe it's actually an Excel file that just
            # doesn't have an .xlsx/.xls extension.
            try:
                df = pd.read_excel(path)
            except Exception:
                raise ValueError(
                    f"Could not read '{path}' as CSV or Excel with any common "
                    f"encoding/delimiter. Open it in a text editor and confirm "
                    f"what it actually is. Last error: {last_error}"
                )

    # If the whole file loaded into a single column (wrong delimiter guessed
    # as comma but file is actually semicolon/tab-separated), try again with
    # auto-detection.
    if df.shape[1] == 1:
        try:
            df = pd.read_csv(path, engine="python", sep=None)
        except Exception:
            pass

    return _clean_dataframe(df)


def _clean_dataframe(df: pd.DataFrame) -> pd.DataFrame:

    # Strip stray whitespace/tabs from column names themselves - common in
    # exported CSVs where headers look like "country, " or " year".
    df.columns = df.columns.str.strip()

    # 4.1 Handle missing values -> impute numeric columns with column median
    numeric_cols = df.select_dtypes(include=[np.number]).columns
    for col in numeric_cols:
        if df[col].isna().any():
            df[col] = df[col].fillna(df[col].median())

    # 4.2 Standardize text formatting
    df["country"] = df["country"].str.strip().str.title()
    df["country_code"] = df["country_code"].str.strip().str.upper()

    # 4.3 Standardize naming inconsistencies (extend this mapping as needed)
    name_fixes = {"Usa": "United States", "Uae": "United Arab Emirates"}
    df["country"] = df["country"].replace(name_fixes)

    # 4.4 Remove duplicate rows
    df = df.drop_duplicates()

    # Basic sanity filter: year must be a real 4-digit year
    df = df[df["year"].between(1900, 2100)]

    return df


# ----------------------------------------------------------------------
# STEP 5: Transform & aggregate data into the summaries each module needs
# ----------------------------------------------------------------------
@st.cache_data
def compute_trend(df: pd.DataFrame) -> pd.DataFrame:
    # 5.1 Visitor arrivals & departures trend over time
    return df.groupby("year", as_index=False)[["tourism_arrivals", "tourism_departures"]].sum()


@st.cache_data
def compute_regional(df: pd.DataFrame) -> pd.DataFrame:
    # 5.2 Country-wise totals for arrivals (used for bar chart + world map)
    reg = df.groupby(["country", "country_code"], as_index=False).agg(
        tourism_arrivals=("tourism_arrivals", "sum")
    )
    reg = reg.sort_values(by=["tourism_arrivals"], ascending=False)
    return reg


@st.cache_data
def compute_revenue(df: pd.DataFrame) -> pd.DataFrame:
    # 5.3 Revenue (receipts) and expenditure by country and year
    return df.groupby(["country", "year"], as_index=False)[
        ["tourism_receipts", "tourism_expenditures"]
    ].sum()


@st.cache_data
def compute_economic_impact(df: pd.DataFrame) -> pd.DataFrame:
    # 5.4 Relationship between tourism exports (%) and GDP/unemployment
    return df.groupby(["country", "year"], as_index=False)[
        ["tourism_exports", "gdp", "inflation", "unemployment"]
    ].mean()


@st.cache_data
def compute_business_insights(df: pd.DataFrame) -> tuple[pd.DataFrame, pd.DataFrame]:
    yearly = df.groupby(["country", "year"], as_index=False).agg(
        tourism_arrivals=("tourism_arrivals", "sum"),
        tourism_receipts=("tourism_receipts", "sum"),
    )
    yearly["revenue_per_visitor"] = np.where(
        yearly["tourism_arrivals"] > 0,
        yearly["tourism_receipts"] / yearly["tourism_arrivals"],
        np.nan,
    )
    yearly = yearly.sort_values(["country", "year"])
    yearly["arrival_growth_pct"] = yearly.groupby("country")["tourism_arrivals"].pct_change() * 100
    revenue_ranking = (yearly.groupby("country", as_index=False)
                       .agg(revenue_per_visitor=("revenue_per_visitor", "mean"))
                       .sort_values("revenue_per_visitor", ascending=False))
    return yearly, revenue_ranking


@st.cache_data
def write_sqlite_database(df: pd.DataFrame, path: str) -> str:
    with sqlite3.connect(path) as connection:
        df.to_sql("tourism_data", connection, if_exists="replace", index=False)
    return path


def create_excel_report(filtered: pd.DataFrame) -> bytes:
    regional = compute_regional(filtered)
    revenue = compute_revenue(filtered)
    yearly, revenue_ranking = compute_business_insights(filtered)
    output = BytesIO()
    with pd.ExcelWriter(output, engine="openpyxl") as writer:
        filtered.to_excel(writer, sheet_name="Filtered data", index=False)
        regional.to_excel(writer, sheet_name="Country summary", index=False)
        revenue.to_excel(writer, sheet_name="Revenue summary", index=False)
        revenue_ranking.to_excel(writer, sheet_name="Revenue per visitor", index=False)
        yearly.to_excel(writer, sheet_name="Growth analysis", index=False)
    return output.getvalue()


# ----------------------------------------------------------------------
# STEP 7-14: Dashboard interface
# ----------------------------------------------------------------------
st.set_page_config(page_title="Tourism Explorer", page_icon="🌍", layout="wide")
st.title("Tourism Explorer")
st.caption("Explore where visitors go, how tourism changes over time, and when demand is highest.")

with st.sidebar:
    st.header("Choose what to explore")
    st.caption("These controls update every chart on the page.")

df = load_and_clean_data(DATA_PATH)
years_available = sorted(df["year"].dropna().unique())
countries_available = sorted(df["country"].dropna().unique())

with st.sidebar:
    year_range = st.slider(
        "Years to include",
        min_value=int(min(years_available)),
        max_value=int(max(years_available)),
        value=(int(min(years_available)), int(max(years_available))),
    )
    selected_countries = st.multiselect(
        "Countries to compare",
        options=countries_available,
        default=countries_available,
    )
    ranking_metric = st.radio(
        "Rank countries by",
        options=["Visitor arrivals", "Tourism receipts"],
        help="Use arrivals to compare popularity, or receipts to compare tourism income.",
    )
    top_n = st.slider("Countries shown in ranking", 3, min(20, len(countries_available)), min(10, len(countries_available)))

filtered_df = df[
    (df["year"] >= year_range[0])
    & (df["year"] <= year_range[1])
    & (df["country"].isin(selected_countries))
]

if filtered_df.empty:
    st.warning("No records match these choices. Try a wider year range or select a country.")
    st.stop()

st.info("Start with Overview for the big picture. Use Country detail to inspect one destination, or Seasonality to find its busiest months.")
overview_tab, detail_tab, insights_tab, season_tab, data_tab = st.tabs([
    "Overview", "Country detail", "Business insights", "Seasonality", "Data & definitions"
])

with overview_tab:
    total_arrivals = filtered_df["tourism_arrivals"].sum()
    total_receipts = filtered_df["tourism_receipts"].sum()
    top_country = filtered_df.groupby("country")["tourism_arrivals"].sum().idxmax()
    kpi1, kpi2, kpi3, kpi4 = st.columns(4)
    kpi1.metric("Visitors counted", f"{total_arrivals:,.0f}", help="Sum of visitor arrivals in the selected years and countries.")
    kpi2.metric("Tourism income", f"${total_receipts:,.0f}", help="Total tourism receipts in the source data.")
    kpi3.metric("Most visited", top_country)
    average_revenue_per_visitor = total_receipts / total_arrivals if total_arrivals else 0
    kpi4.metric("Average income per visitor", f"${average_revenue_per_visitor:,.2f}",
                help="Tourism income divided by visitor arrivals for the current selection.")

    trend_df = compute_trend(filtered_df)
    trend_df = trend_df.rename(columns={"tourism_arrivals": "Visitor arrivals", "tourism_departures": "Visitor departures"})
    fig_trend = px.line(trend_df, x="year", y=["Visitor arrivals", "Visitor departures"], markers=True,
                        title="Are visitor numbers rising or falling?", labels={"value": "Visitors", "year": "Year"})
    fig_trend.update_layout(legend_title_text="Measure")
    st.plotly_chart(fig_trend, width="stretch")
    st.caption("A line moving upward means more visitors were recorded than in earlier years. Hover over a point for the exact value.")

    if ranking_metric == "Visitor arrivals":
        ranking_df = compute_regional(filtered_df).rename(columns={"tourism_arrivals": "value"})
        chart_title = "Which destinations received the most visitors?"
        value_label = "Visitor arrivals"
    else:
        ranking_df = filtered_df.groupby("country", as_index=False).agg(value=("tourism_receipts", "sum"))
        chart_title = "Which destinations generated the most tourism income?"
        value_label = "Tourism receipts ($)"
    ranking_df = ranking_df.sort_values("value", ascending=False).head(top_n).sort_values("value")
    fig_rank = px.bar(ranking_df, x="value", y="country", orientation="h", title=chart_title,
                      labels={"value": value_label, "country": "Destination"}, color="value", color_continuous_scale="Teal")
    st.plotly_chart(fig_rank, width="stretch")

    regional_df = compute_regional(filtered_df)
    fig_map = px.choropleth(regional_df, locations="country_code", color="tourism_arrivals", hover_name="country",
                            color_continuous_scale="Teal", title="Where are visitors coming to?",
                            labels={"tourism_arrivals": "Arrivals"})
    st.plotly_chart(fig_map, width="stretch")

    st.subheader("Tourism income and spending context")
    st.caption("These are two different measures, so they are shown separately: income is in dollars, while the spending indicator is a percentage of GDP.")
    financial_summary = filtered_df.groupby("country", as_index=False).agg(
        tourism_receipts=("tourism_receipts", "sum"),
        tourism_expenditures=("tourism_expenditures", "mean"),
    )
    financial_summary = financial_summary.sort_values("tourism_receipts", ascending=False).head(top_n)
    income_col, spending_col = st.columns(2)
    with income_col:
        income_chart = financial_summary.sort_values("tourism_receipts")
        fig_income = px.bar(income_chart, x="tourism_receipts", y="country", orientation="h",
                            title="Money earned from tourism", color="tourism_receipts",
                            color_continuous_scale="Teal",
                            labels={"tourism_receipts": "Receipts ($)", "country": "Destination"})
        fig_income.update_layout(coloraxis_showscale=False)
        st.plotly_chart(fig_income, width="stretch")
    with spending_col:
        spending_chart = financial_summary.dropna(subset=["tourism_expenditures"]).sort_values("tourism_expenditures")
        fig_spending = px.bar(spending_chart, x="tourism_expenditures", y="country", orientation="h",
                              title="Tourism spending indicator", color="tourism_expenditures",
                              color_continuous_scale="Sunset",
                              labels={"tourism_expenditures": "Share of GDP (%)", "country": "Destination"})
        fig_spending.update_layout(coloraxis_showscale=False)
        st.plotly_chart(fig_spending, width="stretch")
    st.caption("Income is total tourism receipts for the selected period. The spending indicator is the average reported percentage of GDP. Neither chart represents tourism profit.")

with detail_tab:
    detail_country = st.selectbox("Pick one destination", countries_available, key="detail_country")
    country_df = filtered_df[filtered_df["country"] == detail_country]
    yearly = country_df.groupby("year", as_index=False).agg(
        arrivals=("tourism_arrivals", "sum"), receipts=("tourism_receipts", "sum"),
        unemployment=("unemployment", "mean"), exports=("tourism_exports", "mean"))
    d1, d2, d3 = st.columns(3)
    d1.metric("Visitors", f"{yearly['arrivals'].sum():,.0f}")
    d2.metric("Tourism income", f"${yearly['receipts'].sum():,.0f}")
    d3.metric("Average unemployment", f"{yearly['unemployment'].mean():.2f}%")
    fig_detail = px.line(yearly, x="year", y=["arrivals", "receipts"], markers=True,
                         title=f"How {detail_country} changed over time", labels={"value": "Value", "year": "Year"})
    st.plotly_chart(fig_detail, width="stretch")
    st.caption("The two lines use different units: arrivals are people, while receipts are money. Use the hover labels for exact values.")

with insights_tab:
    st.subheader("Business insights")
    st.caption("These indicators help compare tourism performance. A blank growth value means there is no earlier year to compare.")
    insight_yearly, revenue_ranking = compute_business_insights(filtered_df)
    insight_metric = st.radio("Show ranking by", ["Revenue per visitor", "Arrival growth"], horizontal=True)
    if insight_metric == "Revenue per visitor":
        insight_chart = revenue_ranking.dropna().head(top_n).sort_values("revenue_per_visitor")
        fig_insight = px.bar(insight_chart, x="revenue_per_visitor", y="country", orientation="h",
                             title="Which destinations earn the most per visitor?",
                             labels={"revenue_per_visitor": "Average receipts per visitor ($)", "country": "Destination"},
                             color="revenue_per_visitor", color_continuous_scale="Sunset")
        st.plotly_chart(fig_insight, width="stretch")
        st.caption("Revenue per visitor is calculated as tourism receipts divided by visitor arrivals. It is an average, not a visitor spending survey.")
    else:
        growth_chart = (insight_yearly.dropna(subset=["arrival_growth_pct"])
                        .groupby("country", as_index=False).agg(arrival_growth_pct=("arrival_growth_pct", "mean"))
                        .sort_values("arrival_growth_pct", ascending=False).head(top_n)
                        .sort_values("arrival_growth_pct"))
        fig_insight = px.bar(growth_chart, x="arrival_growth_pct", y="country", orientation="h",
                             title="Which destinations are growing fastest?",
                             labels={"arrival_growth_pct": "Average annual change (%)", "country": "Destination"},
                             color="arrival_growth_pct", color_continuous_scale="RdYlGn")
        st.plotly_chart(fig_insight, width="stretch")
        st.caption("Positive values indicate that arrivals increased on average compared with the previous recorded year.")

    economic_df = compute_economic_impact(filtered_df).dropna(subset=["tourism_exports", "unemployment", "gdp"])
    if not economic_df.empty:
        fig_econ = px.scatter(economic_df, x="tourism_exports", y="unemployment", size="gdp", color="country",
                              hover_name="country", title="How do tourism exports and unemployment compare?",
                              labels={"tourism_exports": "Tourism exports (%)", "unemployment": "Unemployment (%)", "gdp": "GDP"})
        st.plotly_chart(fig_econ, width="stretch")
        st.caption("Each point is a country-year average. Bubble size represents GDP; this chart shows relationships, not proof that tourism causes employment changes.")

with season_tab:
    monthly_path = "data/tourism_data_monthly.csv"
    if not os.path.exists(monthly_path):
        st.warning("Seasonality data is not available yet.")
    else:
        monthly_df = pd.read_csv(monthly_path)
        monthly_df["country"] = monthly_df["country"].astype(str).str.strip().str.title()
        season_country = st.selectbox("Pick a destination", sorted(monthly_df["country"].unique()), key="season_country")
        seasonal_avg = (monthly_df[monthly_df["country"] == season_country]
                        .groupby(["month_num", "month"], as_index=False)
                        .agg(tourism_arrivals=("tourism_arrivals", "mean"))
                        .sort_values("month_num"))
        if seasonal_avg.empty or seasonal_avg["tourism_arrivals"].isna().all():
            st.warning("There is not enough valid monthly arrival data for this destination.")
            st.stop()
        peak_position = int(seasonal_avg["tourism_arrivals"].to_numpy().argmax())
        peak_month_num = int(seasonal_avg["month_num"].to_numpy()[peak_position])
        peak_month_name = str(seasonal_avg["month"].to_numpy()[peak_position])
        prep_month_name = MONTHS_LOOKUP[(peak_month_num - 3) % 12]
        s1, s2 = st.columns(2)
        s1.metric("Busiest estimated month", peak_month_name)
        s2.metric("Prepare from", prep_month_name, help="A simple planning suggestion: begin preparing about two months before the peak.")
        seasonal_avg["is_peak"] = seasonal_avg["month"] == peak_month_name
        fig_seasonal = px.bar(seasonal_avg, x="month", y="tourism_arrivals", color="is_peak",
                              color_discrete_map={True: "#e45756", False: "#2a9d8f"},
                              title=f"When do visitors usually arrive in {season_country}?",
                              labels={"tourism_arrivals": "Estimated arrivals", "month": "Month"})
        fig_seasonal.update_layout(showlegend=False)
        st.plotly_chart(fig_seasonal, width="stretch")
        st.warning("Monthly figures are estimates created from annual data. Treat the pattern as a planning signal, not an official headcount.")

with data_tab:
    st.subheader("What do these words mean?")
    st.markdown("- **Visitor arrivals:** people entering a destination for tourism.\n- **Tourism receipts:** money earned from international visitors.\n- **Tourism exports:** tourism's share of a country's exports, shown as a percentage.\n- **GDP:** the total value of goods and services produced by a country.\n- **Unemployment:** the percentage of the workforce without a job.")
    st.caption(f"Showing {len(filtered_df):,} records from `{DATA_PATH}` for {year_range[0]}-{year_range[1]}.")
    st.dataframe(filtered_df.head(500), width="stretch", hide_index=True)

    st.subheader("SQL Explorer")
    st.caption("Run read-only SQL against the cleaned filtered data. The table name is `tourism_data`.")
    database_path = "data/tourism.db"
    write_sqlite_database(filtered_df, database_path)
    sql_query = st.text_area(
        "SQL query", value="SELECT country, year, tourism_arrivals\nFROM tourism_data\nLIMIT 20", height=120
    )
    if st.button("Run SQL query"):
        if not sql_query.strip().lower().startswith("select"):
            st.error("For safety, SQL Explorer only allows SELECT queries.")
        else:
            try:
                with sqlite3.connect(database_path) as connection:
                    query_result = pd.read_sql_query(sql_query, connection)
                st.dataframe(query_result, width="stretch", hide_index=True)
            except (sqlite3.Error, pd.errors.DatabaseError) as error:
                st.error(f"Query could not run: {error}")

st.divider()
csv_bytes = filtered_df.to_csv(index=False).encode("utf-8")
export_col1, export_col2 = st.columns(2)
export_col1.download_button("Download filtered CSV", data=csv_bytes, file_name="tourism_dashboard_filtered.csv", mime="text/csv")
export_col2.download_button("Download Excel report", data=create_excel_report(filtered_df),
                            file_name="tourism_dashboard_report.xlsx",
                            mime="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")