import { createTheme } from '@mui/material/styles'

// Brand-guideline palette. Sky blue stands in for the template's orange.
// Flat colors only — no gradients, blur or glow.
export const accents = {
  sky: '#38BDF8',
  primary: '#0EA5E9',
  info: '#0EA5E9',
  success: '#0F766E',
  warning: '#0EA5E9',
  neutral: '#57534E',
  ink: '#111110',
}

export const colors = {
  background: '#F7F5F1',
  card: '#FFFFFF',
  border: '#E4E0D8',
  rule: '#EAE5DC',
  text: '#111110',
  textMuted: '#57534E',
  textDim: '#79756C',
  accent: accents.primary,
  cyan: accents.primary,
  violet: accents.ink,
  pink: accents.sky,
  green: accents.success,
  red: '#B42318',
}

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: accents.sky, contrastText: accents.ink },
    secondary: { main: accents.primary, contrastText: '#FFFFFF' },
    success: { main: accents.success },
    warning: { main: accents.primary },
    error: { main: colors.red },
    info: { main: accents.primary },
    background: { default: colors.background, paper: colors.card },
    text: { primary: colors.text, secondary: colors.textMuted },
    divider: colors.border,
  },
  typography: {
    fontFamily: '"Inter", "Segoe UI", system-ui, -apple-system, sans-serif',
    h1: { fontWeight: 700, letterSpacing: '-0.035em' },
    h2: { fontWeight: 700, letterSpacing: '-0.035em' },
    h3: { fontWeight: 700, letterSpacing: '-0.03em' },
    h4: { fontWeight: 700, letterSpacing: '-0.03em' },
    h5: { fontWeight: 600, letterSpacing: '-0.02em' },
    h6: { fontWeight: 600, letterSpacing: '-0.02em' },
    button: { textTransform: 'none', fontWeight: 500 },
    caption: { color: colors.textDim },
  },
  shape: { borderRadius: 6 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          minHeight: '100vh',
          backgroundColor: colors.background,
          backgroundImage: 'none',
          WebkitFontSmoothing: 'antialiased',
          textRendering: 'optimizeLegibility',
        },
        '*::-webkit-scrollbar': { width: 8, height: 8 },
        '*::-webkit-scrollbar-thumb': { backgroundColor: '#D6D1C7', borderRadius: 999 },
        '*::-webkit-scrollbar-track': { backgroundColor: 'transparent' },
      },
    },
    MuiPaper: {
      styleOverrides: { root: { backgroundImage: 'none', boxShadow: 'none' } },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { boxShadow: 'none', borderRadius: 6 } },
    },
    MuiChip: {
      styleOverrides: { root: { fontWeight: 500, borderRadius: 6 } },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: { backgroundColor: accents.ink, fontSize: 12, boxShadow: 'none' },
      },
    },
    MuiTableCell: {
      styleOverrides: { root: { borderBottom: `1px solid ${colors.rule}` } },
    },
    MuiSlider: {
      styleOverrides: {
        root: { color: accents.primary },
        thumb: { boxShadow: 'none' },
      },
    },
  },
})

export default theme
