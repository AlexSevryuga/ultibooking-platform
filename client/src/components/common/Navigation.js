import React, { useState } from 'react';
import { 
  AppBar, 
  Toolbar, 
  Typography, 
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Box,
  useMediaQuery,
  useTheme,
  Button,
  Avatar,
  Menu,
  MenuItem,
  Chip,
  Badge
} from '@mui/material';
import { 
  Hotel as HotelIcon,
  Menu as MenuIcon,
  Close as CloseIcon,
  AccountCircle as AccountIcon,
  Favorite as FavoriteIcon,
  Notifications as NotificationsIcon,
  Settings as SettingsIcon,
  Logout as LogoutIcon,
  Search as SearchIcon,
  Flight as FlightIcon,
  Explore as ExploreIcon,
  Payment as PaymentIcon,
  Nature as EcoIcon,
  Home as HomeIcon,
  TrendingUp as TrendingIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

const Navigation = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuAnchor, setUserMenuAnchor] = useState(null);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();

  const handleMobileMenuToggle = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const handleUserMenuOpen = (event) => {
    setUserMenuAnchor(event.currentTarget);
  };

  const handleUserMenuClose = () => {
    setUserMenuAnchor(null);
  };

  const handleNavigation = (path) => {
    navigate(path);
    setMobileMenuOpen(false);
    handleUserMenuClose();
  };

  const menuItems = [
    { text: '🏠 Главная', icon: <HomeIcon />, path: '/' },
    { text: '🏨 Отели', icon: <HotelIcon />, path: '/hotels' },
    { text: '✈️ Авиабилеты', icon: <FlightIcon />, path: '/flights' },
    { text: '🎭 Экскурсии', icon: <ExploreIcon />, path: '/tours' },
    { text: '💎 Крипто-платежи', icon: <PaymentIcon />, path: '/crypto' },
    { text: '🌱 Эко-туризм', icon: <EcoIcon />, path: '/eco' },
  ];

  const userMenuItems = [
    { text: 'Профиль', icon: <AccountIcon />, path: '/profile' },
    { text: 'Избранное', icon: <FavoriteIcon />, path: '/favorites' },
    { text: 'Уведомления', icon: <NotificationsIcon />, path: '/notifications' },
    { text: 'Настройки', icon: <SettingsIcon />, path: '/settings' },
    { text: 'Выйти', icon: <LogoutIcon />, path: '/logout' },
  ];

  // Обработка выхода из системы
  const handleLogout = () => {
    logout();
    navigate('/');
    handleUserMenuClose();
  };

  return (
    <>
      <AppBar 
        position="static" 
        elevation={0}
        sx={{
          background: 'rgba(255, 255, 255, 0.1)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.2)',
        }}
      >
        <Toolbar sx={{ px: { xs: 2, md: 4 } }}>
          {/* Logo */}
          <Box 
            sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              cursor: 'pointer',
              mr: 3
            }}
            onClick={() => handleNavigation('/')}
          >
            <Box
              sx={{
                width: 40,
                height: 40,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderRadius: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mr: 1,
              }}
            >
              <Typography
                sx={{
                  fontWeight: 700,
                  fontSize: '1.2rem',
                  background: 'linear-gradient(135deg, #ffffff 0%, #f0f0f0 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  textShadow: '0 1px 2px rgba(0,0,0,0.3)',
                }}
              >
                U
              </Typography>
            </Box>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                fontSize: '1.3rem',
                background: 'linear-gradient(135deg, #ffffff 0%, #f0f0f0 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                textShadow: '0 1px 2px rgba(0,0,0,0.3)',
              }}
            >
              UltiBooking
            </Typography>
          </Box>

          {/* Desktop Navigation */}
          {!isMobile && (
            <Box sx={{ display: 'flex', gap: 1, flex: 1 }}>
              {menuItems.map((item) => (
                <Button
                  key={item.text}
                  onClick={() => handleNavigation(item.path)}
                  sx={{
                    color: 'white',
                    fontWeight: 500,
                    textTransform: 'none',
                    px: 2,
                    py: 1,
                    borderRadius: 2,
                    '&:hover': {
                      background: 'rgba(255, 255, 255, 0.1)',
                    },
                  }}
                >
                  {item.text}
                </Button>
              ))}
            </Box>
          )}

          {/* Crypto Payments Chip */}
          <Chip
            label="💎 Crypto"
            size="small"
            sx={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              fontWeight: 600,
              mr: 2,
              cursor: 'pointer',
            }}
            onClick={() => handleNavigation('/crypto')}
          />

          {/* Search Icon */}
          <IconButton
            onClick={() => handleNavigation('/search')}
            sx={{
              color: 'white',
              background: 'rgba(255, 255, 255, 0.1)',
              mr: 2,
              '&:hover': {
                background: 'rgba(255, 255, 255, 0.2)',
              },
            }}
          >
            <SearchIcon />
          </IconButton>

          {/* Auth/User Section */}
          {isAuthenticated ? (
            <>
              {/* Notifications */}
              <IconButton
                onClick={() => handleNavigation('/notifications')}
                sx={{
                  color: 'white',
                  background: 'rgba(255, 255, 255, 0.1)',
                  mr: 2,
                  '&:hover': {
                    background: 'rgba(255, 255, 255, 0.2)',
                  },
                }}
              >
                <Badge badgeContent={3} color="error">
                  <NotificationsIcon />
                </Badge>
              </IconButton>

              {/* User Menu */}
              <IconButton
                onClick={handleUserMenuOpen}
                sx={{
                  color: 'white',
                  background: 'rgba(255, 255, 255, 0.1)',
                  '&:hover': {
                    background: 'rgba(255, 255, 255, 0.2)',
                  },
                }}
              >
                <Avatar sx={{ width: 32, height: 32, fontSize: '0.9rem' }}>
                  АП
                </Avatar>
              </IconButton>
            </>
          ) : (
            <Button
              variant="outlined"
              onClick={() => handleNavigation('/auth')}
              startIcon={<AccountIcon />}
              sx={{
                borderColor: 'rgba(255, 255, 255, 0.5)',
                color: 'white',
                fontWeight: 600,
                textTransform: 'none',
                px: 3,
                py: 1,
                borderRadius: 3,
                '&:hover': {
                  borderColor: 'white',
                  background: 'rgba(255, 255, 255, 0.1)',
                },
              }}
            >
              Войти
            </Button>
          )}

          {/* Mobile Menu Button */}
          {isMobile && (
            <IconButton
              onClick={handleMobileMenuToggle}
              sx={{ color: 'white', ml: 1 }}
            >
              <MenuIcon />
            </IconButton>
          )}
        </Toolbar>
      </AppBar>

      {/* Mobile Menu Drawer */}
      <Drawer
        anchor="right"
        open={mobileMenuOpen}
        onClose={handleMobileMenuToggle}
        PaperProps={{
          sx: {
            width: 280,
            background: 'rgba(255, 255, 255, 0.95)',
            borderLeft: '1px solid rgba(255, 255, 255, 0.2)',
          },
        }}
      >
        <Box sx={{ p: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 700, color: 'white', textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}>
              Меню
            </Typography>
            <IconButton onClick={handleMobileMenuToggle} sx={{ color: 'white' }}>
              <CloseIcon />
            </IconButton>
          </Box>
          
          <List>
            {menuItems.map((item) => (
              <ListItem
                key={item.text}
                button
                onClick={() => handleNavigation(item.path)}
                sx={{
                  borderRadius: 2,
                  mb: 1,
                  color: 'white',
                  '&:hover': {
                    background: 'rgba(255, 255, 255, 0.2)',
                  },
                }}
              >
                <ListItemIcon sx={{ color: 'white', minWidth: 40 }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText 
                  primary={item.text} 
                  primaryTypographyProps={{
                    sx: { fontWeight: 600, color: 'white', textShadow: '0 1px 2px rgba(0,0,0,0.5)' }
                  }}
                />
              </ListItem>
            ))}
          </List>
          
          <Box sx={{ mt: 3, pt: 3, borderTop: '1px solid rgba(0,0,0,0.1)' }}>
            <Button
              variant="contained"
              fullWidth
              onClick={handleUserMenuOpen}
              startIcon={<AccountIcon />}
              sx={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                fontWeight: 600,
                textTransform: 'none',
                py: 1.5,
                borderRadius: 3,
                '&:hover': {
                  background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                  transform: 'translateY(-2px)',
                },
              }}
            >
              Войти в аккаунт
            </Button>
          </Box>
        </Box>
      </Drawer>

      {/* User Menu */}
      <Menu
        anchorEl={userMenuAnchor}
        open={Boolean(userMenuAnchor)}
        onClose={handleUserMenuClose}
        PaperProps={{
          sx: {
            background: 'rgba(255, 255, 255, 0.95)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            borderRadius: 3,
            boxShadow: '0 8px 32px rgba(102, 126, 234, 0.1)',
            mt: 1,
          },
        }}
      >
        {userMenuItems.map((item) => (
          <MenuItem
            key={item.text}
            onClick={() => item.text === 'Выйти' ? handleLogout() : handleNavigation(item.path)}
            sx={{
              px: 3,
              py: 1.5,
              color: '#1f2937',
              '&:hover': {
                background: 'rgba(102, 126, 234, 0.1)',
              },
            }}
          >
            <ListItemIcon sx={{ color: '#667eea', minWidth: 36 }}>
              {item.icon}
            </ListItemIcon>
            <Typography sx={{ fontWeight: 600, color: '#1f2937' }}>
              {item.text}
            </Typography>
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};

export default Navigation; 