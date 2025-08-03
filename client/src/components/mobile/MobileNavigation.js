import React, { useState } from 'react';
import { 
  BottomNavigation,
  BottomNavigationAction,
  Paper,
  Badge,
  Box,
  Fab,
  SpeedDial,
  SpeedDialAction,
  SpeedDialIcon
} from '@mui/material';
import { 
  Home as HomeIcon,
  Search as SearchIcon,
  Favorite as FavoriteIcon,
  Person as PersonIcon,
  Notifications as NotificationsIcon,
  Hotel as HotelIcon,
  Flight as FlightIcon,
  Payment as PaymentIcon,
  Add as AddIcon
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';

const MobileNavigation = () => {
  const [value, setValue] = useState(0);
  const [speedDialOpen, setSpeedDialOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Определяем активную вкладку на основе текущего пути
  const getActiveTab = () => {
    switch (location.pathname) {
      case '/':
        return 0;
      case '/search':
        return 1;
      case '/favorites':
        return 2;
      case '/profile':
        return 3;
      default:
        return 0;
    }
  };

  const handleChange = (event, newValue) => {
    setValue(newValue);
    switch (newValue) {
      case 0:
        navigate('/');
        break;
      case 1:
        navigate('/search');
        break;
      case 2:
        navigate('/favorites');
        break;
      case 3:
        navigate('/profile');
        break;
      default:
        break;
    }
  };

  const speedDialActions = [
    { icon: <HotelIcon />, name: 'Отели', action: () => navigate('/hotels') },
    { icon: <FlightIcon />, name: 'Авиабилеты', action: () => navigate('/flights') },
    { icon: <PaymentIcon />, name: 'Крипто', action: () => navigate('/crypto') },
  ];

  return (
    <>
      {/* Speed Dial для быстрых действий */}
      <SpeedDial
        ariaLabel="Быстрые действия"
        sx={{
          position: 'fixed',
          bottom: 80,
          right: 16,
          zIndex: 1000,
        }}
        icon={<SpeedDialIcon />}
        open={speedDialOpen}
        onOpen={() => setSpeedDialOpen(true)}
        onClose={() => setSpeedDialOpen(false)}
        FabProps={{
          sx: {
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            '&:hover': {
              background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
            },
          },
        }}
      >
        {speedDialActions.map((action) => (
          <SpeedDialAction
            key={action.name}
            icon={action.icon}
            tooltipTitle={action.name}
            onClick={() => {
              action.action();
              setSpeedDialOpen(false);
            }}
            sx={{
              background: 'rgba(255, 255, 255, 0.9)',
              '&:hover': {
                background: 'white',
              },
            }}
          />
        ))}
      </SpeedDial>

      {/* Нижняя навигация */}
      <Paper
        sx={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 1000,
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(10px)',
          borderTop: '1px solid rgba(0, 0, 0, 0.1)',
        }}
        elevation={8}
      >
        <BottomNavigation
          value={getActiveTab()}
          onChange={handleChange}
          showLabels
          sx={{
            '& .MuiBottomNavigationAction-root': {
              minWidth: 'auto',
              padding: '6px 12px 8px',
              '&.Mui-selected': {
                color: '#667eea',
              },
            },
            '& .MuiBottomNavigationAction-label': {
              fontSize: '0.75rem',
              fontWeight: 500,
            },
          }}
        >
          <BottomNavigationAction
            label="Главная"
            icon={<HomeIcon />}
            sx={{
              '&.Mui-selected': {
                color: '#667eea',
              },
            }}
          />
          <BottomNavigationAction
            label="Поиск"
            icon={<SearchIcon />}
            sx={{
              '&.Mui-selected': {
                color: '#667eea',
              },
            }}
          />
          <BottomNavigationAction
            label="Избранное"
            icon={
              <Badge badgeContent={2} color="error" max={99}>
                <FavoriteIcon />
              </Badge>
            }
            sx={{
              '&.Mui-selected': {
                color: '#667eea',
              },
            }}
          />
          <BottomNavigationAction
            label="Профиль"
            icon={
              <Badge badgeContent={3} color="error" max={99}>
                <PersonIcon />
              </Badge>
            }
            sx={{
              '&.Mui-selected': {
                color: '#667eea',
              },
            }}
          />
        </BottomNavigation>
      </Paper>
    </>
  );
};

export default MobileNavigation;
