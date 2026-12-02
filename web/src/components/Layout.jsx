import React from 'react'
import {
  Autocomplete,
  Box,
  Button,
  Chip,
  Divider,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Slider,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material'
import Chart from 'react-apexcharts'
import PublicRoundedIcon from '@mui/icons-material/PublicRounded'
import SpaceDashboardRoundedIcon from '@mui/icons-material/SpaceDashboardRounded'
import TravelExploreRoundedIcon from '@mui/icons-material/TravelExploreRounded'
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded'
import InsightsRoundedIcon from '@mui/icons-material/InsightsRounded'
import TableChartRoundedIcon from '@mui/icons-material/TableChartRounded'
import NorthEastRoundedIcon from '@mui/icons-material/NorthEastRounded'
import SouthEastRoundedIcon from '@mui/icons-material/SouthEastRounded'
import { colors, gradients } from '../theme'
import { signedPercent } from '../lib/format'
import { YEAR_MAX, YEAR_MIN } from '../lib/data'

export const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: <SpaceDashboardRoundedIcon fontSize="small" /> },
  { id: 'destinations', label: 'Destinations', icon: <TravelExploreRoundedIcon fontSize="small" /> },
  { id: 'seasonality', label: 'Seasonality', icon: <CalendarMonthRoundedIcon fontSize="small" /> },
  { id: 'economy', label: 'Economic impact', icon: <InsightsRoundedIcon fontSize="small" /> },
  { id: 'data', label: 'Data explorer', icon: <TableChartRoundedIcon fontSize="small" /> },
]

export function GlassCard({ children, sx = {}, p = 3, ...rest }) {
  return (
    <Box
      sx={{
        p: '1px',
        borderRadius: '22px',
        background:
          'linear-gradient(127.83deg, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0.04) 45%, rgba(255,255,255,0.16) 100%)',
        boxShadow: '0 18px 40px rgba(2, 6, 23, 0.45)',
        height: '100%',
        ...sx,
      }}
      {...rest}
    >
      <Box
        sx={{
          height: '100%',
          borderRadius: '21px',
          background:
            'linear-gradient(127.83deg, rgba(20, 29, 62, 0.92) 0%, rgba(11, 20, 55, 0.86) 100%)',
          backdropFilter: 'blur(22px)',
          border: '1px solid rgba(255,255,255,0.06)',
          p,
          overflow: 'hidden',
        }}
      >
        {children}
      </Box>
    </Box>
  )
}

export function SectionHeading({ title, subtitle, action }) {
  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      justifyContent="space-between"
      alignItems={{ xs: 'flex-start', sm: 'center' }}
      spacing={1.5}
      sx={{ mb: 2 }}
    >
      <Box>
        <Typography variant="h6">{title}</Typography>
        {subtitle ? (
          <Typography variant="caption" sx={{ color: colors.textDim }}>
            {subtitle}
          </Typography>
        ) : null}
      </Box>
      {action}
    </Stack>
  )
}

export function DeltaChip({ value }) {
  if (value == null || Number.isNaN(value)) return null
  const positive = value >= 0
  return (
    <Chip
      size="small"
      icon={
        positive ? (
          <NorthEastRoundedIcon sx={{ fontSize: '14px !important' }} />
        ) : (
          <SouthEastRoundedIcon sx={{ fontSize: '14px !important' }} />
        )
      }
      label={signedPercent(value)}
      sx={{
        height: 24,
        fontSize: 11,
        fontWeight: 600,
        color: positive ? '#9df06a' : '#ff8f9c',
        backgroundColor: positive ? 'rgba(23, 173, 55, 0.18)' : 'rgba(245, 57, 57, 0.18)',
        '& .MuiChip-icon': { color: 'inherit' },
      }}
    />
  )
}

export function KpiCard({ label, value, hint, delta, icon, gradient, sparkData, sparkColor }) {
  return (
    <GlassCard p={2.5}>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
        <Box sx={{ minWidth: 0 }}>
          <Typography
            sx={{
              fontSize: 11,
              letterSpacing: '0.09em',
              textTransform: 'uppercase',
              color: colors.textDim,
              fontWeight: 600,
            }}
          >
            {label}
          </Typography>
          <Typography variant="h4" sx={{ mt: 0.75, fontSize: { xs: 24, lg: 26 }, lineHeight: 1.2 }}>
            {value}
          </Typography>
        </Box>
        <Box
          sx={{
            flex: '0 0 auto',
            width: 46,
            height: 46,
            borderRadius: '13px',
            background: gradient || gradients.primary,
            display: 'grid',
            placeItems: 'center',
            color: '#fff',
            boxShadow: '0 10px 22px rgba(2, 6, 23, 0.45)',
            '& svg': { fontSize: 22 },
          }}
        >
          {icon}
        </Box>
      </Stack>

      <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 1.5 }}>
        <DeltaChip value={delta} />
        <Typography sx={{ fontSize: 11, color: colors.textDim }}>{hint}</Typography>
      </Stack>

      {sparkData && sparkData.length > 1 ? (
        <Box sx={{ mt: 1, mx: -1.5, mb: -1.5 }}>
          <Chart
            type="area"
            height={54}
            width="100%"
            series={[{ name: label, data: sparkData }]}
            options={{
              chart: {
                sparkline: { enabled: true },
                background: 'transparent',
                fontFamily: 'Poppins, sans-serif',
              },
              colors: [sparkColor || colors.cyan],
              stroke: { curve: 'smooth', width: 2 },
              fill: {
                type: 'gradient',
                gradient: { opacityFrom: 0.35, opacityTo: 0 },
              },
              tooltip: { enabled: false },
              dataLabels: { enabled: false },
            }}
          />
        </Box>
      ) : null}
    </GlassCard>
  )
}

