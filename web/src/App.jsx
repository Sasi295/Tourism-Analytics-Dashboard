import React, { useMemo, useState } from 'react'
import { Alert, Box, Button, Stack, Typography } from '@mui/material'
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded'
import { Sidebar, TopBar } from './components/Layout'
import Overview from './sections/Overview'
import Destinations from './sections/Destinations'
import Seasonality from './sections/Seasonality'
import Economy from './sections/Economy'
import DataExplorer from './sections/DataExplorer'
import {
  YEAR_MAX,
  YEAR_MIN,
  countries,
  countryStats,
  defaultSelection,
  filterRows,
  optionsFor,
  realCountries,
  selectionTotals,
  yearlySeries,
} from './lib/data'
import { downloadCsv } from './lib/format'
import { accents, colors } from './theme'

const SECTION_COPY = {
  overview: {
    title: 'Overview',
    subtitle: 'Where visitors go and how tourism value is changing worldwide.',
  },
  destinations: {
    title: 'Destinations',
    subtitle: 'Rank destinations by arrivals or income, and see who is growing fastest.',
  },
  seasonality: {
    title: 'Seasonality',
    subtitle: 'Estimated monthly arrival patterns for planning the busiest period.',
  },
  economy: {
    title: 'Economic impact',
    subtitle: 'Tourism exports against GDP, inflation and unemployment.',
  },
  data: {
    title: 'Data explorer',
    subtitle: 'Inspect and export the cleaned records behind every chart.',
  },
}

export default function App() {
  const [section, setSection] = useState('overview')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [yearRange, setYearRange] = useState([YEAR_MIN, YEAR_MAX])
  const [selected, setSelected] = useState(() => defaultSelection(15))
  const [includeAgg, setIncludeAgg] = useState(false)
  const [topN, setTopN] = useState(10)

  const options = useMemo(() => optionsFor(includeAgg), [includeAgg])

  const rows = useMemo(
    () => filterRows({ years: yearRange, selected, includeAgg }),
    [yearRange, selected, includeAgg],
  )

  const years = useMemo(() => yearlySeries(rows), [rows])
  const stats = useMemo(() => countryStats(rows), [rows])
  const totals = useMemo(() => selectionTotals(stats), [stats])

  const handleSection = (next) => {
    setSection(next)
    setMobileOpen(false)
  }

  // Drop regional aggregates from the selection when they are switched off,
  // so the country picker never holds a value that is no longer offered.
  const handleIncludeAgg = (value) => {
    setIncludeAgg(value)
    if (!value) {
      const allowed = new Set(realCountries.map((country) => country.name))
      setSelected((current) => current.filter((name) => allowed.has(name)))
    }
  }

  const exportCsv = () => {
    const header = [
      'country',
      'country_code',
      'year',
      'tourism_arrivals',
      'tourism_receipts',
      'tourism_departures',
      'tourism_exports_pct',
      'gdp',
      'inflation_pct',
      'unemployment_pct',
    ].join(',')

    const lines = rows.map((row) => {
      const country = countries[row[0]]
      return [country.name, country.code, ...row.slice(1, 9)].map((value) => value ?? '').join(',')
    })

    downloadCsv(`tourism_selection_${yearRange[0]}_${yearRange[1]}.csv`, [header, ...lines].join('\n'))
  }

  const copy = SECTION_COPY[section]

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar
        section={section}
        setSection={handleSection}
        filters={{
          years: yearRange,
          setYears: setYearRange,
          selected,
          setSelected,
          includeAgg,
          setIncludeAgg: handleIncludeAgg,
          topN,
          setTopN,
          options,
          defaultSelectionList: () => defaultSelection(15),
        }}
      />
      <Sidebar
        variant="mobile"
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        section={section}
        setSection={handleSection}
        filters={{
          years: yearRange,
          setYears: setYearRange,
          selected,
          setSelected,
          includeAgg,
          setIncludeAgg: handleIncludeAgg,
          topN,
          setTopN,
          options,
          defaultSelectionList: () => defaultSelection(15),
        }}
      />

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minWidth: 0,
          ml: { lg: '272px' },
          px: { xs: 2, sm: 3, xl: 4 },
          py: { xs: 2.5, md: 3.5 },
          pb: 6,
        }}
      >
        <TopBar
          title={copy.title}
          subtitle={copy.subtitle}
          onMenu={() => setMobileOpen(true)}
          action={
            <Button
              variant="contained"
              size="small"
              startIcon={<DownloadRoundedIcon sx={{ fontSize: 16 }} />}
              onClick={exportCsv}
              sx={{
                backgroundColor: accents.sky,
                color: accents.ink,
                fontSize: 12,
                px: 2,
                py: 1,
                '&:hover': { backgroundColor: '#7DD3FC' },
              }}
            >
              Export CSV
            </Button>
          }
        />

        {!stats.length ? (
          <Alert
            severity="warning"
            variant="outlined"
            sx={{
              mb: 2.5,
              fontSize: 12,
              borderColor: colors.border,
              color: colors.textMuted,
              backgroundColor: '#FAF8F4',
            }}
          >
            No destinations selected. Open the filters and add at least one country, or press
            {' '}“Top 15”.
          </Alert>
        ) : null}

        {section === 'overview' ? (
          <Overview
            stats={stats}
            years={years}
            totals={totals}
            topN={topN}
            onNavigate={handleSection}
          />
        ) : null}
        {section === 'destinations' ? <Destinations stats={stats} topN={topN} /> : null}
        {section === 'seasonality' ? <Seasonality stats={stats} /> : null}
        {section === 'economy' ? <Economy stats={stats} /> : null}
        {section === 'data' ? (
          <DataExplorer rows={rows} years={years} totals={totals} onExport={exportCsv} />
        ) : null}

        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          spacing={1}
          sx={{ mt: 4, pt: 2.5, borderTop: `1px solid ${colors.border}` }}
        >
          <Typography sx={{ fontSize: 11, color: colors.textDim }}>
            Built with React, MUI and ApexCharts · Brand-guideline theme, sky blue accent
          </Typography>
          <Typography sx={{ fontSize: 11, color: colors.textDim }}>
            Data: World Tourism & Economy dataset, 1999–{YEAR_MAX} · Monthly values are estimates
          </Typography>
        </Stack>
      </Box>
    </Box>
  )
}
