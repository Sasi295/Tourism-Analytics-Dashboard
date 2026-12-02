import { createTheme } from '@mui/material/styles'

// Flat accent colors — no gradients or glow anywhere in the UI.
export const accents = {
  primary: '#2563eb',
  info: '#0284c7',
  success: '#15803d',
  warning: '#b45309',
  neutral: '#475467',
}

export const colors = {
  background: '#f7f8fa',
  card: '#ffffff',
  border: '#e4e7ec',
  text: '#101828',
  textMuted: '#475467',
  textDim: '#667085',
  accent: accents.primary,
  cyan: accents.info,
  violet: accents.neutral,
  pink: accents.warning,
  green: accents.success,
  red: '#b42318',
}

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: accents.primary, contrastText: '#ffffff' },
    secondary: { main: accents.info },
    success: { main: accents.success },
    warning: { main: accents.warning },
    error: { main: colors.red },
    info: { main: accents.info },
    background: { default: colors.background, paper: colors.card },
    text: { primary: colors.text, secondary: colors.textMuted },
    divider: colors.border,
  },
  typography: {
    fontFamily: '"Poppins", "Segoe UI", system-ui, -apple-system, sans-serif',
    h1: { fontWeight: 600, letterSpacing: '-0.02em' },
    h2: { fontWeight: 600, letterSpacing: '-0.02em' },
    h3: { fontWeight: 600, letterSpacing: '-0.01em' },
    h4: { fontWeight: 600, letterSpacing: '-0.01em' },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 500 },
    caption: { color: colors.textDim },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          minHeight: '100vh',
          backgroundColor: colors.background,
          backgroundImage: 'none',
        },
        '*::-webkit-scrollbar': { width: 8, height: 8 },
        '*::-webkit-scrollbar-thumb': {
          backgroundColor: '#d0d5dd',
          borderRadius: 999,
        },
        '*::-webkit-scrollbar-track': { backgroundColor: 'transparent' },
      },
    },
    MuiPaper: {
      styleOverrides: { root: { backgroundImage: 'none', boxShadow: 'none' } },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { boxShadow: 'none' } },
    },
    MuiChip: {
      styleOverrides: { root: { fontWeight: 500 } },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: '#101828',
          fontSize: 12,
          boxShadow: 'none',
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: { borderBottom: `1px solid ${colors.border}` },
      },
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
