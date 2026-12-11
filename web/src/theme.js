import { createTheme, alpha } from '@mui/material/styles'

export const gradient = 'linear-gradient(135deg, #7C5CFF 0%, #22D3EE 100%)'

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#7C5CFF' },
    secondary: { main: '#22D3EE' },
    error: { main: '#F43F5E' },
    success: { main: '#22C55E' },
    background: { default: '#0B0D17', paper: '#12152A' },
    text: { primary: '#E7E9F5', secondary: '#9AA0BF' },
  },
  shape: { borderRadius: 14 },
  typography: {
    fontFamily: "'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    h4: { fontWeight: 800, letterSpacing: '-0.02em' },
    h6: { fontWeight: 700 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 12, padding: '10px 20px' },
        containedPrimary: {
          background: gradient,
          boxShadow: `0 8px 24px ${alpha('#7C5CFF', 0.35)}`,
          '&:hover': { filter: 'brightness(1.1)', boxShadow: `0 10px 28px ${alpha('#7C5CFF', 0.5)}` },
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: { backgroundColor: '#1E2240', fontSize: 12, borderRadius: 8 },
      },
    },
  },
})

export const glass = {
  backgroundColor: alpha('#12152A', 0.7),
  backdropFilter: 'blur(16px)',
  border: `1px solid ${alpha('#FFFFFF', 0.08)}`,
}

export default theme
