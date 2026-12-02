import React, { useMemo, useState } from 'react'
import {
  Box,
  LinearProgress,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material'
import { GlassCard, SectionHeading } from '../components/Layout'
import { GrowthChart, HorizontalBar } from '../components/charts'
import { colors } from '../theme'
import { compact, money, number, signedPercent } from '../lib/format'

const METRICS = {
  arrivals: { label: 'Visitor arrivals', accessor: (item) => item.arrivals, format: compact },
  receipts: { label: 'Tourism receipts', accessor: (item) => item.receipts, format: money },
}

export default function Destinations({ stats, topN }) {
  const [metric, setMetric] = useState('arrivals')

  const ranking = useMemo(() => {
    const accessor = METRICS[metric].accessor
    return [...stats]
      .sort((a, b) => accessor(b) - accessor(a))
      .slice(0, topN)
      .map((item) => ({ name: item.name, value: accessor(item) }))
  }, [stats, metric, topN])

  const growthItems = useMemo(
    () =>
      stats
        .filter((item) => item.growth != null)
        .sort((a, b) => b.growth - a.growth)
        .slice(0, topN)
        .map((item) => ({ name: item.name, value: item.growth })),
    [stats, topN],
  )

  const tableRows = useMemo(
    () => [...stats].sort((a, b) => METRICS[metric].accessor(b) - METRICS[metric].accessor(a)).slice(0, topN),
    [stats, metric, topN],
  )

  const leader = tableRows.length ? METRICS[metric].accessor(tableRows[0]) : 1

  return (
    <Stack spacing={2.5}>
      <GlassCard>
        <SectionHeading
          title="Which destinations lead?"
          subtitle={`Top ${topN} of the ${stats.length} destinations in view`}
          action={
            <ToggleButtonGroup
              size="small"
              exclusive
              value={metric}
              onChange={(_, value) => value && setMetric(value)}
              sx={{
                '& .MuiToggleButton-root': {
                  px: 1.75,
                  py: 0.6,
                  fontSize: 11.5,
                  color: colors.textMuted,
                  border: '1px solid rgba(255,255,255,0.14)',
                  textTransform: 'none',
                },
                '& .MuiToggleButton-root.Mui-selected': {
                  color: '#fff',
                  background: 'linear-gradient(310deg, #7928CA 0%, #FF0080 100%)',
                  borderColor: 'transparent',
                },
              }}
            >
              <ToggleButton value="arrivals">Visitor arrivals</ToggleButton>
              <ToggleButton value="receipts">Tourism receipts</ToggleButton>
            </ToggleButtonGroup>
          }
        />
        <HorizontalBar
          items={ranking}
          valueFormatter={METRICS[metric].format}
          gradientFrom="#2152FF"
          gradientTo="#21D4FD"
          label={METRICS[metric].label}
          height={Math.max(280, ranking.length * 30 + 90)}
        />
      </GlassCard>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: 'repeat(12, 1fr)' },
          gap: 2.5,
        }}
      >
        <GlassCard sx={{ gridColumn: { lg: 'span 7' } }}>
          <SectionHeading
            title="Destination scorecard"
            subtitle="Totals for the selected years, with the leader's share"
          />
          <Box sx={{ overflowX: 'auto' }}>
            <Table size="small" sx={{ minWidth: 560 }}>
              <TableHead>
                <TableRow>
                  {['Destination', 'Arrivals', 'Receipts', 'Per visitor', 'Growth', 'Share'].map((heading) => (
                    <TableCell
                      key={heading}
                      sx={{
                        fontSize: 10.5,
                        letterSpacing: '0.08em',
                        textTransform: 'uppercase',
                        color: colors.textDim,
                        fontWeight: 600,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {heading}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {tableRows.map((row) => (
                  <TableRow key={row.name} hover sx={{ '&:hover': { backgroundColor: 'rgba(255,255,255,0.03)' } }}>
                    <TableCell sx={{ fontSize: 12.5, whiteSpace: 'nowrap' }}>{row.name}</TableCell>
                    <TableCell sx={{ fontSize: 12.5 }}>{compact(row.arrivals)}</TableCell>
                    <TableCell sx={{ fontSize: 12.5 }}>{money(row.receipts)}</TableCell>
                    <TableCell sx={{ fontSize: 12.5 }}>{money(row.revenuePerVisitor)}</TableCell>
                    <TableCell
                      sx={{
                        fontSize: 12.5,
                        color: row.growth == null ? colors.textDim : row.growth >= 0 ? '#9df06a' : '#ff8f9c',
                      }}
                    >
                      {row.growth == null ? '—' : signedPercent(row.growth)}
                    </TableCell>
                    <TableCell sx={{ minWidth: 90 }}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <LinearProgress
                          variant="determinate"
                          value={Math.min(100, (METRICS[metric].accessor(row) / leader) * 100)}
                          sx={{
                            height: 5,
                            flexGrow: 1,
                            borderRadius: 999,
                            backgroundColor: 'rgba(255,255,255,0.08)',
                            '& .MuiLinearProgress-bar': {
                              borderRadius: 999,
                              background: 'linear-gradient(310deg, #2152FF 0%, #21D4FD 100%)',
                            },
                          }}
                        />
                        <Typography sx={{ fontSize: 10.5, color: colors.textDim, minWidth: 30 }}>
                          {number((METRICS[metric].accessor(row) / leader) * 100)}%
                        </Typography>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        </GlassCard>

        <GlassCard sx={{ gridColumn: { lg: 'span 5' } }}>
          <SectionHeading
            title="Fastest growing"
            subtitle="Average annual change in arrivals"
          />
          <GrowthChart items={growthItems} height={Math.max(280, growthItems.length * 30 + 90)} />
        </GlassCard>
      </Box>
    </Stack>
  )
}
