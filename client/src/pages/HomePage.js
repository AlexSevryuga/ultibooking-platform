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
  useMediaQuery,
  useTheme,
  Paper,
  IconButton
} from '@mui/material';
import { 
  Search as SearchIcon,
  TrendingUp as TrendingUpIcon,
  Star as StarIcon,
  LocationOn as LocationIcon,
  Flight as FlightIcon,
  Hotel as HotelIcon,
  Payment as PaymentIcon,
  Nature as NatureIcon,
  ArrowForward as ArrowForwardIcon,
  PlayArrow as PlayIcon
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { runAPITests } from '../utils/apiTest';
import AIRecommendations from '../components/features/AIRecommendations';

const mockProperties = [
  {
    id: 1,
    title: 'Эко-отель в Сочи',
    location: 'Сочи, Россия',
    price: 8500,
    rating: 4.8,
    isEco: true,
    tags: ['Экологичный', 'Вид на море', 'Спа'],
    image: '🏨'
  },
  {
    id: 2,
    title: 'Современные апартаменты',
    location: 'Москва, Россия', 
    price: 12000,
    rating: 4.6,
    isEco: false,
    tags: ['Центр', 'Wi-Fi', 'Кухня'],
    image: '🏢'
  },
  {
    id: 3,
    title: 'Уютная дача в горах',
    location: 'Алтай, Россия',
    price: 5500,
    rating: 4.9,
    isEco: true,
    tags: ['Природа', 'Баня', 'Тишина'],
    image: '🏔️'
  },
  {
    id: 4,
    title: 'Люкс-вилла на Бали',
    location: 'Бали, Индонезия',
    price: 25000,
    rating: 4.9,
    isEco: true,
    tags: ['Океан', 'Бассейн', 'Сервис'],
    image: '🏖️'
  },
  {
    id: 5,
    title: 'Коттедж в Подмосковье',
    location: 'Подмосковье, Россия',
    price: 8000,
    rating: 4.7,
    isEco: false,
    tags: ['Загород', 'Мангал', 'Парковка'],
    image: '🏡'
  },
  {
    id: 6,
    title: 'Апартаменты в центре СПб',
    location: 'Санкт-Петербург, Россия',
    price: 15000,
    rating: 4.8,
    isEco: false,
    tags: ['Невский', 'Метро', 'Достопримечательности'],
    image: '🏛️'
  }
];

const features = [
  {
    icon: <HotelIcon sx={{ fontSize: 40, color: '#667eea' }} />,
    title: 'Умный поиск отелей',
    description: 'ИИ подбирает идеальные варианты по вашим предпочтениям',
    gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
  },
  {
    icon: <FlightIcon sx={{ fontSize: 40, color: '#4ecdc4' }} />,
    title: 'Авиабилеты с ИИ',
    description: 'Автоматический поиск лучших цен и маршрутов',
    gradient: 'linear-gradient(135deg, #4ecdc4 0%, #44a08d 100%)'
  },
  {
    icon: <PaymentIcon sx={{ fontSize: 40, color: '#ff6b6b' }} />,
    title: 'Криптоплатежи',
    description: 'Безопасные платежи в криптовалюте',
    gradient: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%)'
  },
  {
    icon: <NatureIcon sx={{ fontSize: 40, color: '#51cf66' }} />,
    title: 'Эко-туризм',
    description: 'Экологичные путешествия для заботы о планете',
    gradient: 'linear-gradient(135deg, #51cf66 0%, #40c057 100%)'
  }
];

