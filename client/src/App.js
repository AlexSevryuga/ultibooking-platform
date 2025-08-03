import React from 'react';
import { 
  Box, 
  ThemeProvider,
  createTheme,
  CssBaseline,
  useMediaQuery,
  useTheme
} from '@mui/material';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navigation from './components/common/Navigation';
import MobileNavigation from './components/mobile/MobileNavigation';
import HomePage from './pages/HomePage';
import SearchPage from './pages/SearchPage';
import CryptoPaymentPage from './pages/CryptoPaymentPage';
import ProfilePage from './pages/ProfilePage';
import FavoritesPage from './pages/FavoritesPage';
import AuthPage from './pages/AuthPage';
import NotificationsPage from './pages/NotificationsPage';
import HotelsPage from './pages/HotelsPage';
import FlightsPage from './pages/FlightsPage';
import ToursPage from './pages/ToursPage';
import EcoPage from './pages/EcoPage';
import { AuthProvider } from './hooks/useAuth';

// AI Market inspired theme with modern glassmorphism and gradients
const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#667eea',
    },
    secondary: {
      main: '#764ba2',
    },
    background: {
      default: '#0a0a0a',
      paper: 'rgba(255, 255, 255, 0.1)',
    },
    text: {
      primary: '#ffffff',
      secondary: 'rgba(255, 255, 255, 0.7)',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontWeight: 700,
      fontSize: '3rem',
      color: 'white',
      textShadow: '0 1px 2px rgba(0,0,0,0.5)',
    },
    h2: {
      fontWeight: 700,
      fontSize: '2.5rem',
      color: 'white',
      textShadow: '0 1px 2px rgba(0,0,0,0.5)',
    },
    h3: {
      fontWeight: 600,
      color: 'white',
      textShadow: '0 1px 2px rgba(0,0,0,0.5)',
    },
    h6: {
      fontWeight: 600,
      color: 'white',
      textShadow: '0 1px 2px rgba(0,0,0,0.5)',
    },
    body1: {
      color: 'rgba(255, 255, 255, 0.9)',
      textShadow: '0 1px 2px rgba(0,0,0,0.5)',
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0 4px 16px rgba(102, 126, 234, 0.3)',
          padding: '12px 24px',
          fontSize: '1rem',
          fontWeight: 600,
          textTransform: 'none',
          transition: 'all 0.3s ease',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: '0 8px 24px rgba(102, 126, 234, 0.4)',
          },
        },
        outlined: {
          borderColor: 'rgba(255, 255, 255, 0.3)',
          color: 'white',
          '&:hover': {
            borderColor: 'white',
            background: 'rgba(255, 255, 255, 0.1)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          background: 'rgba(255, 255, 255, 0.15)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          borderRadius: 16,
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
          transition: 'all 0.3s ease',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: '0 16px 48px rgba(102, 126, 234, 0.2)',
          },
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: 'rgba(255, 255, 255, 0.1)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            background: 'rgba(255, 255, 255, 0.1)',
            borderRadius: 12,
            borderWidth: 1,
            borderColor: 'rgba(255, 255, 255, 0.2)',
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.1)',
            '&:hover': {
              borderColor: 'rgba(255, 255, 255, 0.4)',
            },
            '&.Mui-focused': {
              borderColor: '#667eea',
            },
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          background: 'rgba(255, 255, 255, 0.1)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
        },
      },
    },
  },
});

function App() {
  const themeInstance = useTheme();
  const isMobile = useMediaQuery(themeInstance.breakpoints.down('md'));

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <Router>
          <Box
            sx={{
              minHeight: '100vh',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              position: 'relative',
              '&::before': {
                content: '""',
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'radial-gradient(circle at 20% 80%, rgba(120, 119, 198, 0.3) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(255, 119, 198, 0.3) 0%, transparent 50%), radial-gradient(circle at 40% 40%, rgba(120, 219, 255, 0.3) 0%, transparent 50%)',
                pointerEvents: 'none',
              },
            }}
          >
            {/* Desktop Navigation */}
            {!isMobile && <Navigation />}

            <Box sx={{ position: 'relative', zIndex: 1 }}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/search" element={<SearchPage />} />
                <Route path="/crypto" element={<CryptoPaymentPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/favorites" element={<FavoritesPage />} />
                <Route path="/auth" element={<AuthPage />} />
                <Route path="/notifications" element={<NotificationsPage />} />
                <Route path="/hotels" element={<HotelsPage />} />
                <Route path="/flights" element={<FlightsPage />} />
                <Route path="/tours" element={<ToursPage />} />
                <Route path="/eco" element={<EcoPage />} />
                <Route path="*" element={<HomePage />} />
              </Routes>
            </Box>

            {/* Mobile Navigation */}
            {isMobile && <MobileNavigation />}
          </Box>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;

