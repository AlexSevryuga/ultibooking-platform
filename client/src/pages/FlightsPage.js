import React, { useState } from 'react';
import { 
  Container, 
  Box, 
  Card, 
  CardContent,
  Button, 
  TextField, 
  Grid, 
  Chip,
  Typography,
  IconButton,
  useMediaQuery,
  useTheme,
  Paper,
  InputAdornment,
  Divider
} from '@mui/material';
import { 
  Search as SearchIcon,
  Flight as FlightIcon,
  FlightTakeoff as FlightTakeoffIcon,
  FlightLand as FlightLandIcon,
  Schedule as ScheduleIcon,
  FilterList as FilterIcon,
  Sort as SortIcon,
  Favorite as FavoriteIcon,
  FavoriteBorder as FavoriteBorderIcon
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const mockFlights = [
  {
    id: 1,
    airline: 'Аэрофлот',
    flightNumber: 'SU-1234',
    from: 'Москва (SVO)',
    to: 'Санкт-Петербург (LED)',
    departure: '10:30',
    arrival: '11:45',
    duration: '1ч 15м',
    price: 8500,
    stops: 0,
    aircraft: 'Boeing 737',
    class: 'Эконом'
  },
  {
    id: 2,
    airline: 'S7 Airlines',
    flightNumber: 'S7-5678',
    from: 'Москва (DME)',
    to: 'Сочи (AER)',
    departure: '14:20',
    arrival: '16:35',
    duration: '2ч 15м',
    price: 12500,
    stops: 0,
    aircraft: 'Airbus A320',
    class: 'Эконом'
  },
  {
    id: 3,
    airline: 'Уральские АЛ',
    flightNumber: 'U6-9012',
    from: 'Москва (VKO)',
    to: 'Екатеринбург (SVX)',
    departure: '08:15',
    arrival: '11:30',
    duration: '3ч 15м',
    price: 9800,
    stops: 1,
    aircraft: 'Boeing 737',
    class: 'Эконом'
  },
  {
    id: 4,
    airline: 'Red Wings',
    flightNumber: 'WZ-3456',
    from: 'Москва (SVO)',
    to: 'Казань (KZN)',
    departure: '12:45',
    arrival: '14:20',
    duration: '1ч 35м',
    price: 7200,
    stops: 0,
    aircraft: 'Sukhoi Superjet',
    class: 'Эконом'
  }
];

const FlightsPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [favorites, setFavorites] = useState([]);
  const [sortBy, setSortBy] = useState('price');
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();

  const handleFavorite = (flightId) => {
    setFavorites(prev => 
      prev.includes(flightId) 
        ? prev.filter(id => id !== flightId)
        : [...prev, flightId]
    );
  };

  const handleFlightClick = (flightId) => {
    navigate(`/flights/${flightId}`);
  };

  const filteredFlights = mockFlights.filter(flight =>
    flight.airline.toLowerCase().includes(searchQuery.toLowerCase()) ||
    flight.from.toLowerCase().includes(searchQuery.toLowerCase()) ||
    flight.to.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const sortedFlights = [...filteredFlights].sort((a, b) => {
    switch (sortBy) {
      case 'price':
        return a.price - b.price;
      case 'duration':
        return a.duration.localeCompare(b.duration);
      case 'departure':
        return a.departure.localeCompare(b.departure);
      default:
        return 0;
    }
  });

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <Box sx={{ mb: 4, textAlign: 'center' }}>
          <Typography
            variant="h3"
            component="h1"
            sx={{
              fontWeight: 700,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              mb: 2,
            }}
          >
            ✈️ Поиск авиабилетов
          </Typography>
          <Typography
            variant="h6"
            sx={{
              color: 'rgba(255, 255, 255, 0.8)',
              mb: 3,
            }}
          >
            Найдите лучшие цены на авиабилеты
          </Typography>
        </Box>

        {/* Search and Filters */}
        <Paper
          sx={{
            p: 3,
            mb: 4,
            background: 'rgba(255, 255, 255, 0.1)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            borderRadius: 3,
          }}
        >
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                placeholder="Поиск рейсов..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ color: 'rgba(255, 255, 255, 0.7)' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    color: 'white',
                    '& fieldset': {
                      borderColor: 'rgba(255, 255, 255, 0.3)',
                    },
                    '&:hover fieldset': {
                      borderColor: 'rgba(255, 255, 255, 0.5)',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: 'white',
                    },
                  },
                  '& .MuiInputLabel-root': {
                    color: 'rgba(255, 255, 255, 0.7)',
                  },
                  '& input::placeholder': {
                    color: 'rgba(255, 255, 255, 0.5)',
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<FilterIcon />}
                sx={{
                  borderColor: 'rgba(255, 255, 255, 0.3)',
                  color: 'white',
                  '&:hover': {
                    borderColor: 'white',
                    background: 'rgba(255, 255, 255, 0.1)',
                  },
                }}
              >
                Фильтры
              </Button>
            </Grid>
            <Grid item xs={12} md={3}>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<SortIcon />}
                onClick={() => setSortBy(sortBy === 'price' ? 'duration' : 'price')}
                sx={{
                  borderColor: 'rgba(255, 255, 255, 0.3)',
                  color: 'white',
                  '&:hover': {
                    borderColor: 'white',
                    background: 'rgba(255, 255, 255, 0.1)',
                  },
                }}
              >
                {sortBy === 'price' ? 'По цене' : 'По времени'}
              </Button>
            </Grid>
          </Grid>
        </Paper>

        {/* Flights List */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {sortedFlights.map((flight, index) => (
            <motion.div
              key={flight.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Card
                sx={{
                  background: 'rgba(255, 255, 255, 0.1)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  borderRadius: 3,
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: '0 12px 32px rgba(102, 126, 234, 0.2)',
                  },
                }}
                onClick={() => handleFlightClick(flight.id)}
              >
                <CardContent sx={{ p: 3 }}>
                  <Grid container spacing={2} alignItems="center">
                    {/* Airline Info */}
                    <Grid item xs={12} md={3}>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <FlightIcon sx={{ color: '#667eea', mr: 1 }} />
                        <Typography
                          variant="h6"
                          sx={{
                            fontWeight: 600,
                            color: 'white',
                            textShadow: '0 1px 2px rgba(0,0,0,0.5)',
                          }}
                        >
                          {flight.airline}
                        </Typography>
                      </Box>
                      <Typography
                        variant="body2"
                        sx={{ color: 'rgba(255, 255, 255, 0.7)' }}
                      >
                        {flight.flightNumber}
                      </Typography>
                    </Grid>

                    {/* Route */}
                    <Grid item xs={12} md={6}>
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Box sx={{ textAlign: 'center', flex: 1 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 1 }}>
                            <FlightTakeoffIcon sx={{ color: '#4CAF50', mr: 1 }} />
                            <Typography
                              variant="h6"
                              sx={{
                                fontWeight: 600,
                                color: 'white',
                                textShadow: '0 1px 2px rgba(0,0,0,0.5)',
                              }}
                            >
                              {flight.departure}
                            </Typography>
                          </Box>
                          <Typography
                            variant="body2"
                            sx={{ color: 'rgba(255, 255, 255, 0.8)' }}
                          >
                            {flight.from}
                          </Typography>
                        </Box>

                        <Box sx={{ display: 'flex', alignItems: 'center', mx: 2 }}>
                          <Box sx={{ 
                            width: 60, 
                            height: 2, 
                            background: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)',
                            position: 'relative',
                            '&::after': {
                              content: '""',
                              position: 'absolute',
                              right: -4,
                              top: -3,
                              width: 0,
                              height: 0,
                              borderLeft: '8px solid #764ba2',
                              borderTop: '4px solid transparent',
                              borderBottom: '4px solid transparent',
                            }
                          }} />
                        </Box>

                        <Box sx={{ textAlign: 'center', flex: 1 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 1 }}>
                            <Typography
                              variant="h6"
                              sx={{
                                fontWeight: 600,
                                color: 'white',
                                textShadow: '0 1px 2px rgba(0,0,0,0.5)',
                                mr: 1,
                              }}
                            >
                              {flight.arrival}
                            </Typography>
                            <FlightLandIcon sx={{ color: '#FF9800' }} />
                          </Box>
                          <Typography
                            variant="body2"
                            sx={{ color: 'rgba(255, 255, 255, 0.8)' }}
                          >
                            {flight.to}
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>

                    {/* Flight Details */}
                    <Grid item xs={12} md={2}>
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography
                          variant="body2"
                          sx={{ color: 'rgba(255, 255, 255, 0.7)', mb: 1 }}
                        >
                          <ScheduleIcon sx={{ fontSize: 16, mr: 0.5 }} />
                          {flight.duration}
                        </Typography>
                        <Chip
                          label={flight.stops === 0 ? 'Прямой' : `${flight.stops} пересадка`}
                          size="small"
                          sx={{
                            background: flight.stops === 0 ? '#4CAF50' : '#FF9800',
                            color: 'white',
                            fontSize: '0.7rem',
                          }}
                        />
                      </Box>
                    </Grid>

                    {/* Price and Actions */}
                    <Grid item xs={12} md={1}>
                      <Box sx={{ textAlign: 'right' }}>
                        <Typography
                          variant="h5"
                          sx={{
                            fontWeight: 700,
                            color: 'white',
                            textShadow: '0 1px 2px rgba(0,0,0,0.5)',
                            mb: 1,
                          }}
                        >
                          {flight.price} ₽
                        </Typography>
                        <IconButton
                          onClick={(e) => {
                            e.stopPropagation();
                            handleFavorite(flight.id);
                          }}
                          sx={{
                            color: favorites.includes(flight.id) ? '#e91e63' : 'rgba(255, 255, 255, 0.7)',
                            '&:hover': {
                              background: 'rgba(255, 255, 255, 0.1)',
                            },
                          }}
                        >
                          {favorites.includes(flight.id) ? <FavoriteIcon /> : <FavoriteBorderIcon />}
                        </IconButton>
                      </Box>
                    </Grid>
                  </Grid>

                  {/* Additional Info */}
                  <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
                    <Grid container spacing={2}>
                      <Grid item xs={6} md={3}>
                        <Typography
                          variant="body2"
                          sx={{ color: 'rgba(255, 255, 255, 0.7)' }}
                        >
                          Самолет: {flight.aircraft}
                        </Typography>
                      </Grid>
                      <Grid item xs={6} md={3}>
                        <Typography
                          variant="body2"
                          sx={{ color: 'rgba(255, 255, 255, 0.7)' }}
                        >
                          Класс: {flight.class}
                        </Typography>
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                          <Button
                            variant="contained"
                            size="small"
                            sx={{
                              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                              color: 'white',
                              fontWeight: 600,
                              textTransform: 'none',
                              '&:hover': {
                                background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                              },
                            }}
                          >
                            Выбрать
                          </Button>
                        </Box>
                      </Grid>
                    </Grid>
                  </Box>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </Box>

        {/* Load More Button */}
        <Box sx={{ textAlign: 'center', mt: 4 }}>
          <Button
            variant="contained"
            size="large"
            sx={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              px: 4,
              py: 1.5,
              borderRadius: 3,
              fontWeight: 600,
              textTransform: 'none',
              fontSize: '1.1rem',
              '&:hover': {
                background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                transform: 'translateY(-2px)',
              },
            }}
          >
            Загрузить еще
          </Button>
        </Box>
      </motion.div>
    </Container>
  );
};

export default FlightsPage; 