function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();

  const handleSearch = () => {
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/search');
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', pt: 2 }}>
      {/* Hero Section */}
      <Container maxWidth="xl">
        <Box sx={{ textAlign: 'center', py: { xs: 4, md: 8 } }}>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <Typography 
              variant="h1" 
              sx={{ 
                mb: 3,
                fontSize: { xs: '2.5rem', sm: '3.5rem', md: '4.5rem' },
                fontWeight: 800,
                color: 'white',
                lineHeight: 1.1,
                textShadow: '0 4px 8px rgba(0,0,0,0.5)',
              }}
            >
              Путешествуйте с ИИ
            </Typography>
            
            <Typography 
              variant="h2" 
              sx={{ 
                mb: 6,
                fontSize: { xs: '1.2rem', sm: '1.5rem', md: '1.8rem' },
                color: 'white',
                fontWeight: 400,
                maxWidth: '800px',
                mx: 'auto',
                lineHeight: 1.4,
                textShadow: '0 1px 2px rgba(0,0,0,0.5)',
              }}
            >
              Умная платформа для бронирования отелей, авиабилетов и экскурсий с использованием искусственного интеллекта
            </Typography>
          </motion.div>

          {/* Search Section */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <Paper
              elevation={0}
              sx={{
                background: 'rgba(255, 255, 255, 0.15)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: 4,
                p: { xs: 3, md: 4 },
                maxWidth: '600px',
                mx: 'auto',
                mb: 6,
              }}
            >
              <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2 }}>
                <TextField
                  fullWidth
                  placeholder="Куда хотите поехать?"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      background: 'rgba(255, 255, 255, 0.9)',
                      borderRadius: 3,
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
                  }}
                />
                <Button
                  variant="contained"
                  onClick={handleSearch}
                  startIcon={<SearchIcon />}
                  sx={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    px: 4,
                    py: 1.5,
                    borderRadius: 3,
                    fontWeight: 600,
                    textTransform: 'none',
                    fontSize: '1.1rem',
                    minWidth: { xs: '100%', sm: 'auto' },
                    '&:hover': {
                      background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                      transform: 'translateY(-2px)',
                    },
                  }}
                >
                  Найти
                </Button>
              </Box>
            </Paper>
            
            {/* API Test Button */}
            <Box sx={{ mt: 2, textAlign: 'center' }}>
              <Button
                variant="outlined"
                onClick={runAPITests}
                size="small"
                sx={{
                  borderColor: 'rgba(255, 255, 255, 0.5)',
                  color: 'white',
                  '&:hover': {
                    borderColor: 'white',
                    background: 'rgba(255, 255, 255, 0.1)',
                  },
                }}
              >
                🧪 Тест API
              </Button>
            </Box>
          </motion.div>

          {/* Features Section */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            <Grid container spacing={3} sx={{ mb: 8 }}>
              {features.map((feature, index) => (
                <Grid item xs={12} sm={6} md={3} key={index}>
                  <Card
                    sx={{
                      background: 'rgba(255, 255, 255, 0.15)',
                      border: '1px solid rgba(255, 255, 255, 0.2)',
                      borderRadius: 4,
                      p: 3,
                      textAlign: 'center',
                      transition: 'all 0.3s ease',
                      cursor: 'pointer',
                      '&:hover': {
                        transform: 'translateY(-8px)',
                        boxShadow: '0 20px 40px rgba(102, 126, 234, 0.2)',
                      },
                    }}
                  >
                    <Box sx={{ mb: 2 }}>
                      {feature.icon}
                    </Box>
                    <Typography 
                      variant="h6" 
                      sx={{ 
                        mb: 1, 
                        fontWeight: 700,
                        color: 'white',
                        fontSize: { xs: '1rem', md: '1.1rem' }
                      }}
                    >
                      {feature.title}
                    </Typography>
                    <Typography 
                      variant="body2" 
                      sx={{ 
                        color: 'white',
                        fontSize: { xs: '0.9rem', md: '1rem' },
                      }}
                    >
                      {feature.description}
                    </Typography>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </motion.div>
        </Box>
      </Container>

      {/* AI Recommendations Section */}
      <Container maxWidth="xl">
        <AIRecommendations />
      </Container>

      {/* Popular Properties Section */}
      <Container maxWidth="xl">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
        >
          <Box sx={{ textAlign: 'center', mb: 6 }}>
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
              Популярные направления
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
              Откройте для себя лучшие места для отдыха, подобранные ИИ
            </Typography>
          </Box>

          <Grid container spacing={3}>
            {mockProperties.slice(0, 6).map((property, index) => (
              <Grid item xs={12} sm={6} md={4} key={property.id}>
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.1 * index }}
                >
                  <Card
                    sx={{
                      background: 'rgba(255, 255, 255, 0.15)',
                      border: '1px solid rgba(255, 255, 255, 0.2)',
                      borderRadius: 4,
                      overflow: 'hidden',
                      transition: 'all 0.3s ease',
                      cursor: 'pointer',
                      '&:hover': {
                        transform: 'translateY(-8px)',
                        boxShadow: '0 20px 40px rgba(102, 126, 234, 0.2)',
                      },
                    }}
                    onClick={() => navigate(`/property/${property.id}`)}
                  >
                    <Box
                      sx={{
                        height: 200,
                        background: `linear-gradient(135deg, ${property.isEco ? '#51cf66' : '#667eea'} 0%, ${property.isEco ? '#40c057' : '#764ba2'} 100%)`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '4rem',
                        position: 'relative',
                      }}
                    >
                      <Box sx={{ fontSize: '4rem' }}>{property.image}</Box>
                      {property.isEco && (
                        <Chip
                          label="Эко"
                          size="small"
                          sx={{
                            position: 'absolute',
                            top: 12,
                            right: 12,
                            background: 'rgba(255, 255, 255, 0.9)',
                            color: '#51cf66',
                            fontWeight: 600,
                          }}
                        />
                      )}
                    </Box>
                    
                    <CardContent sx={{ p: 3 }}>
                      <Typography 
                        variant="h6" 
                        sx={{ 
                          mb: 1, 
                          fontWeight: 700,
                          color: 'white',
                          fontSize: '1.1rem'
                        }}
                      >
                        {property.title}
                      </Typography>
                      
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <LocationIcon sx={{ fontSize: 16, color: 'rgba(255, 255, 255, 0.7)', mr: 0.5 }} />
                        <Typography 
                          variant="body2" 
                          sx={{ color: 'rgba(255, 255, 255, 0.7)' }}
                        >
                          {property.location}
                        </Typography>
                      </Box>
                      
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <StarIcon sx={{ fontSize: 16, color: '#ffd700', mr: 0.5 }} />
                          <Typography 
                            variant="body2" 
                            sx={{ color: 'rgba(255, 255, 255, 0.9)', fontWeight: 600 }}
                          >
                            {property.rating}
                          </Typography>
                        </Box>
                        <Typography 
                          variant="h6" 
                          sx={{ 
                            color: 'white',
                            fontWeight: 700,
                            fontSize: '1.2rem'
                          }}
                        >
                          от {property.price.toLocaleString()} ₽
                        </Typography>
                      </Box>
                      
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {property.tags.slice(0, 2).map((tag, tagIndex) => (
                          <Chip
                            key={tagIndex}
                            label={tag}
                            size="small"
                            sx={{
                              background: 'rgba(255, 255, 255, 0.2)',
                              color: 'white',
                              fontSize: '0.7rem',
                              height: 24,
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
        </motion.div>
      </Container>

      {/* CTA Section */}
      <Container maxWidth="xl">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
        >
          <Box 
            sx={{ 
              textAlign: 'center', 
              py: { xs: 6, md: 10 },
              mt: 8,
              background: 'rgba(255, 255, 255, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              borderRadius: 4,
            }}
          >
            <Typography 
              variant="h2" 
              sx={{ 
                mb: 3,
                fontSize: { xs: '2rem', sm: '2.5rem', md: '3rem' },
                fontWeight: 700,
                color: 'white',
                textShadow: '0 1px 2px rgba(0,0,0,0.5)',
              }}
            >
              Готовы к путешествию?
            </Typography>
            
            <Typography 
              variant="body1" 
              sx={{ 
                mb: 4,
                color: 'white',
                fontSize: '1.2rem',
                maxWidth: '600px',
                mx: 'auto',
                textShadow: '0 1px 2px rgba(0,0,0,0.5)',
              }}
            >
              Начните планировать свое идеальное путешествие прямо сейчас
            </Typography>
            
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                size="large"
                onClick={() => navigate('/search')}
                endIcon={<ArrowForwardIcon />}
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
                Начать поиск
              </Button>
              
              <Button
                variant="outlined"
                size="large"
                onClick={() => navigate('/crypto')}
                startIcon={<PaymentIcon />}
                sx={{
                  borderColor: 'rgba(255, 255, 255, 0.5)',
                  color: 'white',
                  px: 4,
                  py: 1.5,
                  borderRadius: 3,
                  fontWeight: 600,
                  textTransform: 'none',
                  fontSize: '1.1rem',
                  '&:hover': {
                    borderColor: 'white',
                    background: 'rgba(255, 255, 255, 0.1)',
                    transform: 'translateY(-2px)',
                  },
                }}
              >
                Криптоплатежи
              </Button>
            </Box>
          </Box>
        </motion.div>
      </Container>
    </Box>
  );
}

export default HomePage;
