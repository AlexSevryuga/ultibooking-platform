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
  Explore as ExploreIcon,
  FilterList as FilterIcon,
  Sort as SortIcon,
  AccessTime as TimeIcon,
  Group as GroupIcon
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const mockTours = [
  {
    id: 1,
    name: 'Экскурсия по Красной площади',
    location: 'Москва, центр',
    price: 2500,
    rating: 4.8,
    reviews: 156,
    duration: '2 часа',
    groupSize: 'До 15 человек',
    image: 'https://via.placeholder.com/400x300/667eea/ffffff?text=Экскурсия+1',
    description: 'Увлекательная прогулка по главной площади страны',
    highlights: ['История', 'Архитектура', 'Фотосессия']
  },
  {
    id: 2,
    name: 'Петергоф - дворцы и фонтаны',
    location: 'Санкт-Петербург',
    price: 4500,
    rating: 4.9,
    reviews: 203,
    duration: '6 часов',
    groupSize: 'До 12 человек',
    image: 'https://via.placeholder.com/400x300/764ba2/ffffff?text=Петергоф',
    description: 'Посещение знаменитых дворцов и парков',
    highlights: ['Дворцы', 'Фонтаны', 'Парки']
  },
  {
    id: 3,
    name: 'Экскурсия по Эрмитажу',
    location: 'Санкт-Петербург',
    price: 3200,
    rating: 4.7,
    reviews: 189,
    duration: '3 часа',
    groupSize: 'До 10 человек',
    image: 'https://via.placeholder.com/400x300/4CAF50/ffffff?text=Эрмитаж',
    description: 'Знакомство с шедеврами мирового искусства',
    highlights: ['Искусство', 'История', 'Культура']
  },
  {
    id: 4,
    name: 'Кремль и Оружейная палата',
    location: 'Москва, Кремль',
    price: 3800,
    rating: 4.6,
    reviews: 134,
    duration: '4 часа',
    groupSize: 'До 8 человек',
    image: 'https://via.placeholder.com/400x300/FF9800/ffffff?text=Кремль',
    description: 'Экскурсия по древней крепости и музею',
    highlights: ['История', 'Сокровища', 'Архитектура']
  }
];

const ToursPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [favorites, setFavorites] = useState([]);
  const [sortBy, setSortBy] = useState('rating');
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();

  const handleFavorite = (tourId) => {
    setFavorites(prev => 
      prev.includes(tourId) 
        ? prev.filter(id => id !== tourId)
        : [...prev, tourId]
    );
  };

  const handleTourClick = (tourId) => {
    navigate(`/tours/${tourId}`);
  };

  const filteredTours = mockTours.filter(tour =>
    tour.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    tour.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const sortedTours = [...filteredTours].sort((a, b) => {
    switch (sortBy) {
      case 'price':
        return a.price - b.price;
      case 'rating':
        return b.rating - a.rating;
      case 'duration':
        return a.duration.localeCompare(b.duration);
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
            🎭 Экскурсии и туры
          </Typography>
          <Typography
            variant="h6"
            sx={{
              color: 'rgba(255, 255, 255, 0.8)',
              mb: 3,
            }}
          >
            Откройте для себя удивительные места с опытными гидами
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
                placeholder="Поиск экскурсий..."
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

        {/* Tours Grid */}
        <Grid container spacing={3}>
          {sortedTours.map((tour, index) => (
            <Grid item xs={12} sm={6} md={4} key={tour.id}>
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
                  onClick={() => handleTourClick(tour.id)}
                >
                  <Box sx={{ position: 'relative' }}>
                    <CardMedia
                      component="img"
                      height="200"
                      image={tour.image}
                      alt={tour.name}
                      sx={{ objectFit: 'cover' }}
                    />
                    <IconButton
                      onClick={(e) => {
                        e.stopPropagation();
                        handleFavorite(tour.id);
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
                      {favorites.includes(tour.id) ? (
                        <FavoriteIcon sx={{ color: '#e91e63' }} />
                      ) : (
                        <FavoriteBorderIcon sx={{ color: '#666' }} />
                      )}
                    </IconButton>
                    <Chip
                      label={`${tour.price} ₽`}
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
                      {tour.name}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <LocationIcon sx={{ fontSize: 16, color: 'rgba(255, 255, 255, 0.7)', mr: 0.5 }} />
                      <Typography
                        variant="body2"
                        sx={{ color: 'rgba(255, 255, 255, 0.8)' }}
                      >
                        {tour.location}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <Rating value={tour.rating} precision={0.1} size="small" readOnly />
                      <Typography
                        variant="body2"
                        sx={{ color: 'rgba(255, 255, 255, 0.7)', ml: 1 }}
                      >
                        ({tour.reviews} отзывов)
                      </Typography>
                    </Box>
                    <Typography
                      variant="body2"
                      sx={{ 
                        color: 'rgba(255, 255, 255, 0.8)', 
                        mb: 2,
                        lineHeight: 1.4
                      }}
                    >
                      {tour.description}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <TimeIcon sx={{ fontSize: 16, color: 'rgba(255, 255, 255, 0.7)', mr: 0.5 }} />
                        <Typography
                          variant="body2"
                          sx={{ color: 'rgba(255, 255, 255, 0.8)' }}
                        >
                          {tour.duration}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <GroupIcon sx={{ fontSize: 16, color: 'rgba(255, 255, 255, 0.7)', mr: 0.5 }} />
                        <Typography
                          variant="body2"
                          sx={{ color: 'rgba(255, 255, 255, 0.8)' }}
                        >
                          {tour.groupSize}
                        </Typography>
                      </Box>
                    </Box>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {tour.highlights.map((highlight) => (
                        <Chip
                          key={highlight}
                          label={highlight}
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

export default ToursPage; 