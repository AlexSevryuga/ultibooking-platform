import React, { useState } from 'react';
import { 
  Container, 
  Box, 
  Card, 
  CardContent,
  Button, 
  Grid, 
  Chip,
  Typography,
  IconButton,
  useMediaQuery,
  useTheme,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import { 
  Favorite as FavoriteIcon,
  FavoriteBorder as FavoriteBorderIcon,
  Delete as DeleteIcon,
  Hotel as HotelIcon,
  Flight as FlightIcon,
  LocationOn as LocationIcon,
  Star as StarIcon,
  Bookmark as BookmarkIcon,
  Share as ShareIcon,
  Info as InfoIcon
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const FavoritesPage = () => {
  const [favorites, setFavorites] = useState([
    {
      id: 1,
      type: 'hotel',
      title: 'Люкс-вилла на Бали',
      location: 'Бали, Индонезия',
      price: 25000,
      rating: 4.9,
      reviews: 156,
      image: '🏖️',
      description: 'Роскошная вилла с видом на океан, частным бассейном и персональным шеф-поваром',
      amenities: ['Океан', 'Бассейн', 'Сервис', 'Wi-Fi', 'Спа'],
      addedDate: '2024-01-15'
    },
    {
      id: 2,
      type: 'hotel',
      title: 'Уютная дача в горах',
      location: 'Алтай, Россия',
      price: 5500,
      rating: 4.9,
      reviews: 203,
      image: '🏔️',
      description: 'Деревянная дача в горах с баней, мангалом и потрясающими видами',
      amenities: ['Баня', 'Мангал', 'Тишина', 'Природа'],
      addedDate: '2024-01-20'
    },
    {
      id: 3,
      type: 'flight',
      title: 'Москва → Токио',
      location: 'Прямой рейс',
      price: 45000,
      rating: 4.7,
      reviews: 89,
      image: '✈️',
      description: 'Прямой рейс в Токио с удобными креслами и отличным сервисом',
      amenities: ['Прямой рейс', 'Wi-Fi', 'Питание', 'Развлечения'],
      addedDate: '2024-02-01'
    },
    {
      id: 4,
      type: 'hotel',
      title: 'Эко-отель в Сочи',
      location: 'Сочи, Россия',
      price: 8500,
      rating: 4.8,
      reviews: 127,
      image: '🏨',
      description: 'Экологичный отель с видом на море и собственным спа-центром',
      amenities: ['Экологичный', 'Вид на море', 'Спа', 'Ресторан'],
      addedDate: '2024-02-10'
    },
    {
      id: 5,
      type: 'hotel',
      title: 'Современные апартаменты',
      location: 'Москва, Россия',
      price: 12000,
      rating: 4.6,
      reviews: 89,
      image: '🏢',
      description: 'Современные апартаменты в центре Москвы с полным набором удобств',
      amenities: ['Центр', 'Wi-Fi', 'Кухня', 'Кондиционер'],
      addedDate: '2024-02-15'
    },
    {
      id: 6,
      type: 'flight',
      title: 'Санкт-Петербург → Париж',
      location: 'С пересадкой',
      price: 28000,
      rating: 4.5,
      reviews: 67,
      image: '🛫',
      description: 'Романтический полет в Париж с пересадкой в Москве',
      amenities: ['Пересадка', 'Wi-Fi', 'Питание'],
      addedDate: '2024-02-20'
    }
  ]);

  const [selectedItem, setSelectedItem] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [filterType, setFilterType] = useState('all');
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();

  const handleRemoveFavorite = (id) => {
    setFavorites(prev => prev.filter(item => item.id !== id));
  };

  const handleItemClick = (item) => {
    setSelectedItem(item);
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedItem(null);
  };

  const handleBookNow = (item) => {
    handleCloseDialog();
    navigate(`/search?q=${encodeURIComponent(item.title)}`);
  };

  const filteredFavorites = favorites.filter(item => {
    if (filterType === 'all') return true;
    return item.type === filterType;
  });

  const getTypeIcon = (type) => {
    return type === 'hotel' ? <HotelIcon /> : <FlightIcon />;
  };

  const getTypeColor = (type) => {
    return type === 'hotel' 
      ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      : 'linear-gradient(135deg, #4ecdc4 0%, #44a08d 100%)';
  };

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 2, md: 4 } }}>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        {/* Header */}
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Typography 
            variant="h2" 
            sx={{ 
              mb: 2,
              fontSize: { xs: '2rem', sm: '2.5rem', md: '3rem' },
              fontWeight: 700,
              color: 'white',
              textShadow: '0 1px 2px rgba(0,0,0,0.5)',
            }}
          >
            Избранное
          </Typography>
          <Typography 
            variant="body1" 
            sx={{ 
              color: 'white',
              fontSize: '1.2rem',
              maxWidth: '600px',
              mx: 'auto',
              textShadow: '0 1px 2px rgba(0,0,0,0.5)',
            }}
          >
            Ваши любимые места для путешествий
          </Typography>
        </Box>

        {/* Filter Buttons */}
        <Box sx={{ mb: 4, display: 'flex', justifyContent: 'center', gap: 2, flexWrap: 'wrap' }}>
          <Button
            variant={filterType === 'all' ? 'contained' : 'outlined'}
            onClick={() => setFilterType('all')}
            startIcon={<BookmarkIcon />}
            sx={{
              background: filterType === 'all' ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'transparent',
              borderColor: 'rgba(255, 255, 255, 0.5)',
              color: 'white',
              '&:hover': {
                background: filterType === 'all' ? 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)' : 'rgba(255, 255, 255, 0.1)',
              },
            }}
          >
            Все ({favorites.length})
          </Button>
          <Button
            variant={filterType === 'hotel' ? 'contained' : 'outlined'}
            onClick={() => setFilterType('hotel')}
            startIcon={<HotelIcon />}
            sx={{
              background: filterType === 'hotel' ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'transparent',
              borderColor: 'rgba(255, 255, 255, 0.5)',
              color: 'white',
              '&:hover': {
                background: filterType === 'hotel' ? 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)' : 'rgba(255, 255, 255, 0.1)',
              },
            }}
          >
            Отели ({favorites.filter(f => f.type === 'hotel').length})
          </Button>
          <Button
            variant={filterType === 'flight' ? 'contained' : 'outlined'}
            onClick={() => setFilterType('flight')}
            startIcon={<FlightIcon />}
            sx={{
              background: filterType === 'flight' ? 'linear-gradient(135deg, #4ecdc4 0%, #44a08d 100%)' : 'transparent',
              borderColor: 'rgba(255, 255, 255, 0.5)',
              color: 'white',
              '&:hover': {
                background: filterType === 'flight' ? 'linear-gradient(135deg, #44a08d 0%, #4ecdc4 100%)' : 'rgba(255, 255, 255, 0.1)',
              },
            }}
          >
            Авиабилеты ({favorites.filter(f => f.type === 'flight').length})
          </Button>
        </Box>

        {/* Favorites Grid */}
        <Grid container spacing={3}>
          {filteredFavorites.map((item, index) => (
            <Grid item xs={12} sm={6} md={4} key={item.id}>
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <Card
                  sx={{
                    background: 'rgba(255, 255, 255, 0.15)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    borderRadius: 4,
                    overflow: 'hidden',
                    transition: 'all 0.3s ease',
                    cursor: 'pointer',
                    position: 'relative',
                    '&:hover': {
                      transform: 'translateY(-8px)',
                      boxShadow: '0 20px 40px rgba(102, 126, 234, 0.2)',
                    },
                  }}
                  onClick={() => handleItemClick(item)}
                >
                  {/* Header with type indicator */}
                  <Box
                    sx={{
                      background: getTypeColor(item.type),
                      p: 2,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {getTypeIcon(item.type)}
                      <Typography sx={{ color: 'white', fontWeight: 600 }}>
                        {item.type === 'hotel' ? 'Отель' : 'Авиабилет'}
                      </Typography>
                    </Box>
                    <IconButton
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveFavorite(item.id);
                      }}
                      sx={{ color: 'white' }}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Box>

                  {/* Image */}
                  <Box
                    sx={{
                      height: 200,
                      background: getTypeColor(item.type),
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '4rem',
                      position: 'relative',
                    }}
                  >
                    <Box sx={{ fontSize: '4rem' }}>{item.image}</Box>
                    <Chip
                      label={`${item.rating} ⭐`}
                      size="small"
                      sx={{
                        position: 'absolute',
                        top: 12,
                        right: 12,
                        background: 'rgba(255, 255, 255, 0.9)',
                        color: '#1f2937',
                        fontWeight: 600,
                      }}
                    />
                  </Box>

                  {/* Content */}
                  <CardContent sx={{ p: 3 }}>
                    <Typography 
                      variant="h6" 
                      sx={{ 
                        mb: 1, 
                        fontWeight: 700,
                        color: 'white',
                        fontSize: '1.1rem',
                        lineHeight: 1.3,
                      }}
                    >
                      {item.title}
                    </Typography>
                    
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <LocationIcon sx={{ fontSize: 16, color: 'rgba(255, 255, 255, 0.7)', mr: 0.5 }} />
                      <Typography sx={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '0.9rem' }}>
                        {item.location}
                      </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 2 }}>
                      {item.amenities.slice(0, 3).map((amenity, amenityIndex) => (
                        <Chip
                          key={amenityIndex}
                          label={amenity}
                          size="small"
                          sx={{
                            background: 'rgba(255, 255, 255, 0.2)',
                            color: 'white',
                            fontSize: '0.7rem',
                            height: 24,
                          }}
                        />
                      ))}
                      {item.amenities.length > 3 && (
                        <Chip
                          label={`+${item.amenities.length - 3}`}
                          size="small"
                          sx={{
                            background: 'rgba(255, 255, 255, 0.2)',
                            color: 'white',
                            fontSize: '0.7rem',
                            height: 24,
                          }}
                        />
                      )}
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Typography 
                        variant="h6" 
                        sx={{ 
                          color: 'white',
                          fontWeight: 700,
                          fontSize: '1.2rem'
                        }}
                      >
                        от {item.price.toLocaleString()} ₽
                      </Typography>
                      <IconButton
                        onClick={(e) => {
                          e.stopPropagation();
                          // Share functionality
                        }}
                        sx={{ color: 'rgba(255, 255, 255, 0.7)' }}
                      >
                        <ShareIcon />
                      </IconButton>
                    </Box>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>
          ))}
        </Grid>

        {/* Empty State */}
        {filteredFavorites.length === 0 && (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <FavoriteBorderIcon sx={{ fontSize: 80, color: 'rgba(255, 255, 255, 0.3)', mb: 3 }} />
            <Typography variant="h5" sx={{ color: 'white', mb: 2 }}>
              В избранном пока ничего нет
            </Typography>
            <Typography sx={{ color: 'rgba(255, 255, 255, 0.7)', mb: 4 }}>
              Добавляйте понравившиеся отели и авиабилеты в избранное
            </Typography>
            <Button
              variant="contained"
              onClick={() => navigate('/search')}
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
              Найти отели
            </Button>
          </Box>
        )}

        {/* Detail Dialog */}
        <Dialog
          open={dialogOpen}
          onClose={handleCloseDialog}
          maxWidth="md"
          fullWidth
          PaperProps={{
            sx: {
              background: 'rgba(255, 255, 255, 0.95)',
              borderRadius: 4,
            },
          }}
        >
          {selectedItem && (
            <>
              <DialogTitle sx={{ pb: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box sx={{ fontSize: '2rem' }}>{selectedItem.image}</Box>
                  <Box>
                    <Typography variant="h5" sx={{ fontWeight: 700 }}>
                      {selectedItem.title}
                    </Typography>
                    <Typography sx={{ color: 'text.secondary' }}>
                      {selectedItem.location}
                    </Typography>
                  </Box>
                </Box>
              </DialogTitle>
              <DialogContent>
                <Typography sx={{ mb: 2 }}>
                  {selectedItem.description}
                </Typography>
                
                <Typography variant="h6" sx={{ mb: 1 }}>
                  Удобства:
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 3 }}>
                  {selectedItem.amenities.map((amenity, index) => (
                    <Chip
                      key={index}
                      label={amenity}
                      size="small"
                      sx={{
                        background: 'rgba(102, 126, 234, 0.1)',
                        color: '#667eea',
                        border: '1px solid rgba(102, 126, 234, 0.2)',
                      }}
                    />
                  ))}
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <StarIcon sx={{ color: '#ffd700', mr: 0.5 }} />
                    <Typography>
                      {selectedItem.rating} ({selectedItem.reviews} отзывов)
                    </Typography>
                  </Box>
                </Box>

                <Typography variant="h4" sx={{ fontWeight: 700, color: '#667eea' }}>
                  от {selectedItem.price.toLocaleString()} ₽
                </Typography>
              </DialogContent>
              <DialogActions sx={{ p: 3 }}>
                <Button
                  onClick={handleCloseDialog}
                  sx={{ color: 'text.secondary' }}
                >
                  Закрыть
                </Button>
                <Button
                  variant="contained"
                  onClick={() => handleBookNow(selectedItem)}
                  sx={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                    },
                  }}
                >
                  Забронировать
                </Button>
              </DialogActions>
            </>
          )}
        </Dialog>
      </motion.div>
    </Container>
  );
};

export default FavoritesPage; 