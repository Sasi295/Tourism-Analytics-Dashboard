import React, { useMemo } from 'react'
import {
  Box,
  Button,
  Chip,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded'
import { GlassCard, SectionHeading } from '../components/Layout'
import { colors, gradients } from '../theme'
import { compact, money, number, percent } from '../lib/format'
import { countries } from '../lib/data'

const PREVIEW_LIMIT = 250

export default function DataExplorer({ rows, years, totals, onExport }) {
  const preview = useMemo(() => rows.slice(0, PREVIEW_LIMIT), [rows])

  return (
    <Stack spacing={2.5}>
      <GlassCard>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          justifyContent="space-between"
          spacing={2}
          alignItems={{ xs: 'flex-start', md: 'center' }}
        >
          <Box>
            <Typography variant="h6">Filtered records</Typography>
            <Typography sx={{ fontSize: 12.5, color: colors.textMuted, mt: 0.5 }}>
              {number(rows.length)} rows · {totals.destinations} destinations ·{' '}
              {years.length ? `${years[0].year}–${years[years.length - 1].year}` : 'no years'}
            </Typography>
          </Box>
          <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
            <Chip
              size="small"
              label={`${compact(totals.arrivals)} arrivals`}
              sx={{ backgroundColor: 'rgba(33,212,253,0.12)', color: '#9fe8ff', fontSize: 11 }}
            />
            <Chip
              size="small"
              label={`${money(totals.receipts)} receipts`}
              sx={{ backgroundColor: 'rgba(255,0,128,0.12)', color: '#ff9ecb', fontSize: 11 }}
            />
            <Button
              size="small"
              variant="contained"
              startIcon={<DownloadRoundedIcon sx={{ fontSize: 16 }} />}
              onClick={onExport}
              sx={{
                background: gradients.primary,
                fontSize: 11.5,
                px: 1.75,
                py: 0.75,
                '&:hover': { filter: 'brightness(1.1)' },
              }}
            >
              Download CSV
            </Button>
          </Stack>
        </Stack>
      </GlassCard>

      <GlassCard>
        <SectionHeading
          title="Cleaned dataset"
          subtitle={`Showing the first ${Math.min(PREVIEW_LIMIT, rows.length)} of ${number(rows.length)} matching rows`}
        />
        <Box sx={{ overflow: 'auto', maxHeight: 520 }}>
          <Table size="small" stickyHeader sx={{ minWidth: 760 }}>
            <TableHead>
              <TableRow>
                {[
                  'Country',
                  'Code',
                  'Year',
                  'Arrivals',
                  'Receipts',
                  'Departures',
                  'Exports %',
                  'GDP',
                  'Inflation',
                  'Unemployment',
                ].map((heading) => (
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
              {preview.map((row, index) => {
                const country = countries[row[0]]
                return (
                  <TableRow key={`${row[0]}-${row[1]}-${index}`} hover>
                    <TableCell sx={{ fontSize: 12, whiteSpace: 'nowrap' }}>{country.name}</TableCell>
                    <TableCell sx={{ fontSize: 12, color: colors.textDim }}>{country.code}</TableCell>
                    <TableCell sx={{ fontSize: 12 }}>{row[1]}</TableCell>
                    <TableCell sx={{ fontSize: 12 }}>{compact(row[2])}</TableCell>
                    <TableCell sx={{ fontSize: 12 }}>{money(row[3])}</TableCell>
                    <TableCell sx={{ fontSize: 12 }}>{compact(row[4])}</TableCell>
                    <TableCell sx={{ fontSize: 12 }}>{percent(row[5])}</TableCell>
                    <TableCell sx={{ fontSize: 12 }}>{money(row[6])}</TableCell>
                    <TableCell sx={{ fontSize: 12 }}>{percent(row[7])}</TableCell>
                    <TableCell sx={{ fontSize: 12 }}>{percent(row[8])}</TableCell>
                  </TableRow>
                )
              })}
              {!preview.length ? (
                <TableRow>
                  <TableCell colSpan={10} sx={{ fontSize: 12, color: colors.textDim, py: 4 }}>
                    No records match the current filters.
                  </TableCell>
                </TableRow>
              ) : null}
            </TableBody>
          </Table>
        </Box>
      </GlassCard>

      <GlassCard>
        <SectionHeading title="What do these words mean?" subtitle="Definitions used across the dashboard" />
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' },
            gap: 1.5,
          }}
        >
          {[
            ['Visitor arrivals', 'People entering a destination for tourism.'],
            ['Tourism receipts', 'Money earned from international visitors.'],
            ['Tourism exports', "Tourism's share of a country's total exports, as a percentage."],
            ['GDP', 'Total value of goods and services produced by a country.'],
            ['Unemployment', 'Percentage of the labour force without a job.'],
            ['Revenue per visitor', 'Receipts divided by arrivals — an average, not a spending survey.'],
          ].map(([term, description]) => (
            <Box
              key={term}
              sx={{
                p: 1.5,
                borderRadius: '12px',
                backgroundColor: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.06)',
              }}
            >
              <Typography sx={{ fontSize: 12.5, fontWeight: 600 }}>{term}</Typography>
              <Typography sx={{ fontSize: 11.5, color: colors.textMuted, mt: 0.25 }}>
                {description}
              </Typography>
            </Box>
          ))}
        </Box>
      </GlassCard>
    </Stack>
  )
}
