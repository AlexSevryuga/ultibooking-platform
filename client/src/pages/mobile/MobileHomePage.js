import React, { useState } from 'react';
import { 
  Container, 
  Box, 
  Card, 
  CardContent,
  Button, 
  TextField,
  Typography,
  Grid,
  Chip,
  IconButton,
  SwipeableDrawer,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  useMediaQuery,
  useTheme
} from '@mui/material';
import { 
  Search as SearchIcon,
  LocationOn as LocationIcon,
  CalendarToday as CalendarIcon,
  Person as PersonIcon,
  Hotel as HotelIcon,
  Flight as FlightIcon,
  LocalOffer as OfferIcon,
  Star as StarIcon,
  Favorite as FavoriteIcon,
  Share as ShareIcon,
  Menu as MenuIcon,
  Close as CloseIcon,
  TrendingUp as TrendingIcon,
  Nature as EcoIcon,
  Payment as PaymentIcon
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const MobileHomePage = () => {
  const [searchDrawerOpen, setSearchDrawerOpen] = useState(false);
  const [searchData, setSearchData] = useState({
    destination: '',
    checkIn: '',
    checkOut: '',
    guests: 1
  });
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();

  const handleSearch = () => {
    setSearchDrawerOpen(false);
    navigate('/search');
  };

  const popularDestinations = [
    { name: 'Сочи', image: '🏖️', rating: 4.8, price: 'от 5,000 ₽' },
    { name: 'Санкт-Петербург', image: '🏛️', rating: 4.7, price: 'от 3,500 ₽' },
    { name: 'Казань', image: '🕌', rating: 4.6, price: 'от 2,800 ₽' },
    { name: 'Калининград', image: '🏰', rating: 4.5, price: 'от 4,200 ₽' },
  ];

  const quickActions = [
    { title: 'Отели', icon: <HotelIcon />, color: '#667eea', path: '/hotels' },
    { title: 'Авиабилеты', icon: <FlightIcon />, color: '#4ecdc4', path: '/flights' },
    { title: 'Акции', icon: <OfferIcon />, color: '#ff6b6b', path: '/offers' },
    { title: 'Эко-туризм', icon: <EcoIcon />, color: '#51cf66', path: '/eco' },
  ];

  const featuredHotels = [
    {
      id: 1,
      name: 'Эко-отель в Сочи',
      location: 'Сочи, Краснодарский край',
      rating: 4.9,
      reviews: 156,
      price: 8500,
      image: '🏖️',
      features: ['Бассейн', 'Wi-Fi', 'Спа']
    },
    {
      id: 2,
      name: 'Уютная дача в горах',
      location: 'Алтай, Республика Алтай',
      rating: 4.8,
      reviews: 203,
      price: 5500,
      image: '🏔️',
      features: ['Баня', 'Мангал', 'Тишина']
    },
    {
      id: 3,
      name: 'Современные апартаменты',
      location: 'Москва, Центр',
      rating: 4.7,
      reviews: 89,
      price: 12000,
      image: '🏢',
      features: ['Центр', 'Wi-Fi', 'Кухня']
    }
  ];

  return (
    <Box sx={{ pb: 8 }}> {/* Отступ для нижней навигации */}
      {/* Hero Section */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          pt: 4,
          pb: 6,
          px: 2,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <Typography 
            variant="h4" 
            sx={{ 
              fontWeight: 700,
              mb: 1,
              textAlign: 'center',
            }}
          >
            Путешествуйте с ИИ
          </Typography>
          <Typography 
            variant="body1" 
            sx={{ 
              textAlign: 'center',
              mb: 4,
              opacity: 0.9,
            }}
          >
            Умный поиск отелей и авиабилетов
          </Typography>

          {/* Search Button */}
          <Button
            fullWidth
            variant="contained"
            onClick={() => setSearchDrawerOpen(true)}
            startIcon={<SearchIcon />}
            sx={{
              background: 'rgba(255, 255, 255, 0.2)',
              color: 'white',
              py: 2,
              borderRadius: 3,
              fontWeight: 600,
              textTransform: 'none',
              fontSize: '1.1rem',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              '&:hover': {
                background: 'rgba(255, 255, 255, 0.3)',
              },
            }}
          >
            Найти отель или авиабилет
          </Button>
        </motion.div>
      </Box>

      {/* Quick Actions */}
      <Container maxWidth="sm" sx={{ py: 3 }}>
        <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, color: 'white' }}>
          Быстрые действия
        </Typography>
        <Grid container spacing={2}>
          {quickActions.map((action, index) => (
            <Grid item xs={6} key={action.title}>
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card
                  onClick={() => navigate(action.path)}
                  sx={{
                    background: 'rgba(255, 255, 255, 0.15)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    borderRadius: 3,
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    textAlign: 'center',
                    p: 2,
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: '0 8px 24px rgba(102, 126, 234, 0.2)',
                    },
                  }}
                >
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: '50%',
                      background: action.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mx: 'auto',
                      mb: 1,
                    }}
                  >
                    {React.cloneElement(action.icon, { sx: { color: 'white', fontSize: 24 } })}
                  </Box>
                  <Typography sx={{ color: 'white', fontWeight: 600, fontSize: '0.9rem' }}>
                    {action.title}
                  </Typography>
                </Card>
              </motion.div>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Popular Destinations */}
      <Container maxWidth="sm" sx={{ py: 3 }}>
        <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, color: 'white' }}>
          Популярные направления
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, overflowX: 'auto', pb: 1 }}>
          {popularDestinations.map((destination, index) => (
            <motion.div
              key={destination.name}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Card
                onClick={() => navigate(`/search?q=${destination.name}`)}
                sx={{
                  minWidth: 140,
                  background: 'rgba(255, 255, 255, 0.15)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  borderRadius: 3,
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: '0 8px 24px rgba(102, 126, 234, 0.2)',
                  },
                }}
              >
                <Box
                  sx={{
                    height: 80,
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '2rem',
                    borderRadius: '12px 12px 0 0',
                  }}
                >
                  {destination.image}
                </Box>
                <CardContent sx={{ p: 2 }}>
                  <Typography sx={{ color: 'white', fontWeight: 600, mb: 0.5 }}>
                    {destination.name}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
                    <StarIcon sx={{ color: '#ffd700', fontSize: 16, mr: 0.5 }} />
                    <Typography sx={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '0.8rem' }}>
                      {destination.rating}
                    </Typography>
                  </Box>
                  <Typography sx={{ color: 'white', fontWeight: 600, fontSize: '0.9rem' }}>
                    {destination.price}
                  </Typography>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </Box>
      </Container>

      {/* Featured Hotels */}
      <Container maxWidth="sm" sx={{ py: 3 }}>
        <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, color: 'white' }}>
          Рекомендуемые отели
        </Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {featuredHotels.map((hotel, index) => (
            <motion.div
              key={hotel.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Card
                onClick={() => navigate(`/search?q=${hotel.name}`)}
                sx={{
                  background: 'rgba(255, 255, 255, 0.15)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  borderRadius: 3,
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  overflow: 'hidden',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: '0 8px 24px rgba(102, 126, 234, 0.2)',
                  },
                }}
              >
                <Box sx={{ display: 'flex' }}>
                  <Box
                    sx={{
                      width: 100,
                      height: 100,
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '2rem',
                    }}
                  >
                    {hotel.image}
                  </Box>
                  <Box sx={{ flex: 1, p: 2 }}>
                    <Typography sx={{ color: 'white', fontWeight: 600, mb: 0.5 }}>
                      {hotel.name}
                    </Typography>
                    <Typography sx={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '0.8rem', mb: 1 }}>
                      {hotel.location}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <StarIcon sx={{ color: '#ffd700', fontSize: 16, mr: 0.5 }} />
                      <Typography sx={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '0.8rem', mr: 1 }}>
                        {hotel.rating}
                      </Typography>
                      <Typography sx={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '0.8rem' }}>
                        ({hotel.reviews} отзывов)
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 1 }}>
                      {hotel.features.slice(0, 2).map((feature, featureIndex) => (
                        <Chip
                          key={featureIndex}
                          label={feature}
                          size="small"
                          sx={{
                            background: 'rgba(255, 255, 255, 0.2)',
                            color: 'white',
                            fontSize: '0.7rem',
                            height: 20,
                          }}
                        />
                      ))}
                    </Box>
                    <Typography sx={{ color: 'white', fontWeight: 700, fontSize: '1.1rem' }}>
                      от {hotel.price.toLocaleString()} ₽
                    </Typography>
                  </Box>
                </Box>
              </Card>
            </motion.div>
          ))}
        </Box>
      </Container>

      {/* Search Drawer */}
      <SwipeableDrawer
        anchor="bottom"
        open={searchDrawerOpen}
        onClose={() => setSearchDrawerOpen(false)}
        onOpen={() => setSearchDrawerOpen(true)}
        sx={{
          '& .MuiDrawer-paper': {
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(10px)',
          },
        }}
      >
        <Box sx={{ p: 3, pb: 6 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Поиск
            </Typography>
            <IconButton onClick={() => setSearchDrawerOpen(false)}>
              <CloseIcon />
            </IconButton>
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              fullWidth
              label="Куда едете?"
              value={searchData.destination}
              onChange={(e) => setSearchData({ ...searchData, destination: e.target.value })}
              InputProps={{
                startAdornment: <LocationIcon sx={{ mr: 1, color: 'text.secondary' }} />,
              }}
            />
            <TextField
              fullWidth
              label="Дата заезда"
              type="date"
              value={searchData.checkIn}
              onChange={(e) => setSearchData({ ...searchData, checkIn: e.target.value })}
              InputProps={{
                startAdornment: <CalendarIcon sx={{ mr: 1, color: 'text.secondary' }} />,
              }}
            />
            <TextField
              fullWidth
              label="Дата выезда"
              type="date"
              value={searchData.checkOut}
              onChange={(e) => setSearchData({ ...searchData, checkOut: e.target.value })}
              InputProps={{
                startAdornment: <CalendarIcon sx={{ mr: 1, color: 'text.secondary' }} />,
              }}
            />
            <TextField
              fullWidth
              label="Количество гостей"
              type="number"
              value={searchData.guests}
              onChange={(e) => setSearchData({ ...searchData, guests: e.target.value })}
              InputProps={{
                startAdornment: <PersonIcon sx={{ mr: 1, color: 'text.secondary' }} />,
              }}
            />
          </Box>

          <Button
            fullWidth
            variant="contained"
            onClick={handleSearch}
            sx={{
              mt: 3,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              py: 1.5,
              borderRadius: 3,
              fontWeight: 600,
              textTransform: 'none',
              fontSize: '1.1rem',
              '&:hover': {
                background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
              },
            }}
          >
            Найти
          </Button>
        </Box>
      </SwipeableDrawer>
    </Box>
  );
};

export default MobileHomePage; 