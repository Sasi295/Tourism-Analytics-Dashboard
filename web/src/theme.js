import { createTheme } from '@mui/material/styles'

// Vision UI Dashboard palette and typography, applied as an MUI dark theme.
export const gradients = {
  primary: 'linear-gradient(310deg, #7928CA 0%, #FF0080 100%)',
  info: 'linear-gradient(310deg, #2152FF 0%, #21D4FD 100%)',
  success: 'linear-gradient(310deg, #17AD37 0%, #98EC2D 100%)',
  warning: 'linear-gradient(310deg, #F53939 0%, #FB8C00 100%)',
  dark: 'linear-gradient(310deg, #141727 0%, #3A416F 100%)',
}

export const colors = {
  background: '#0b1437',
  card: 'rgba(17, 25, 55, 0.72)',
  border: 'rgba(255, 255, 255, 0.14)',
  text: '#ffffff',
  textMuted: 'rgba(255, 255, 255, 0.68)',
  textDim: 'rgba(255, 255, 255, 0.45)',
  cyan: '#21D4FD',
  violet: '#7928CA',
  pink: '#FF0080',
  green: '#98EC2D',
  red: '#F53939',
}

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#7928CA', light: '#b06bff', contrastText: '#fff' },
    secondary: { main: '#21D4FD' },
    success: { main: '#41d16b' },
    warning: { main: '#fbb140' },
    error: { main: '#ff5d6c' },
    info: { main: '#4c8dff' },
    background: { default: colors.background, paper: 'rgba(17, 25, 55, 0.9)' },
    text: { primary: colors.text, secondary: colors.textMuted },
    divider: 'rgba(255, 255, 255, 0.12)',
  },
  typography: {
    fontFamily: '"Poppins", "Segoe UI", system-ui, -apple-system, sans-serif',
    h1: { fontWeight: 700, letterSpacing: '-0.02em' },
    h2: { fontWeight: 700, letterSpacing: '-0.02em' },
    h3: { fontWeight: 600, letterSpacing: '-0.01em' },
    h4: { fontWeight: 600, letterSpacing: '-0.01em' },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600 },
    caption: { color: colors.textDim },
  },
  shape: { borderRadius: 16 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          minHeight: '100vh',
          backgroundColor: colors.background,
          backgroundImage: [
            'radial-gradient(circle at 12% -10%, rgba(121, 40, 202, 0.55) 0%, rgba(11, 20, 55, 0) 42%)',
            'radial-gradient(circle at 92% 0%, rgba(33, 212, 253, 0.28) 0%, rgba(11, 20, 55, 0) 38%)',
            'radial-gradient(circle at 50% 110%, rgba(255, 0, 128, 0.22) 0%, rgba(11, 20, 55, 0) 48%)',
          ].join(','),
          backgroundAttachment: 'fixed',
        },
        '*::-webkit-scrollbar': { width: 8, height: 8 },
        '*::-webkit-scrollbar-thumb': {
          backgroundColor: 'rgba(255,255,255,0.18)',
          borderRadius: 999,
        },
        '*::-webkit-scrollbar-track': { backgroundColor: 'transparent' },
      },
    },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: 'rgba(15, 23, 42, 0.95)',
          border: '1px solid rgba(255,255,255,0.12)',
          fontSize: 12,
        },
      },
    },
    MuiChip: { styleOverrides: { root: { fontWeight: 500 } } },
    MuiTableCell: {
      styleOverrides: {
        root: { borderBottom: '1px solid rgba(255,255,255,0.07)' },
      },
    },
  },
})

export default theme