function FilterPanel({
  years,
  setYears,
  selected,
  setSelected,
  includeAgg,
  setIncludeAgg,
  topN,
  setTopN,
  options,
  defaultSelectionList,
}) {
  return (
    <Box sx={{ px: 2.5, pb: 3 }}>
      <Typography
        sx={{
          fontSize: 11,
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: colors.textDim,
          fontWeight: 600,
          mb: 1.5,
        }}
      >
        Filters
      </Typography>

      <Typography sx={{ fontSize: 12, color: colors.textMuted, mb: 0.5 }}>
        Years {years[0]} – {years[1]}
      </Typography>
      <Slider
        size="small"
        value={years}
        onChange={(_, value) => setYears(value)}
        min={YEAR_MIN}
        max={YEAR_MAX}
        valueLabelDisplay="auto"
        sx={{
          color: '#b06bff',
          '& .MuiSlider-thumb': { width: 12, height: 12 },
        }}
      />

      <Typography sx={{ fontSize: 12, color: colors.textMuted, mt: 1, mb: 0.5 }}>
        Destinations ({selected.length})
      </Typography>
      <Autocomplete
        multiple
        size="small"
        options={options}
        value={selected}
        onChange={(_, value) => setSelected(value)}
        limitTags={2}
        disableCloseOnSelect
        renderTags={(value, getTagProps) =>
          value.slice(0, 2).map((option, index) => {
            const { key, ...tagProps } = getTagProps({ index })
            return (
              <Chip
                key={key}
                label={option}
                size="small"
                {...tagProps}
                sx={{ backgroundColor: 'rgba(121,40,202,0.35)', fontSize: 11 }}
              />
            )
          })
        }
        renderInput={(params) => (
          <TextField
            {...params}
            placeholder="Add country"
            sx={{
              '& .MuiOutlinedInput-root': {
                backgroundColor: 'rgba(255,255,255,0.05)',
                fontSize: 12,
              },
            }}
          />
        )}
      />

      <Stack direction="row" spacing={0.75} sx={{ mt: 1.25, flexWrap: 'wrap', gap: 0.75 }}>
        <Button
          size="small"
          variant="text"
          onClick={() => setSelected(defaultSelectionList())}
          sx={{ fontSize: 11, color: colors.textMuted, minWidth: 0, px: 1 }}
        >
          Top 15
        </Button>
        <Button
          size="small"
          variant="text"
          onClick={() => setSelected(options)}
          sx={{ fontSize: 11, color: colors.textMuted, minWidth: 0, px: 1 }}
        >
          All
        </Button>
        <Button
          size="small"
          variant="text"
          onClick={() => setSelected([])}
          sx={{ fontSize: 11, color: colors.textMuted, minWidth: 0, px: 1 }}
        >
          Clear
        </Button>
      </Stack>

      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mt: 1.5 }}>
        <Typography sx={{ fontSize: 12, color: colors.textMuted }}>
          Regional aggregates
        </Typography>
        <Switch size="small" checked={includeAgg} onChange={(event) => setIncludeAgg(event.target.checked)} />
      </Stack>

      <Typography sx={{ fontSize: 12, color: colors.textMuted, mt: 1 }}>
        Rows in rankings: {topN}
      </Typography>
      <Slider
        size="small"
        value={topN}
        onChange={(_, value) => setTopN(value)}
        min={3}
        max={20}
        valueLabelDisplay="auto"
        sx={{ color: '#21D4FD', '& .MuiSlider-thumb': { width: 12, height: 12 } }}
      />

      <Typography sx={{ fontSize: 10.5, color: colors.textDim, lineHeight: 1.6, mt: 1 }}>
        Monthly seasonality is estimated from yearly totals, not official monthly counts.
      </Typography>
    </Box>
  )
}

