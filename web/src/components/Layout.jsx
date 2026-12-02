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
import { accents, colors } from '../theme'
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
        backgroundColor: colors.card,
        border: `1px solid ${colors.border}`,
        borderRadius: '14px',
        boxShadow: 'none',
        height: '100%',
        p,
        overflow: 'hidden',
        ...sx,
      }}
      {...rest}
    >
      {children}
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
        <Typography variant="h6" sx={{ color: colors.text }}>
          {title}
        </Typography>
        {subtitle ? (
          <Typography sx={{ fontSize: 12, color: colors.textDim, mt: 0.25 }}>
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
        height: 22,
        fontSize: 11,
        fontWeight: 500,
        color: positive ? '#027a48' : '#b42318',
        backgroundColor: positive ? '#ecfdf3' : '#fef3f2',
        '& .MuiChip-icon': { color: 'inherit' },
      }}
    />
  )
}

export function KpiCard({ label, value, hint, delta, icon, accent = accents.primary, sparkData, sparkColor }) {
  return (
    <GlassCard p={2.5}>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
        <Box sx={{ minWidth: 0 }}>
          <Typography
            sx={{
              fontSize: 11,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              color: colors.textDim,
              fontWeight: 500,
            }}
          >
            {label}
          </Typography>
          <Typography variant="h4" sx={{ mt: 0.75, fontSize: { xs: 23, lg: 25 }, lineHeight: 1.2 }}>
            {value}
          </Typography>
        </Box>
        <Box
          sx={{
            flex: '0 0 auto',
            width: 38,
            height: 38,
            borderRadius: '10px',
            backgroundColor: accent,
            display: 'grid',
            placeItems: 'center',
            color: '#fff',
            '& svg': { fontSize: 19 },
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
            height={50}
            width="100%"
            series={[{ name: label, data: sparkData }]}
            options={{
              chart: {
                sparkline: { enabled: true },
                background: 'transparent',
                fontFamily: 'Poppins, sans-serif',
              },
              colors: [sparkColor || accents.primary],
              stroke: { curve: 'straight', width: 2 },
              fill: { type: 'solid', opacity: 0.08 },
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
          letterSpacing: '0.08em',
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
        sx={{ '& .MuiSlider-thumb': { width: 12, height: 12 } }}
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
                sx={{ backgroundColor: '#f2f4f7', color: '#344054', fontSize: 11 }}
              />
            )
          })
        }
        renderInput={(params) => (
          <TextField
            {...params}
            placeholder="Add country"
            sx={{ '& .MuiOutlinedInput-root': { fontSize: 12, backgroundColor: '#fff' } }}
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
        <Typography sx={{ fontSize: 12, color: colors.textMuted }}>Regional aggregates</Typography>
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
        sx={{ '& .MuiSlider-thumb': { width: 12, height: 12 } }}
      />

      <Typography sx={{ fontSize: 10.5, color: colors.textDim, lineHeight: 1.6, mt: 1 }}>
        Monthly seasonality is estimated from yearly totals, not official monthly counts.
      </Typography>
    </Box>
  )
}

export function SidebarContent({ section, setSection, filters }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', backgroundColor: '#fff' }}>
      <Stack direction="row" alignItems="center" spacing={1.25} sx={{ px: 2.5, py: 2.5 }}>
        <Box
          sx={{
            width: 38,
            height: 38,
            borderRadius: '10px',
            backgroundColor: accents.primary,
            display: 'grid',
            placeItems: 'center',
          }}
        >
          <PublicRoundedIcon sx={{ color: '#fff', fontSize: 20 }} />
        </Box>
        <Box>
          <Typography sx={{ fontSize: 12.5, fontWeight: 600, letterSpacing: '0.04em', color: colors.text }}>
            TOURISM VISION
          </Typography>
          <Typography sx={{ fontSize: 10.5, color: colors.textDim }}>ANALYTICS DASHBOARD</Typography>
        </Box>
      </Stack>

      <Divider />

      <List sx={{ px: 1.5, py: 1.5 }}>
        {NAV_ITEMS.map((item) => {
          const active = section === item.id
          return (
            <ListItemButton
              key={item.id}
              onClick={() => setSection(item.id)}
              sx={{
                borderRadius: '8px',
                mb: 0.5,
                py: 0.9,
                backgroundColor: active ? '#eff4ff' : 'transparent',
                '&:hover': { backgroundColor: active ? '#eff4ff' : '#f9fafb' },
              }}
            >
              <ListItemIcon sx={{ minWidth: 32, color: active ? accents.primary : colors.textDim }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText
                primary={item.label}
                primaryTypographyProps={{
                  fontSize: 12.5,
                  fontWeight: active ? 600 : 400,
                  color: active ? accents.primary : colors.textMuted,
                }}
              />
            </ListItemButton>
          )
        })}
      </List>

      <Divider />

      <Box sx={{ overflowY: 'auto', flexGrow: 1, pt: 2 }}>
        <FilterPanel {...filters} />
      </Box>
    </Box>
  )
}

export function Sidebar({ mobileOpen, onClose, section, setSection, filters, variant = 'desktop' }) {
  const content = <SidebarContent section={section} setSection={setSection} filters={filters} />

  if (variant === 'mobile') {
    return (
      <Drawer
        open={mobileOpen}
        onClose={onClose}
        ModalProps={{ keepMounted: true }}
        PaperProps={{
          sx: { width: 284, backgroundColor: '#fff', borderRight: `1px solid ${colors.border}` },
        }}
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
        backgroundColor: '#fff',
        borderRight: `1px solid ${colors.border}`,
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
      <Stack direction="row" spacing={1} alignItems="center">
        {onMenu ? (
          <Button
            onClick={onMenu}
            sx={{ display: { lg: 'none' }, minWidth: 0, color: colors.text, px: 1, fontSize: 18 }}
          >
            ☰
          </Button>
        ) : null}
        <Box>
          <Typography sx={{ fontSize: 11, letterSpacing: '0.08em', color: colors.textDim, fontWeight: 500 }}>
            PAGES / {title.toUpperCase()}
          </Typography>
          <Typography variant="h4" sx={{ fontSize: { xs: 22, md: 25 }, mt: 0.4 }}>
            {title}
          </Typography>
          <Typography sx={{ fontSize: 12.5, color: colors.textMuted, mt: 0.25 }}>{subtitle}</Typography>
        </Box>
      </Stack>

      <Stack direction="row" spacing={1.5} alignItems="center">
        <Box
          sx={{
            px: 2,
            py: 0.9,
            borderRadius: '8px',
            backgroundColor: '#fff',
            border: `1px solid ${colors.border}`,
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
