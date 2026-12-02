import React from 'react'
import { Box, Button, LinearProgress, Stack, Typography } from '@mui/material'
import PeopleAltRoundedIcon from '@mui/icons-material/PeopleAltRounded'
import PaidRoundedIcon from '@mui/icons-material/PaidRounded'
import EmojiEventsRoundedIcon from '@mui/icons-material/EmojiEventsRounded'
import SavingsRoundedIcon from '@mui/icons-material/SavingsRounded'
import { GlassCard, KpiCard, SectionHeading } from '../components/Layout'
import { HorizontalBar, TrendChart } from '../components/charts'
import { colors, gradients } from '../theme'
import { compact, money, number, percent } from '../lib/format'

function deltaBetween(series, key) {
  const valid = series.filter((entry) => entry[key] != null && entry[key] > 0)
  if (valid.length < 2) return null
  const first = valid[0][key]
  const last = valid[valid.length - 1][key]
  return ((last - first) / first) * 100
}

export default function Overview({ stats, years, totals, topN, onNavigate }) {
  const revenuePerVisitor = years.map((entry) =>
    entry.arrivals > 0 ? entry.receipts / entry.arrivals : 0,
  )

  const arrivalsDelta = deltaBetween(years, 'arrivals')
  const receiptsDelta = deltaBetween(years, 'receipts')
  const perVisitorDelta = (() => {
    const valid = revenuePerVisitor.filter((value) => value > 0)
    if (valid.length < 2) return null
    return ((valid[valid.length - 1] - valid[0]) / valid[0]) * 100
  })()

  const topShare = totals.arrivals
    ? (totals.topCountry.arrivals / totals.arrivals) * 100
    : null

  const topDestinations = stats.slice(0, 6)
  const leaderArrivals = topDestinations.length ? topDestinations[0].arrivals : 1

  const revenueItems = stats
    .slice(0, topN)
    .map((item) => ({ name: item.name, value: item.receipts }))
    .sort((a, b) => b.value - a.value)

  const spendingItems = stats
    .filter((item) => item.expendituresAvg != null)
    .sort((a, b) => b.expendituresAvg - a.expendituresAvg)
    .slice(0, topN)
    .map((item) => ({ name: item.name, value: Number(item.expendituresAvg.toFixed(2)) }))

  const rangeLabel = years.length
    ? `vs ${years[0].year}`
    : 'selected period'

  return (
    <Stack spacing={2.5}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', xl: 'repeat(4, 1fr)' },
          gap: 2.5,
        }}
      >
        <KpiCard
          label="Visitors counted"
          value={number(totals.arrivals)}
          delta={arrivalsDelta}
          hint={rangeLabel}
          icon={<PeopleAltRoundedIcon />}
          gradient={gradients.info}
          sparkData={years.map((entry) => Math.round(entry.arrivals))}
          sparkColor="#21D4FD"
        />
        <KpiCard
          label="Tourism income"
          value={money(totals.receipts)}
          delta={receiptsDelta}
          hint={rangeLabel}
          icon={<PaidRoundedIcon />}
          gradient={gradients.primary}
          sparkData={years.map((entry) => Math.round(entry.receipts))}
          sparkColor="#c46bff"
        />
        <KpiCard
          label="Most visited"
          value={totals.topCountry ? totals.topCountry.name : '—'}
          hint={topShare != null ? `${percent(topShare)} of arrivals in view` : 'no data'}
          icon={<EmojiEventsRoundedIcon />}
          gradient={gradients.warning}
        />
        <KpiCard
          label="Income per visitor"
          value={money(totals.revenuePerVisitor)}
          delta={perVisitorDelta}
          hint={rangeLabel}
          icon={<SavingsRoundedIcon />}
          gradient={gradients.success}
          sparkData={revenuePerVisitor.map((value) => Number(value.toFixed(2)))}
          sparkColor="#98EC2D"
        />
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: 'repeat(12, 1fr)' },
          gap: 2.5,
        }}
      >
        <GlassCard sx={{ gridColumn: { lg: 'span 8' } }}>
          <SectionHeading
            title="Are visitor numbers rising or falling?"
            subtitle="Arrivals and departures summed across the selected destinations"
          />
          <TrendChart years={years} />
        </GlassCard>

        <GlassCard sx={{ gridColumn: { lg: 'span 4' } }}>
          <SectionHeading
            title="Top destinations"
            subtitle={`Share of the ${compact(totals.arrivals)} arrivals in view`}
            action={
              <Button
                size="small"
                onClick={() => onNavigate('destinations')}
                sx={{ fontSize: 11, color: colors.cyan, minWidth: 0 }}
              >
                View all
              </Button>
            }
          />
          <Stack spacing={1.75} sx={{ mt: 1 }}>
            {topDestinations.map((item, index) => (
              <Box key={item.name}>
                <Stack direction="row" justifyContent="space-between" alignItems="baseline">
                  <Typography sx={{ fontSize: 12.5, color: colors.textMuted }}>
                    <Box component="span" sx={{ color: colors.textDim, mr: 0.75 }}>
                      {index + 1}.
                    </Box>
                    {item.name}
                  </Typography>
                  <Typography sx={{ fontSize: 12.5, fontWeight: 600 }}>
                    {compact(item.arrivals)}
                  </Typography>
                </Stack>
                <LinearProgress
                  variant="determinate"
                  value={Math.min(100, (item.arrivals / leaderArrivals) * 100)}
                  sx={{
                    mt: 0.75,
                    height: 6,
                    borderRadius: 999,
                    backgroundColor: 'rgba(255,255,255,0.08)',
                    '& .MuiLinearProgress-bar': {
                      borderRadius: 999,
                      background: gradients.info,
                    },
                  }}
                />
              </Box>
            ))}
            {!topDestinations.length ? (
              <Typography sx={{ fontSize: 12, color: colors.textDim }}>
                Pick at least one destination to see the ranking.
              </Typography>
            ) : null}
          </Stack>
        </GlassCard>
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: 'repeat(2, 1fr)' },
          gap: 2.5,
        }}
      >
        <GlassCard>
          <SectionHeading
            title="Money earned from tourism"
            subtitle="Total receipts across the selected years"
          />
          <HorizontalBar
            items={revenueItems}
            valueFormatter={money}
            gradientFrom="#7928CA"
            gradientTo="#FF0080"
            label="Receipts"
            height={Math.max(240, revenueItems.length * 28 + 80)}
          />
        </GlassCard>

        <GlassCard>
          <SectionHeading
            title="Tourism spending indicator"
            subtitle="Average reported share of GDP, from the source dataset"
          />
          <HorizontalBar
            items={spendingItems}
            valueFormatter={(value) => `${Number(value).toFixed(1)}%`}
            gradientFrom="#F53939"
            gradientTo="#FB8C00"
            label="Share of GDP"
            height={Math.max(240, spendingItems.length * 28 + 80)}
          />
        </GlassCard>
      </Box>
    </Stack>
  )
}
