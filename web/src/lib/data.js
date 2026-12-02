import payload from '../data/tourism.json'
import { averageGrowth } from './format'

export const meta = payload.meta
export const countries = payload.countries
export const monthlySeries = payload.monthly

const rawRows = payload.rows
const indexByName = new Map(countries.map((country, index) => [country.name, index]))

export const YEAR_MIN = meta.years[0]
export const YEAR_MAX = meta.years[1]

export const realCountries = countries.filter((country) => !country.agg)

/** Top destinations by total arrivals — a readable default selection. */
export function defaultSelection(limit = 15) {
  return realCountries.slice(0, limit).map((country) => country.name)
}

export function optionsFor(includeAgg) {
  return (includeAgg ? countries : realCountries).map((country) => country.name)
}

export function filterRows({ years, selected, includeAgg }) {
  const [start, end] = years
  const chosen = new Set(selected)

  return rawRows.filter((row) => {
    const country = countries[row[0]]
    if (!country) return false
    if (!includeAgg && country.agg) return false
    if (row[1] < start || row[1] > end) return false
    return chosen.has(country.name)
  })
}

/** Year-by-year totals for the current selection. */
export function yearlySeries(rows) {
  const byYear = new Map()

  for (const row of rows) {
    const [, year, arrivals, receipts, departures] = row
    let entry = byYear.get(year)
    if (!entry) {
      entry = { year, arrivals: 0, receipts: 0, departures: 0 }
      byYear.set(year, entry)
    }
    entry.arrivals += arrivals || 0
    entry.receipts += receipts || 0
    entry.departures += departures || 0
  }

  return [...byYear.values()].sort((a, b) => a.year - b.year)
}

/**
 * Aggregate per-country figures for the current selection.
 * Missing values are skipped (not treated as zero) inside averages.
 */
export function countryStats(rows) {
  const byCountry = new Map()

  for (const row of rows) {
    const [ci, year, arrivals, receipts, departures, exports, gdp, inflation, unemployment, expenditures] = row
    let entry = byCountry.get(ci)

    if (!entry) {
      const country = countries[ci]
      entry = {
        name: country.name,
        code: country.code,
        agg: country.agg,
        arrivals: 0,
        receipts: 0,
        departures: 0,
        exportsSum: 0,
        exportsCount: 0,
        gdpSum: 0,
        gdpCount: 0,
        inflationSum: 0,
        inflationCount: 0,
        unemploymentSum: 0,
        unemploymentCount: 0,
        expendituresSum: 0,
        expendituresCount: 0,
        series: [],
      }
      byCountry.set(ci, entry)
    }

    entry.arrivals += arrivals || 0
    if (receipts != null) entry.receipts += receipts
    if (departures != null) entry.departures += departures

    if (exports != null) {
      entry.exportsSum += exports
      entry.exportsCount += 1
    }
    if (gdp != null) {
      entry.gdpSum += gdp
      entry.gdpCount += 1
    }
    if (inflation != null) {
      entry.inflationSum += inflation
      entry.inflationCount += 1
    }
    if (unemployment != null) {
      entry.unemploymentSum += unemployment
      entry.unemploymentCount += 1
    }
    if (expenditures != null) {
      entry.expendituresSum += expenditures
      entry.expendituresCount += 1
    }

    entry.series.push([year, arrivals, receipts])
  }

  return [...byCountry.values()]
    .map((entry) => ({
      ...entry,
      revenuePerVisitor: entry.arrivals > 0 ? entry.receipts / entry.arrivals : null,
      growth: averageGrowth(entry.series),
      exportsAvg: entry.exportsCount ? entry.exportsSum / entry.exportsCount : null,
      gdpAvg: entry.gdpCount ? entry.gdpSum / entry.gdpCount : null,
      inflationAvg: entry.inflationCount ? entry.inflationSum / entry.inflationCount : null,
      unemploymentAvg: entry.unemploymentCount
        ? entry.unemploymentSum / entry.unemploymentCount
        : null,
      expendituresAvg: entry.expendituresCount
        ? entry.expendituresSum / entry.expendituresCount
        : null,
    }))
    .sort((a, b) => b.arrivals - a.arrivals)
}

export function selectionTotals(stats) {
  const arrivals = stats.reduce((total, item) => total + item.arrivals, 0)
  const receipts = stats.reduce((total, item) => total + item.receipts, 0)
  return {
    arrivals,
    receipts,
    revenuePerVisitor: arrivals > 0 ? receipts / arrivals : null,
    topCountry: stats.length ? stats[0] : null,
    destinations: stats.length,
  }
}

/** Estimated monthly profile for one destination (12 values, index 0 = Jan). */
export function seasonalityFor(countryName) {
  const values = monthlySeries[countryName]
  if (!values) return null

  const valid = values.filter((value) => value != null)
  if (!valid.length) return null

  const peakIndex = values.indexOf(Math.max(...valid))
  const troughIndex = values.indexOf(Math.min(...valid))
  const peakValue = values[peakIndex]
  const troughValue = values[troughIndex]

  return {
    values,
    peakIndex,
    peakMonth: peakIndex,
    prepareIndex: (peakIndex + 10) % 12, // roughly two months before the peak
    peakValue,
    troughValue,
    // How much busier the peak month is than the quietest one.
    spread: troughValue > 0 ? peakValue / troughValue : null,
    total: valid.reduce((sum, value) => sum + value, 0),
  }
}

export function countryYearly(countryName, rows) {
  const index = indexByName.get(countryName)
  if (index == null) return []

  const byYear = new Map()
  for (const row of rows) {
    if (row[0] !== index) continue
    byYear.set(row[1], {
      year: row[1],
      arrivals: row[2],
      receipts: row[3],
      exports: row[5],
      unemployment: row[8],
    })
  }
  return [...byYear.values()].sort((a, b) => a.year - b.year)
}
