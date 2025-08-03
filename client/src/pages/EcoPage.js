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
  Nature as NatureIcon,
  FilterList as FilterIcon,
  Sort as SortIcon,
  Eco as EcoIcon,
  Park as ParkIcon,
  Forest as ForestIcon
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const mockEcoDestinations = [
  {
    id: 1,
    name: 'Эко-лагерь в Карелии',
    location: 'Карелия, озеро Онежское',
    price: 8500,
    rating: 4.9,
    reviews: 89,
    image: 'https://via.placeholder.com/400x300/4CAF50/ffffff?text=Карелия',
    description: 'Уединенный отдых в дикой природе с экологичными домиками',
    highlights: ['Экологично', 'Дикая природа', 'Рыбалка'],
    ecoFeatures: ['Солнечные панели', 'Органическая еда', 'Переработка отходов']
  },
  {
    id: 2,
    name: 'Эко-отель в Сочи',
    location: 'Сочи, Красная Поляна',
    price: 12000,
    rating: 4.8,
    reviews: 156,
    image: 'https://via.placeholder.com/400x300/8BC34A/ffffff?text=Сочи+Эко',
    description: 'Современный отель с минимальным воздействием на окружающую среду',
    highlights: ['Горы', 'Спа', 'Экологично'],
    ecoFeatures: ['Зеленая энергия', 'Эко-материалы', 'Органический сад']
  },
  {
    id: 3,
    name: 'Эко-ферма в Подмосковье',
    location: 'Подмосковье, Сергиев Посад',
    price: 6500,
    rating: 4.7,
    reviews: 203,
    image: 'https://via.placeholder.com/400x300/795548/ffffff?text=Эко+Ферма',
    description: 'Аутентичный отдых на ферме с домашними животными',
    highlights: ['Ферма', 'Животные', 'Свежие продукты'],
    ecoFeatures: ['Органическое хозяйство', 'Солнечная энергия', 'Компостирование']
  },
  {
    id: 4,
    name: 'Эко-лодж на Байкале',
    location: 'Байкал, Иркутская область',
    price: 15000,
    rating: 4.9,
    reviews: 178,
    image: 'https://via.placeholder.com/400x300/2196F3/ffffff?text=Байкал',
    description: 'Уникальный опыт проживания на берегу самого глубокого озера',
    highlights: ['Байкал', 'Природа', 'Уединение'],
    ecoFeatures: ['Минимальное воздействие', 'Локальные материалы', 'Эко-туризм']
  }
];

const EcoPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [favorites, setFavorites] = useState([]);
  const [sortBy, setSortBy] = useState('rating');
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();

  const handleFavorite = (destinationId) => {
    setFavorites(prev => 
      prev.includes(destinationId) 
        ? prev.filter(id => id !== destinationId)
        : [...prev, destinationId]
    );
  };

  const handleDestinationClick = (destinationId) => {
    navigate(`/eco/${destinationId}`);
  };

  const filteredDestinations = mockEcoDestinations.filter(destination =>
    destination.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    destination.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const sortedDestinations = [...filteredDestinations].sort((a, b) => {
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
              background: 'linear-gradient(135deg, #4CAF50 0%, #8BC34A 100%)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              mb: 2,
            }}
          >
            🌱 Эко-туризм
          </Typography>
          <Typography
            variant="h6"
            sx={{
              color: 'rgba(255, 255, 255, 0.8)',
              mb: 3,
            }}
          >
            Откройте для себя экологически ответственный туризм
          </Typography>
        </Box>

        {/* Eco Stats */}
        <Paper
          sx={{
            p: 3,
            mb: 4,
            background: 'rgba(76, 175, 80, 0.1)',
            border: '1px solid rgba(76, 175, 80, 0.3)',
            borderRadius: 3,
          }}
        >
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <EcoIcon sx={{ fontSize: 40, color: '#4CAF50', mb: 1 }} />
                <Typography variant="h4" sx={{ color: 'white', fontWeight: 700 }}>
                  100%
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                  Экологично
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <ParkIcon sx={{ fontSize: 40, color: '#8BC34A', mb: 1 }} />
                <Typography variant="h4" sx={{ color: 'white', fontWeight: 700 }}>
                  50+
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                  Направлений
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <ForestIcon sx={{ fontSize: 40, color: '#4CAF50', mb: 1 }} />
                <Typography variant="h4" sx={{ color: 'white', fontWeight: 700 }}>
                  1000+
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                  Довольных гостей
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} md={3}>
              <Box sx={{ textAlign: 'center' }}>
                <NatureIcon sx={{ fontSize: 40, color: '#8BC34A', mb: 1 }} />
                <Typography variant="h4" sx={{ color: 'white', fontWeight: 700 }}>
                  0%
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                  Вред природе
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </Paper>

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
                placeholder="Поиск эко-направлений..."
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

        {/* Eco Destinations Grid */}
        <Grid container spacing={3}>
          {sortedDestinations.map((destination, index) => (
            <Grid item xs={12} sm={6} md={4} key={destination.id}>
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
                      boxShadow: '0 16px 48px rgba(76, 175, 80, 0.3)',
                    },
                  }}
                  onClick={() => handleDestinationClick(destination.id)}
                >
                  <Box sx={{ position: 'relative' }}>
                    <CardMedia
                      component="img"
                      height="200"
                      image={destination.image}
                      alt={destination.name}
                      sx={{ objectFit: 'cover' }}
                    />
                    <IconButton
                      onClick={(e) => {
                        e.stopPropagation();
                        handleFavorite(destination.id);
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
                      {favorites.includes(destination.id) ? (
                        <FavoriteIcon sx={{ color: '#e91e63' }} />
                      ) : (
                        <FavoriteBorderIcon sx={{ color: '#666' }} />
                      )}
                    </IconButton>
                    <Chip
                      label={`${destination.price} ₽/ночь`}
                      size="small"
                      sx={{
                        position: 'absolute',
                        bottom: 8,
                        left: 8,
                        background: 'linear-gradient(135deg, #4CAF50 0%, #8BC34A 100%)',
                        color: 'white',
                        fontWeight: 600,
                      }}
                    />
                    <Chip
                      label="🌱 Эко"
                      size="small"
                      sx={{
                        position: 'absolute',
                        top: 8,
                        left: 8,
                        background: 'rgba(76, 175, 80, 0.9)',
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
                      {destination.name}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <LocationIcon sx={{ fontSize: 16, color: 'rgba(255, 255, 255, 0.7)', mr: 0.5 }} />
                      <Typography
                        variant="body2"
                        sx={{ color: 'rgba(255, 255, 255, 0.8)' }}
                      >
                        {destination.location}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <Rating value={destination.rating} precision={0.1} size="small" readOnly />
                      <Typography
                        variant="body2"
                        sx={{ color: 'rgba(255, 255, 255, 0.7)', ml: 1 }}
                      >
                        ({destination.reviews} отзывов)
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
                      {destination.description}
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 2 }}>
                      {destination.highlights.map((highlight) => (
                        <Chip
                          key={highlight}
                          label={highlight}
                          size="small"
                          sx={{
                            background: 'rgba(76, 175, 80, 0.3)',
                            color: 'white',
                            fontSize: '0.7rem',
                          }}
                        />
                      ))}
                    </Box>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {destination.ecoFeatures.map((feature) => (
                        <Chip
                          key={feature}
                          label={feature}
                          size="small"
                          sx={{
                            background: 'rgba(255, 255, 255, 0.2)',
                            color: 'white',
                            fontSize: '0.6rem',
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

        {/* Eco Commitment */}
        <Paper
          sx={{
            p: 4,
            mt: 4,
            background: 'rgba(76, 175, 80, 0.1)',
            border: '1px solid rgba(76, 175, 80, 0.3)',
            borderRadius: 3,
          }}
        >
          <Box sx={{ textAlign: 'center' }}>
            <EcoIcon sx={{ fontSize: 60, color: '#4CAF50', mb: 2 }} />
            <Typography
              variant="h4"
              sx={{
                fontWeight: 700,
                color: 'white',
                mb: 2,
              }}
            >
              Наша экологическая миссия
            </Typography>
            <Typography
              variant="body1"
              sx={{
                color: 'rgba(255, 255, 255, 0.8)',
                mb: 3,
                maxWidth: 600,
                mx: 'auto',
              }}
            >
              Мы стремимся к минимальному воздействию на окружающую среду и поддерживаем 
              экологически ответственный туризм. Все наши партнеры разделяют наши ценности 
              и приверженность защите природы.
            </Typography>
            <Button
              variant="contained"
              size="large"
              sx={{
                background: 'linear-gradient(135deg, #4CAF50 0%, #8BC34A 100%)',
                color: 'white',
                px: 4,
                py: 1.5,
                borderRadius: 3,
                fontWeight: 600,
                textTransform: 'none',
                fontSize: '1.1rem',
                '&:hover': {
                  background: 'linear-gradient(135deg, #8BC34A 0%, #4CAF50 100%)',
                  transform: 'translateY(-2px)',
                },
              }}
            >
              Узнать больше
            </Button>
          </Box>
        </Paper>
      </motion.div>
    </Container>
  );
};

export default EcoPage; 