export function SidebarContent({ section, setSection, filters }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Stack direction="row" alignItems="center" spacing={1.25} sx={{ px: 2.5, py: 2.5 }}>
        <Box
          sx={{
            width: 42,
            height: 42,
            borderRadius: '12px',
            background: gradients.primary,
            display: 'grid',
            placeItems: 'center',
            boxShadow: '0 10px 24px rgba(255, 0, 128, 0.35)',
          }}
        >
          <PublicRoundedIcon sx={{ color: '#fff', fontSize: 22 }} />
        </Box>
        <Box>
          <Typography sx={{ fontSize: 13, fontWeight: 600, letterSpacing: '0.06em' }}>
            TOURISM VISION
          </Typography>
          <Typography sx={{ fontSize: 10.5, color: colors.textDim, letterSpacing: '0.04em' }}>
            ANALYTICS DASHBOARD
          </Typography>
        </Box>
      </Stack>

      <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)' }} />

      <List sx={{ px: 1.5, py: 1.5 }}>
        {NAV_ITEMS.map((item) => {
          const active = section === item.id
          return (
            <ListItemButton
              key={item.id}
              onClick={() => setSection(item.id)}
              sx={{
                borderRadius: '12px',
                mb: 0.5,
                py: 1,
                position: 'relative',
                backgroundColor: active ? 'rgba(255,255,255,0.1)' : 'transparent',
                '&:hover': { backgroundColor: 'rgba(255,255,255,0.06)' },
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: 34,
                  color: active ? '#fff' : colors.textDim,
                }}
              >
                {item.icon}
              </ListItemIcon>
              <ListItemText
                primary={item.label}
                primaryTypographyProps={{
                  fontSize: 12.5,
                  fontWeight: active ? 600 : 500,
                  color: active ? '#fff' : colors.textMuted,
                }}
              />
              {active ? (
                <Box
                  sx={{
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    background: gradients.primary,
                    boxShadow: '0 0 10px rgba(255,0,128,0.9)',
                  }}
                />
              ) : null}
            </ListItemButton>
          )
        })}
      </List>

      <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)' }} />

      <Box sx={{ overflowY: 'auto', flexGrow: 1, pt: 2 }}>
        <FilterPanel {...filters} />
      </Box>
    </Box>
  )
}

export function Sidebar({ mobileOpen, onClose, section, setSection, filters, variant = 'desktop' }) {
  const content = (
    <SidebarContent section={section} setSection={setSection} filters={filters} />
  )

  const paperSx = {
    background: 'rgba(9, 16, 38, 0.86)',
    backdropFilter: 'blur(26px)',
    borderRight: '1px solid rgba(255,255,255,0.08)',
    color: colors.text,
  }

  if (variant === 'mobile') {
    return (
      <Drawer
        open={mobileOpen}
        onClose={onClose}
        ModalProps={{ keepMounted: true }}
        PaperProps={{ sx: { ...paperSx, width: 284 } }}
      >
        {content}
      </Drawer>
    )
  }

  return (
    <Box
      component="aside"
      sx={{
        display: { xs: 'none', lg: 'block' },
        position: 'fixed',
        inset: '0 auto 0 0',
        width: 272,
        height: '100vh',
        zIndex: 1200,
        ...paperSx,
        borderRight: '1px solid rgba(255,255,255,0.08)',
      }}
    >
      {content}
    </Box>
  )
}

export function TopBar({ title, subtitle, onMenu, action }) {
  return (
    <Stack
      direction={{ xs: 'column', md: 'row' }}
      justifyContent="space-between"
      alignItems={{ xs: 'flex-start', md: 'center' }}
      spacing={2}
      sx={{ mb: 3 }}
    >
      <Stack direction="row" spacing={1.5} alignItems="center">
        {onMenu ? (
          <Button
            onClick={onMenu}
            sx={{
              display: { lg: 'none' },
              minWidth: 0,
              color: '#fff',
              px: 1,
              fontSize: 18,
            }}
          >
            ☰
          </Button>
        ) : null}
        <Box>
          <Typography sx={{ fontSize: 11, letterSpacing: '0.14em', color: colors.textDim, fontWeight: 600 }}>
            PAGES / {title.toUpperCase()}
          </Typography>
          <Typography variant="h4" sx={{ fontSize: { xs: 22, md: 26 }, mt: 0.4 }}>
            {title}
          </Typography>
          <Typography sx={{ fontSize: 12.5, color: colors.textMuted, mt: 0.25 }}>
            {subtitle}
          </Typography>
        </Box>
      </Stack>

      <Stack direction="row" spacing={1.5} alignItems="center">
        <Box
          sx={{
            px: 2,
            py: 1,
            borderRadius: '12px',
            backgroundColor: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.1)',
          }}
        >
          <Typography sx={{ fontSize: 11, color: colors.textMuted }}>
            Real dataset · 1999–{YEAR_MAX}
          </Typography>
        </Box>
        {action}
      </Stack>
    </Stack>
  )
}
