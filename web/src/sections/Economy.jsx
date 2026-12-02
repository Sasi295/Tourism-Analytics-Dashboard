import React, { useMemo } from 'react'
import {
  Box,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'
import { GlassCard, SectionHeading } from '../components/Layout'
import { BubbleChart, EmptyState } from '../components/charts'
import { colors } from '../theme'
import { money, percent } from '../lib/format'

export default function Economy({ stats }) {
  const points = useMemo(
    () => stats.filter((item) => item.exportsAvg != null && item.unemploymentAvg != null),
    [stats],
  )

  const tableRows = useMemo(
    () =>
      stats
        .filter((item) => item.exportsAvg != null)
        .sort((a, b) => b.exportsAvg - a.exportsAvg)
        .slice(0, 12),
    [stats],
  )

  return (
    <Stack spacing={2.5}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: 'repeat(12, 1fr)' },
          gap: 2.5,
        }}
      >
        <GlassCard sx={{ gridColumn: { lg: 'span 7' } }}>
          <SectionHeading
            title="Tourism exports vs unemployment"
            subtitle="Each bubble is one destination; size reflects average GDP"
          />
          {points.length ? (
            <BubbleChart items={points} />
          ) : (
            <EmptyState message="No destinations with both tourism-export and unemployment data are in view." />
          )}
          <Typography sx={{ fontSize: 11, color: colors.textDim, mt: 1 }}>
            Averages across the selected years. This shows relationships, not proof that tourism
            causes employment changes.
          </Typography>
        </GlassCard>

        <GlassCard sx={{ gridColumn: { lg: 'span 5' } }}>
          <SectionHeading
            title="Most tourism-dependent"
            subtitle="Tourism exports as a share of total exports"
          />
          <Box sx={{ overflowX: 'auto', maxHeight: 380 }}>
            <Table size="small" stickyHeader sx={{ minWidth: 320 }}>
              <TableHead>
                <TableRow>
                  {['Destination', 'Exports share', 'Unemployment', 'GDP'].map((heading) => (
                    <TableCell
                      key={heading}
                      sx={{
                        fontSize: 10.5,
                        letterSpacing: '0.08em',
                        textTransform: 'uppercase',
                        color: colors.textDim,
                        fontWeight: 600,
                        backgroundColor: 'rgba(17, 25, 55, 0.98)',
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
                  <TableRow key={row.name} hover>
                    <TableCell sx={{ fontSize: 12.5 }}>{row.name}</TableCell>
                    <TableCell sx={{ fontSize: 12.5, color: colors.cyan, fontWeight: 600 }}>
                      {percent(row.exportsAvg)}
                    </TableCell>
                    <TableCell sx={{ fontSize: 12.5 }}>{percent(row.unemploymentAvg)}</TableCell>
                    <TableCell sx={{ fontSize: 12.5, color: colors.textMuted }}>
                      {money(row.gdpAvg)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
          <Typography sx={{ fontSize: 11, color: colors.textDim, mt: 1 }}>
            Countries with no reported export share are left out of this table.
          </Typography>
        </GlassCard>
      </Box>

      <GlassCard>
        <SectionHeading
          title="Economic context by destination"
          subtitle="Averages of GDP, inflation and unemployment for the years in view"
        />
        <Box sx={{ overflowX: 'auto' }}>
          <Table size="small" sx={{ minWidth: 640 }}>
            <TableHead>
              <TableRow>
                {['Destination', 'GDP', 'Inflation', 'Unemployment', 'Tourism exports', 'Receipts / visitor'].map(
                  (heading) => (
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
                  ),
                )}
              </TableRow>
            </TableHead>
            <TableBody>
              {stats.slice(0, 12).map((row) => (
                <TableRow key={row.name} hover>
                  <TableCell sx={{ fontSize: 12.5 }}>{row.name}</TableCell>
                  <TableCell sx={{ fontSize: 12.5 }}>{money(row.gdpAvg)}</TableCell>
                  <TableCell sx={{ fontSize: 12.5 }}>{percent(row.inflationAvg)}</TableCell>
                  <TableCell sx={{ fontSize: 12.5 }}>{percent(row.unemploymentAvg)}</TableCell>
                  <TableCell sx={{ fontSize: 12.5, color: colors.cyan }}>
                    {percent(row.exportsAvg)}
                  </TableCell>
                  <TableCell sx={{ fontSize: 12.5 }}>{money(row.revenuePerVisitor)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      </GlassCard>
    </Stack>
  )
}
