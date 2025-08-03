import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Grid,
  Chip,
  CircularProgress,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  useMediaQuery,
  useTheme
} from '@mui/material';
import {
  Flight as FlightIcon,
  Search as SearchIcon,
  LocationOn as LocationIcon,
  CalendarToday as CalendarIcon,
  Person as PersonIcon
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { travelAPI } from '../../services/api';

const FlightSearch = () => {
  const [searchData, setSearchData] = useState({
    origin: '',
    destination: '',
    departureDate: '',
    returnDate: '',
    passengers: 1,
    cabinClass: 'economy'
  });

  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [places, setPlaces] = useState({ origin: [], destination: [] });
  const [searchingPlaces, setSearchingPlaces] = useState({ origin: false, destination: false });

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const cabinClasses = [
    { value: 'economy', label: 'Эконом' },
    { value: 'premium_economy', label: 'Премиум эконом' },
    { value: 'business', label: 'Бизнес' },
    { value: 'first', label: 'Первый класс' }
  ];

  // Поиск мест для автодополнения
  const searchPlaces = async (query, type) => {
    if (query.length < 2) return;

    setSearchingPlaces(prev => ({ ...prev, [type]: true }));
    
    try {
      const response = await travelAPI.searchFlightPlaces(query);
      if (response.success) {
        setPlaces(prev => ({
          ...prev,
          [type]: response.data.places || []
        }));
      }
    } catch (error) {
      console.error('Error searching places:', error);
    } finally {
      setSearchingPlaces(prev => ({ ...prev, [type]: false }));
    }
  };

  // Поиск авиабилетов
  const handleSearch = async () => {
    if (!searchData.origin || !searchData.destination || !searchData.departureDate) {
      setError('Пожалуйста, заполните все обязательные поля');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await travelAPI.searchFlights(
        searchData.origin,
        searchData.destination,
        searchData.departureDate,
        searchData.returnDate
      );

      if (response.success) {
        setFlights(response.data.itineraries || []);
      } else {
        setError('Ошибка поиска авиабилетов');
      }
    } catch (error) {
      console.error('Flight search error:', error);
      setError('Ошибка поиска авиабилетов');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setSearchData(prev => ({ ...prev, [field]: value }));
    
    // Автодополнение для полей места
    if ((field === 'origin' || field === 'destination') && value.length >= 2) {
      searchPlaces(value, field);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB'
    }).format(price);
  };

  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}ч ${mins}м`;
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <FlightIcon sx={{ fontSize: 32, color: '#667eea', mr: 2 }} />
          <Typography
            variant="h4"
            sx={{
              fontWeight: 700,
              color: 'white',
              textShadow: '0 1px 2px rgba(0,0,0,0.5)'
            }}
          >
            Поиск авиабилетов
          </Typography>
        </Box>

        {/* Форма поиска */}
        <Card
          sx={{
            background: 'rgba(255, 255, 255, 0.15)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            borderRadius: 3,
            mb: 4
          }}
        >
          <CardContent sx={{ p: 3 }}>
            <Grid container spacing={3}>
              {/* Откуда */}
              <Grid item xs={12} md={6}>
                <Box sx={{ position: 'relative' }}>
                  <TextField
                    fullWidth
                    label="Откуда"
                    value={searchData.origin}
                    onChange={(e) => handleInputChange('origin', e.target.value)}
                    InputProps={{
                      startAdornment: <LocationIcon sx={{ mr: 1, color: 'rgba(255, 255, 255, 0.7)' }} />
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
                          borderColor: '#667eea',
                        },
                      },
                      '& .MuiInputLabel-root': {
                        color: 'rgba(255, 255, 255, 0.7)',
                      },
                    }}
                  />
                  {searchingPlaces.origin && (
                    <CircularProgress size={20} sx={{ position: 'absolute', right: 12, top: 12 }} />
                  )}
                  {places.origin.length > 0 && (
                    <Box
                      sx={{
                        position: 'absolute',
                        top: '100%',
                        left: 0,
                        right: 0,
                        zIndex: 1000,
                        background: 'rgba(0, 0, 0, 0.9)',
                        borderRadius: 1,
                        maxHeight: 200,
                        overflow: 'auto'
                      }}
                    >
                      {places.origin.map((place, index) => (
                        <Box
                          key={index}
                          sx={{
                            p: 1,
                            cursor: 'pointer',
                            '&:hover': { background: 'rgba(255, 255, 255, 0.1)' }
                          }}
                          onClick={() => {
                            handleInputChange('origin', place.name);
                            setPlaces(prev => ({ ...prev, origin: [] }));
                          }}
                        >
                          <Typography variant="body2" sx={{ color: 'white' }}>
                            {place.name}
                          </Typography>
                        </Box>
                      ))}
                    </Box>
                  )}
                </Box>
              </Grid>

              {/* Куда */}
              <Grid item xs={12} md={6}>
                <Box sx={{ position: 'relative' }}>
                  <TextField
                    fullWidth
                    label="Куда"
                    value={searchData.destination}
                    onChange={(e) => handleInputChange('destination', e.target.value)}
                    InputProps={{
                      startAdornment: <LocationIcon sx={{ mr: 1, color: 'rgba(255, 255, 255, 0.7)' }} />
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
                          borderColor: '#667eea',
                        },
                      },
                      '& .MuiInputLabel-root': {
                        color: 'rgba(255, 255, 255, 0.7)',
                      },
                    }}
                  />
                  {searchingPlaces.destination && (
                    <CircularProgress size={20} sx={{ position: 'absolute', right: 12, top: 12 }} />
                  )}
                  {places.destination.length > 0 && (
                    <Box
                      sx={{
                        position: 'absolute',
                        top: '100%',
                        left: 0,
                        right: 0,
                        zIndex: 1000,
                        background: 'rgba(0, 0, 0, 0.9)',
                        borderRadius: 1,
                        maxHeight: 200,
                        overflow: 'auto'
                      }}
                    >
                      {places.destination.map((place, index) => (
                        <Box
                          key={index}
                          sx={{
                            p: 1,
                            cursor: 'pointer',
                            '&:hover': { background: 'rgba(255, 255, 255, 0.1)' }
                          }}
                          onClick={() => {
                            handleInputChange('destination', place.name);
                            setPlaces(prev => ({ ...prev, destination: [] }));
                          }}
                        >
                          <Typography variant="body2" sx={{ color: 'white' }}>
                            {place.name}
                          </Typography>
                        </Box>
                      ))}
                    </Box>
                  )}
                </Box>
              </Grid>

              {/* Дата вылета */}
              <Grid item xs={12} md={3}>
                <TextField
                  fullWidth
                  type="date"
                  label="Дата вылета"
                  value={searchData.departureDate}
                  onChange={(e) => handleInputChange('departureDate', e.target.value)}
                  InputProps={{
                    startAdornment: <CalendarIcon sx={{ mr: 1, color: 'rgba(255, 255, 255, 0.7)' }} />
                  }}
                  InputLabelProps={{
                    shrink: true,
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
                        borderColor: '#667eea',
                      },
                    },
                    '& .MuiInputLabel-root': {
                      color: 'rgba(255, 255, 255, 0.7)',
                    },
                  }}
                />
              </Grid>

              {/* Дата возвращения */}
              <Grid item xs={12} md={3}>
                <TextField
                  fullWidth
                  type="date"
                  label="Дата возвращения (необязательно)"
                  value={searchData.returnDate}
                  onChange={(e) => handleInputChange('returnDate', e.target.value)}
                  InputProps={{
                    startAdornment: <CalendarIcon sx={{ mr: 1, color: 'rgba(255, 255, 255, 0.7)' }} />
                  }}
                  InputLabelProps={{
                    shrink: true,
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
                        borderColor: '#667eea',
                      },
                    },
                    '& .MuiInputLabel-root': {
                      color: 'rgba(255, 255, 255, 0.7)',
                    },
                  }}
                />
              </Grid>

              {/* Количество пассажиров */}
              <Grid item xs={12} md={2}>
                <TextField
                  fullWidth
                  type="number"
                  label="Пассажиры"
                  value={searchData.passengers}
                  onChange={(e) => handleInputChange('passengers', parseInt(e.target.value))}
                  InputProps={{
                    startAdornment: <PersonIcon sx={{ mr: 1, color: 'rgba(255, 255, 255, 0.7)' }} />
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
                        borderColor: '#667eea',
                      },
                    },
                    '& .MuiInputLabel-root': {
                      color: 'rgba(255, 255, 255, 0.7)',
                    },
                  }}
                />
              </Grid>

              {/* Класс обслуживания */}
              <Grid item xs={12} md={2}>
                <FormControl fullWidth>
                  <InputLabel sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                    Класс
                  </InputLabel>
                  <Select
                    value={searchData.cabinClass}
                    onChange={(e) => handleInputChange('cabinClass', e.target.value)}
                    sx={{
                      color: 'white',
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'rgba(255, 255, 255, 0.3)',
                      },
                      '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'rgba(255, 255, 255, 0.5)',
                      },
                      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: '#667eea',
                      },
                    }}
                  >
                    {cabinClasses.map((cabin) => (
                      <MenuItem key={cabin.value} value={cabin.value}>
                        {cabin.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              {/* Кнопка поиска */}
              <Grid item xs={12}>
                <Button
                  fullWidth
                  variant="contained"
                  onClick={handleSearch}
                  disabled={loading}
                  startIcon={loading ? <CircularProgress size={20} /> : <SearchIcon />}
                  sx={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    py: 1.5,
                    borderRadius: 2,
                    fontWeight: 600,
                    textTransform: 'none',
                    fontSize: '1.1rem',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                    },
                  }}
                >
                  {loading ? 'Поиск...' : 'Найти авиабилеты'}
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Ошибка */}
        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {/* Результаты поиска */}
        {flights.length > 0 && (
          <Box>
            <Typography
              variant="h5"
              sx={{
                color: 'white',
                mb: 3,
                fontWeight: 600
              }}
            >
              Найдено {flights.length} вариантов
            </Typography>

            <Grid container spacing={3}>
              {flights.map((flight, index) => (
                <Grid item xs={12} key={index}>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: index * 0.1 }}
                  >
                    <Card
                      sx={{
                        background: 'rgba(255, 255, 255, 0.15)',
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                        borderRadius: 3,
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          transform: 'translateY(-4px)',
                          boxShadow: '0 12px 24px rgba(102, 126, 234, 0.2)',
                        },
                      }}
                    >
                      <CardContent sx={{ p: 3 }}>
                        <Grid container spacing={2} alignItems="center">
                          {/* Авиакомпания */}
                          <Grid item xs={12} md={3}>
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                              <FlightIcon sx={{ mr: 1, color: '#667eea' }} />
                              <Typography variant="h6" sx={{ color: 'white', fontWeight: 600 }}>
                                {flight.legs?.[0]?.carriers?.marketing?.[0]?.name || 'Авиакомпания'}
                              </Typography>
                            </Box>
                          </Grid>

                          {/* Маршрут */}
                          <Grid item xs={12} md={4}>
                            <Box>
                              <Typography variant="body1" sx={{ color: 'white', fontWeight: 600 }}>
                                {searchData.origin} → {searchData.destination}
                              </Typography>
                              <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                                {flight.legs?.[0]?.departure && new Date(flight.legs[0].departure).toLocaleDateString('ru-RU')}
                              </Typography>
                            </Box>
                          </Grid>

                          {/* Время в пути */}
                          <Grid item xs={12} md={2}>
                            <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                              {flight.legs?.[0]?.durationInMinutes && 
                                formatDuration(flight.legs[0].durationInMinutes)}
                            </Typography>
                          </Grid>

                          {/* Цена */}
                          <Grid item xs={12} md={3}>
                            <Box sx={{ textAlign: 'right' }}>
                              <Typography variant="h6" sx={{ color: '#667eea', fontWeight: 700 }}>
                                {flight.pricingOptions?.[0]?.price?.amount && 
                                  formatPrice(flight.pricingOptions[0].price.amount)}
                              </Typography>
                              <Chip
                                label={searchData.cabinClass}
                                size="small"
                                sx={{
                                  background: 'rgba(102, 126, 234, 0.2)',
                                  color: 'white',
                                  mt: 1
                                }}
                              />
                            </Box>
                          </Grid>
                        </Grid>
                      </CardContent>
                    </Card>
                  </motion.div>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}
      </motion.div>
    </Box>
  );
};

export default FlightSearch; 