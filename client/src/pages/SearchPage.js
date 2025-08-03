import React, { useState, useEffect } from 'react';
import { 
  Container, 
  Box, 
  Card, 
  Button, 
  TextField, 
  Grid, 
  Chip,
  Typography,
  Slider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Checkbox,
  FormControlLabel,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Rating,
  Pagination,
  useMediaQuery,
  useTheme
} from '@mui/material';
import { 
  Search as SearchIcon,
  FilterList as FilterIcon,
  ExpandMore as ExpandMoreIcon,
  Star as StarIcon,
  LocationOn as LocationIcon,
  CalendarToday as CalendarIcon,
  Person as PersonIcon,
  Nature as EcoIcon,
  Wifi as WifiIcon,
  LocalParking as ParkingIcon,
  Pool as PoolIcon
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useSearchParams } from 'react-router-dom';

const mockSearchResults = [
  {
    id: 1,
    title: 'Эко-отель в Сочи',
    location: 'Сочи, Россия',
    price: 8500,
    rating: 4.8,
    reviews: 127,
    isEco: true,
    amenities: ['Wi-Fi', 'Парковка', 'Бассейн', 'Спа'],
    image: '🏨',
    distance: '2.5 км от центра',
    cancellation: 'Бесплатная отмена'
  },
  {
    id: 2,
    title: 'Современные апартаменты',
    location: 'Москва, Россия', 
    price: 12000,
    rating: 4.6,
    reviews: 89,
    isEco: false,
    amenities: ['Wi-Fi', 'Кухня', 'Кондиционер'],
    image: '🏢',
    distance: '1.2 км от центра',
    cancellation: 'Бесплатная отмена'
  },
  {
    id: 3,
    title: 'Уютная дача в горах',
    location: 'Алтай, Россия',
    price: 5500,
    rating: 4.9,
    reviews: 203,
    isEco: true,
    amenities: ['Баня', 'Мангал', 'Тишина'],
    image: '🏔️',
    distance: '15 км от города',
    cancellation: 'Частичный возврат'
  },
  {
    id: 4,
    title: 'Люкс-вилла на Бали',
    location: 'Бали, Индонезия',
    price: 25000,
    rating: 4.9,
    reviews: 156,
    isEco: true,
    amenities: ['Океан', 'Бассейн', 'Сервис', 'Wi-Fi'],
    image: '🏖️',
    distance: '0.5 км от пляжа',
    cancellation: 'Бесплатная отмена'
  },
  {
    id: 5,
    title: 'Коттедж в Подмосковье',
    location: 'Подмосковье, Россия',
    price: 8000,
    rating: 4.7,
    reviews: 67,
    isEco: false,
    amenities: ['Мангал', 'Парковка', 'Терраса'],
    image: '🏡',
    distance: '25 км от МКАД',
    cancellation: 'Бесплатная отмена'
  },
  {
    id: 6,
    title: 'Апартаменты в центре СПб',
    location: 'Санкт-Петербург, Россия',
    price: 15000,
    rating: 4.8,
    reviews: 234,
    isEco: false,
    amenities: ['Невский', 'Метро', 'Достопримечательности'],
    image: '🏛️',
    distance: '0.3 км от Невского',
    cancellation: 'Бесплатная отмена'
  }
];

