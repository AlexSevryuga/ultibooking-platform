import React, { useState } from 'react';
import { 
  Container, 
  Box, 
  Card, 
  CardContent,
  CardMedia,
  Button, 
  TextField, 
  Grid, 
  Chip,
  Typography,
  Rating,
  IconButton,
  useMediaQuery,
  useTheme,
  Paper,
  InputAdornment
} from '@mui/material';
import { 
  Search as SearchIcon,
  Favorite as FavoriteIcon,
  FavoriteBorder as FavoriteBorderIcon,
  LocationOn as LocationIcon,
  Star as StarIcon,
  Hotel as HotelIcon,
  FilterList as FilterIcon,
  Sort as SortIcon
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const mockHotels = [
  {
    id: 1,
    name: 'Люкс отель в центре Москвы',
    location: 'Москва, центр',
    price: 8500,
    rating: 4.8,
    reviews: 127,
    image: 'https://via.placeholder.com/400x300/667eea/ffffff?text=Отель+1',
    amenities: ['WiFi', 'Бассейн', 'Спа', 'Ресторан'],
    description: 'Современный отель с видом на Кремль'
  },
  {
    id: 2,
    name: 'Уютная квартира в Санкт-Петербурге',
    location: 'Санкт-Петербург, центр',
    price: 6500,
    rating: 4.6,
    reviews: 89,
    image: 'https://via.placeholder.com/400x300/764ba2/ffffff?text=Отель+2',
    amenities: ['WiFi', 'Кухня', 'Балкон', 'Парковка'],
    description: 'Квартира в историческом центре'
  },
  {
    id: 3,
    name: 'Эко-отель в Сочи',
    location: 'Сочи, Красная Поляна',
    price: 12000,
    rating: 4.9,
    reviews: 203,
    image: 'https://via.placeholder.com/400x300/4CAF50/ffffff?text=Эко+Отель',
    amenities: ['WiFi', 'Бассейн', 'Спа', 'Экологично'],
    description: 'Уникальный эко-отель в горах'
  },
  {
    id: 4,
    name: 'Бизнес-отель в Екатеринбурге',
    location: 'Екатеринбург, центр',
    price: 5500,
    rating: 4.4,
    reviews: 67,
    image: 'https://via.placeholder.com/400x300/FF9800/ffffff?text=Бизнес+Отель',
    amenities: ['WiFi', 'Конференц-зал', 'Ресторан', 'Фитнес'],
    description: 'Идеально для деловых поездок'
  }
];

const HotelsPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [favorites, setFavorites] = useState([]);
  const [sortBy, setSortBy] = useState('rating');
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();

  const handleFavorite = (hotelId) => {
    setFavorites(prev => 
      prev.includes(hotelId) 
        ? prev.filter(id => id !== hotelId)
        : [...prev, hotelId]
    );
  };

  const handleHotelClick = (hotelId) => {
    navigate(`/hotels/${hotelId}`);
  };

  const filteredHotels = mockHotels.filter(hotel =>
    hotel.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    hotel.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const sortedHotels = [...filteredHotels].sort((a, b) => {
    switch (sortBy) {
      case 'price':
        return a.price - b.price;
      case 'rating':
        return b.rating - a.rating;
      case 'name':
        return a.name.localeCompare(b.name);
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
            🏨 Поиск отелей
          </Typography>
          <Typography
            variant="h6"
            sx={{
              color: 'rgba(255, 255, 255, 0.8)',
              mb: 3,
            }}
          >
            Найдите идеальный отель для вашего путешествия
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
                placeholder="Поиск отелей..."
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
                onClick={() => setSortBy(sortBy === 'rating' ? 'price' : 'rating')}
                sx={{
                  borderColor: 'rgba(255, 255, 255, 0.3)',
                  color: 'white',
                  '&:hover': {
                    borderColor: 'white',
                    background: 'rgba(255, 255, 255, 0.1)',
                  },
                }}
              >
                {sortBy === 'rating' ? 'По рейтингу' : 'По цене'}
              </Button>
            </Grid>
          </Grid>
        </Paper>

        {/* Hotels Grid */}
        <Grid container spacing={3}>
          {sortedHotels.map((hotel, index) => (
            <Grid item xs={12} sm={6} md={4} key={hotel.id}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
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
                      transform: 'translateY(-8px)',
                      boxShadow: '0 16px 48px rgba(102, 126, 234, 0.3)',
                    },
                  }}
                  onClick={() => handleHotelClick(hotel.id)}
                >
                  <Box sx={{ position: 'relative' }}>
                    <CardMedia
                      component="img"
                      height="200"
                      image={hotel.image}
                      alt={hotel.name}
                      sx={{ objectFit: 'cover' }}
                    />
                    <IconButton
                      onClick={(e) => {
                        e.stopPropagation();
                        handleFavorite(hotel.id);
                      }}
                      sx={{
                        position: 'absolute',
                        top: 8,
                        right: 8,
                        background: 'rgba(255, 255, 255, 0.9)',
                        '&:hover': {
                          background: 'white',
                        },
                      }}
                    >
                      {favorites.includes(hotel.id) ? (
                        <FavoriteIcon sx={{ color: '#e91e63' }} />
                      ) : (
                        <FavoriteBorderIcon sx={{ color: '#666' }} />
                      )}
                    </IconButton>
                    <Chip
                      label={`${hotel.price} ₽/ночь`}
                      size="small"
                      sx={{
                        position: 'absolute',
                        bottom: 8,
                        left: 8,
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        color: 'white',
                        fontWeight: 600,
                      }}
                    />
                  </Box>
                  <CardContent sx={{ p: 2 }}>
                    <Typography
                      variant="h6"
                      sx={{
                        fontWeight: 600,
                        color: 'white',
                        mb: 1,
                        textShadow: '0 1px 2px rgba(0,0,0,0.5)',
                      }}
                    >
                      {hotel.name}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <LocationIcon sx={{ fontSize: 16, color: 'rgba(255, 255, 255, 0.7)', mr: 0.5 }} />
                      <Typography
                        variant="body2"
                        sx={{ color: 'rgba(255, 255, 255, 0.8)' }}
                      >
                        {hotel.location}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <Rating value={hotel.rating} precision={0.1} size="small" readOnly />
                      <Typography
                        variant="body2"
                        sx={{ color: 'rgba(255, 255, 255, 0.7)', ml: 1 }}
                      >
                        ({hotel.reviews} отзывов)
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {hotel.amenities.slice(0, 3).map((amenity) => (
                        <Chip
                          key={amenity}
                          label={amenity}
                          size="small"
                          sx={{
                            background: 'rgba(255, 255, 255, 0.2)',
                            color: 'white',
                            fontSize: '0.7rem',
                          }}
                        />
                      ))}
                    </Box>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>
          ))}
        </Grid>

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

export default HotelsPage; 