function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [priceRange, setPriceRange] = useState([0, 50000]);
  const [rating, setRating] = useState(0);
  const [amenities, setAmenities] = useState([]);
  const [ecoOnly, setEcoOnly] = useState(false);
  const [sortBy, setSortBy] = useState('recommended');
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const amenitiesList = [
    { value: 'wifi', label: 'Wi-Fi', icon: <WifiIcon /> },
    { value: 'parking', label: 'Парковка', icon: <ParkingIcon /> },
    { value: 'pool', label: 'Бассейн', icon: <PoolIcon /> },
    { value: 'kitchen', label: 'Кухня', icon: <EcoIcon /> },
    { value: 'spa', label: 'Спа', icon: <EcoIcon /> },
    { value: 'banya', label: 'Баня', icon: <EcoIcon /> }
  ];

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (searchQuery) params.set('q', searchQuery);
    if (priceRange[0] > 0) params.set('minPrice', priceRange[0]);
    if (priceRange[1] < 50000) params.set('maxPrice', priceRange[1]);
    if (rating > 0) params.set('rating', rating);
    if (amenities.length > 0) params.set('amenities', amenities.join(','));
    if (ecoOnly) params.set('eco', 'true');
    if (sortBy !== 'recommended') params.set('sort', sortBy);
    
    setSearchParams(params);
    setPage(1);
  };

  const handleAmenityChange = (amenity) => {
    setAmenities(prev => 
      prev.includes(amenity) 
        ? prev.filter(a => a !== amenity)
        : [...prev, amenity]
    );
  };

  const filteredResults = mockSearchResults.filter(result => {
    if (searchQuery && !result.title.toLowerCase().includes(searchQuery.toLowerCase()) && 
        !result.location.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    if (result.price < priceRange[0] || result.price > priceRange[1]) {
      return false;
    }
    if (rating > 0 && result.rating < rating) {
      return false;
    }
    if (ecoOnly && !result.isEco) {
      return false;
    }
    return true;
  });

  const sortedResults = [...filteredResults].sort((a, b) => {
    switch (sortBy) {
      case 'price-low':
        return a.price - b.price;
      case 'price-high':
        return b.price - a.price;
      case 'rating':
        return b.rating - a.rating;
      case 'reviews':
        return b.reviews - a.reviews;
      default:
        return 0;
    }
  });

  const resultsPerPage = 6;
  const totalPages = Math.ceil(sortedResults.length / resultsPerPage);
  const paginatedResults = sortedResults.slice(
    (page - 1) * resultsPerPage,
    page * resultsPerPage
  );

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 2, md: 4 } }}>
      {/* Поисковая форма */}
      <Card sx={{ p: { xs: 2, md: 3 }, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              placeholder="Куда едем?"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: <LocationIcon sx={{ mr: 1, color: 'text.secondary' }} />
              }}
            />
          </Grid>
          <Grid item xs={6} md={2}>
            <TextField
              fullWidth
              type="date"
              label="Заезд"
              InputLabelProps={{ shrink: true }}
              InputProps={{
                startAdornment: <CalendarIcon sx={{ mr: 1, color: 'text.secondary' }} />
              }}
            />
          </Grid>
          <Grid item xs={6} md={2}>
            <TextField
              fullWidth
              type="date"
              label="Выезд"
              InputLabelProps={{ shrink: true }}
              InputProps={{
                startAdornment: <CalendarIcon sx={{ mr: 1, color: 'text.secondary' }} />
              }}
            />
          </Grid>
          <Grid item xs={8} md={2}>
            <TextField
              fullWidth
              type="number"
              label="Гости"
              defaultValue={2}
              InputProps={{
                startAdornment: <PersonIcon sx={{ mr: 1, color: 'text.secondary' }} />
              }}
            />
          </Grid>
          <Grid item xs={4} md={2}>
            <Button
              fullWidth
              variant="contained"
              startIcon={<SearchIcon />}
              onClick={handleSearch}
              sx={{ height: 56 }}
            >
              Найти
            </Button>
          </Grid>
        </Grid>
      </Card>

      <Grid container spacing={3}>
        {/* Фильтры */}
        <Grid item xs={12} md={3}>
          <Card sx={{ p: 2, position: 'sticky', top: 20 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <FilterIcon sx={{ mr: 1 }} />
              <Typography variant="h6">Фильтры</Typography>
            </Box>

            {/* Ценовой диапазон */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle2" gutterBottom>
                Цена за ночь
              </Typography>
              <Slider
                value={priceRange}
                onChange={(e, newValue) => setPriceRange(newValue)}
                valueLabelDisplay="auto"
                min={0}
                max={50000}
                step={1000}
                valueLabelFormat={(value) => `₽${value.toLocaleString()}`}
              />
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                <Typography variant="body2">₽{priceRange[0].toLocaleString()}</Typography>
                <Typography variant="body2">₽{priceRange[1].toLocaleString()}</Typography>
              </Box>
            </Box>

            {/* Рейтинг */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle2" gutterBottom>
                Минимальный рейтинг
              </Typography>
              <Rating
                value={rating}
                onChange={(e, newValue) => setRating(newValue)}
                size="large"
              />
            </Box>

            {/* Удобства */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle2" gutterBottom>
                Удобства
              </Typography>
              {amenitiesList.map((amenity) => (
                <FormControlLabel
                  key={amenity.value}
                  control={
                    <Checkbox
                      checked={amenities.includes(amenity.value)}
                      onChange={() => handleAmenityChange(amenity.value)}
                      size="small"
                    />
                  }
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      {amenity.icon}
                      <Typography variant="body2" sx={{ ml: 1 }}>
                        {amenity.label}
                      </Typography>
                    </Box>
                  }
                  sx={{ display: 'block', mb: 1 }}
                />
              ))}
            </Box>

            {/* Эко-опции */}
            <Box sx={{ mb: 3 }}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={ecoOnly}
                    onChange={(e) => setEcoOnly(e.target.checked)}
                    size="small"
                  />
                }
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <EcoIcon sx={{ mr: 1 }} />
                    <Typography variant="body2">Только эко-отели</Typography>
                  </Box>
                }
              />
            </Box>

            {/* Сортировка */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle2" gutterBottom>
                Сортировка
              </Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <MenuItem value="recommended">Рекомендуемые</MenuItem>
                  <MenuItem value="price-low">Цена: по возрастанию</MenuItem>
                  <MenuItem value="price-high">Цена: по убыванию</MenuItem>
                  <MenuItem value="rating">По рейтингу</MenuItem>
                  <MenuItem value="reviews">По количеству отзывов</MenuItem>
                </Select>
              </FormControl>
            </Box>

            <Button
              fullWidth
              variant="outlined"
              onClick={handleSearch}
            >
              Применить фильтры
            </Button>
          </Card>
        </Grid>

        {/* Результаты поиска */}
        <Grid item xs={12} md={9}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h5">
              Найдено {filteredResults.length} вариантов
            </Typography>
            {isMobile && (
              <Button
                variant="outlined"
                startIcon={<FilterIcon />}
                onClick={() => setShowFilters(!showFilters)}
              >
                Фильтры
              </Button>
            )}
          </Box>

          {/* Мобильные фильтры */}
          {isMobile && showFilters && (
            <Accordion sx={{ mb: 3 }}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography>Фильтры</Typography>
              </AccordionSummary>
              <AccordionDetails>
                {/* Здесь можно добавить мобильные фильтры */}
              </AccordionDetails>
            </Accordion>
          )}

          {/* Список результатов */}
          <Grid container spacing={2}>
            {paginatedResults.map((result) => (
              <Grid item xs={12} sm={6} lg={4} key={result.id}>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <Card sx={{ 
                    height: '100%',
                    cursor: 'pointer',
                    '&:hover': {
                      boxShadow: '0 8px 25px rgba(0,0,0,0.15)',
                      transform: 'translateY(-2px)'
                    },
                    transition: 'all 0.3s ease'
                  }}>
                    <Box sx={{ 
                      height: 200,
                      background: result.isEco 
                        ? 'linear-gradient(135deg, #4ecdc4 0%, #44a08d 100%)'
                        : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      fontSize: '4rem',
                      position: 'relative'
                    }}>
                      {result.image}
                      {result.isEco && (
                        <Chip
                          label="🌱 ЭКО"
                          size="small"
                          sx={{
                            position: 'absolute',
                            top: 8,
                            left: 8,
                            background: 'rgba(255, 255, 255, 0.2)',
                            backdropFilter: 'blur(10px)',
                            color: 'white',
                            border: '1px solid rgba(255, 255, 255, 0.3)'
                          }}
                        />
                      )}
                    </Box>
                    
                    <Box sx={{ p: 2 }}>
                      <Typography variant="h6" component="h3" gutterBottom>
                        {result.title}
                      </Typography>
                      
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        📍 {result.location} • {result.distance}
                      </Typography>

                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <Rating value={result.rating} precision={0.1} size="small" readOnly />
                        <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                          {result.rating} ({result.reviews} отзывов)
                        </Typography>
                      </Box>

                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 2 }}>
                        {result.amenities.slice(0, 3).map((amenity, index) => (
                          <Chip 
                            key={index} 
                            label={amenity} 
                            size="small" 
                            variant="outlined"
                          />
                        ))}
                      </Box>

                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        {result.cancellation}
                      </Typography>

                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="h6" color="primary" sx={{ fontWeight: 700 }}>
                          ₽{result.price.toLocaleString()}
                          <Typography component="span" variant="body2" color="text.secondary">
                            {' '}/ночь
                          </Typography>
                        </Typography>
                        <Button variant="contained" size="small">
                          Забронировать
                        </Button>
                      </Box>
                    </Box>
                  </Card>
                </motion.div>
              </Grid>
            ))}
          </Grid>

          {/* Пагинация */}
          {totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
              <Pagination
                count={totalPages}
                page={page}
                onChange={(e, value) => setPage(value)}
                color="primary"
                size={isMobile ? "small" : "medium"}
              />
            </Box>
          )}
        </Grid>
      </Grid>
    </Container>
  );
}

export default SearchPage; 