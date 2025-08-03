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
  Avatar,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Divider,
  IconButton,
  useMediaQuery,
  useTheme
} from '@mui/material';
import { 
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  LocationOn as LocationIcon,
  Edit as EditIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Favorite as FavoriteIcon,
  History as HistoryIcon,
  Star as StarIcon,
  Hotel as HotelIcon,
  Flight as FlightIcon,
  Payment as PaymentIcon
} from '@mui/icons-material';
import { motion } from 'framer-motion';

const ProfilePage = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [userData, setUserData] = useState({
    name: 'Алексей Петров',
    email: 'aleksey@example.com',
    phone: '+7 (999) 123-45-67',
    location: 'Москва, Россия',
    avatar: '👤',
    memberSince: '2023',
    totalBookings: 15,
    totalSpent: 125000,
    loyaltyPoints: 2500
  });

  const [editData, setEditData] = useState(userData);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleEdit = () => {
    setIsEditing(true);
    setEditData(userData);
  };

  const handleSave = () => {
    setUserData(editData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditData(userData);
  };

  const handleInputChange = (field, value) => {
    setEditData(prev => ({ ...prev, [field]: value }));
  };

  const mockBookings = [
    {
      id: 1,
      type: 'hotel',
      title: 'Эко-отель в Сочи',
      date: '2024-01-15',
      status: 'completed',
      price: 8500,
      rating: 5
    },
    {
      id: 2,
      type: 'flight',
      title: 'Москва → Санкт-Петербург',
      date: '2024-02-20',
      status: 'upcoming',
      price: 3500,
      rating: null
    },
    {
      id: 3,
      type: 'hotel',
      title: 'Апартаменты в центре СПб',
      date: '2024-03-10',
      status: 'upcoming',
      price: 12000,
      rating: null
    }
  ];

  const mockFavorites = [
    {
      id: 1,
      type: 'hotel',
      title: 'Люкс-вилла на Бали',
      location: 'Бали, Индонезия',
      price: 25000,
      image: '🏖️'
    },
    {
      id: 2,
      type: 'hotel',
      title: 'Уютная дача в горах',
      location: 'Алтай, Россия',
      price: 5500,
      image: '🏔️'
    }
  ];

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
            Мой профиль
          </Typography>
        </Box>

        <Grid container spacing={3}>
          {/* Profile Card */}
          <Grid item xs={12} md={4}>
            <Card
              sx={{
                background: 'rgba(255, 255, 255, 0.15)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: 4,
                p: 3,
                textAlign: 'center',
                height: 'fit-content',
              }}
            >
              <Avatar
                sx={{
                  width: 120,
                  height: 120,
                  mx: 'auto',
                  mb: 3,
                  fontSize: '3rem',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                }}
              >
                {userData.avatar}
              </Avatar>

              {!isEditing ? (
                <>
                  <Typography variant="h5" sx={{ mb: 2, color: 'white', fontWeight: 600 }}>
                    {userData.name}
                  </Typography>
                  
                  <Box sx={{ mb: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1, justifyContent: 'center' }}>
                      <EmailIcon sx={{ mr: 1, color: 'rgba(255, 255, 255, 0.7)' }} />
                      <Typography sx={{ color: 'rgba(255, 255, 255, 0.9)' }}>
                        {userData.email}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1, justifyContent: 'center' }}>
                      <PhoneIcon sx={{ mr: 1, color: 'rgba(255, 255, 255, 0.7)' }} />
                      <Typography sx={{ color: 'rgba(255, 255, 255, 0.9)' }}>
                        {userData.phone}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <LocationIcon sx={{ mr: 1, color: 'rgba(255, 255, 255, 0.7)' }} />
                      <Typography sx={{ color: 'rgba(255, 255, 255, 0.9)' }}>
                        {userData.location}
                      </Typography>
                    </Box>
                  </Box>

                  <Button
                    variant="outlined"
                    startIcon={<EditIcon />}
                    onClick={handleEdit}
                    sx={{
                      borderColor: 'rgba(255, 255, 255, 0.5)',
                      color: 'white',
                      '&:hover': {
                        borderColor: 'white',
                        background: 'rgba(255, 255, 255, 0.1)',
                      },
                    }}
                  >
                    Редактировать
                  </Button>
                </>
              ) : (
                <>
                  <TextField
                    fullWidth
                    label="Имя"
                    value={editData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    sx={{ mb: 2 }}
                  />
                  <TextField
                    fullWidth
                    label="Email"
                    value={editData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    sx={{ mb: 2 }}
                  />
                  <TextField
                    fullWidth
                    label="Телефон"
                    value={editData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    sx={{ mb: 2 }}
                  />
                  <TextField
                    fullWidth
                    label="Город"
                    value={editData.location}
                    onChange={(e) => handleInputChange('location', e.target.value)}
                    sx={{ mb: 3 }}
                  />
                  
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                      variant="contained"
                      startIcon={<SaveIcon />}
                      onClick={handleSave}
                      sx={{
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        color: 'white',
                        '&:hover': {
                          background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                        },
                      }}
                    >
                      Сохранить
                    </Button>
                    <Button
                      variant="outlined"
                      startIcon={<CancelIcon />}
                      onClick={handleCancel}
                      sx={{
                        borderColor: 'rgba(255, 255, 255, 0.5)',
                        color: 'white',
                        '&:hover': {
                          borderColor: 'white',
                          background: 'rgba(255, 255, 255, 0.1)',
                        },
                      }}
                    >
                      Отмена
                    </Button>
                  </Box>
                </>
              )}
            </Card>

            {/* Stats Card */}
            <Card
              sx={{
                background: 'rgba(255, 255, 255, 0.15)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: 4,
                p: 3,
                mt: 3,
              }}
            >
              <Typography variant="h6" sx={{ mb: 2, color: 'white', fontWeight: 600 }}>
                Статистика
              </Typography>
              
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" sx={{ color: 'white', fontWeight: 700 }}>
                      {userData.totalBookings}
                    </Typography>
                    <Typography sx={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '0.9rem' }}>
                      Бронирований
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={6}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" sx={{ color: 'white', fontWeight: 700 }}>
                      {userData.loyaltyPoints}
                    </Typography>
                    <Typography sx={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '0.9rem' }}>
                      Бонусов
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </Card>
          </Grid>

          {/* Content Tabs */}
          <Grid item xs={12} md={8}>
            <Card
              sx={{
                background: 'rgba(255, 255, 255, 0.15)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: 4,
              }}
            >
              <Tabs
                value={activeTab}
                onChange={handleTabChange}
                sx={{
                  '& .MuiTab-root': {
                    color: 'rgba(255, 255, 255, 0.7)',
                    '&.Mui-selected': {
                      color: 'white',
                    },
                  },
                  '& .MuiTabs-indicator': {
                    backgroundColor: 'white',
                  },
                }}
              >
                <Tab label="Бронирования" icon={<HistoryIcon />} iconPosition="start" />
                <Tab label="Избранное" icon={<FavoriteIcon />} iconPosition="start" />
                <Tab label="Отзывы" icon={<StarIcon />} iconPosition="start" />
              </Tabs>

              <Box sx={{ p: 3 }}>
                {activeTab === 0 && (
                  <List>
                    {mockBookings.map((booking, index) => (
                      <React.Fragment key={booking.id}>
                        <ListItem
                          sx={{
                            background: 'rgba(255, 255, 255, 0.1)',
                            borderRadius: 2,
                            mb: 1,
                          }}
                        >
                          <ListItemAvatar>
                            <Avatar sx={{ 
                              background: booking.type === 'hotel' 
                                ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                                : 'linear-gradient(135deg, #4ecdc4 0%, #44a08d 100%)'
                            }}>
                              {booking.type === 'hotel' ? <HotelIcon /> : <FlightIcon />}
                            </Avatar>
                          </ListItemAvatar>
                          <ListItemText
                            primary={
                              <Typography sx={{ color: 'white', fontWeight: 600 }}>
                                {booking.title}
                              </Typography>
                            }
                            secondary={
                              <Box>
                                <Typography sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                                  Дата: {new Date(booking.date).toLocaleDateString('ru-RU')}
                                </Typography>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                                  <Chip
                                    label={booking.status === 'completed' ? 'Завершено' : 'Предстоит'}
                                    size="small"
                                    sx={{
                                      background: booking.status === 'completed' 
                                        ? 'rgba(76, 175, 80, 0.2)' 
                                        : 'rgba(255, 193, 7, 0.2)',
                                      color: booking.status === 'completed' ? '#4caf50' : '#ffc107',
                                      border: '1px solid',
                                      borderColor: booking.status === 'completed' ? '#4caf50' : '#ffc107',
                                    }}
                                  />
                                  <Typography sx={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                                    {booking.price.toLocaleString()} ₽
                                  </Typography>
                                </Box>
                              </Box>
                            }
                          />
                          {booking.rating && (
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                              <StarIcon sx={{ color: '#ffd700', mr: 0.5 }} />
                              <Typography sx={{ color: 'white' }}>
                                {booking.rating}
                              </Typography>
                            </Box>
                          )}
                        </ListItem>
                        {index < mockBookings.length - 1 && <Divider sx={{ my: 1, opacity: 0.3 }} />}
                      </React.Fragment>
                    ))}
                  </List>
                )}

                {activeTab === 1 && (
                  <Grid container spacing={2}>
                    {mockFavorites.map((favorite) => (
                      <Grid item xs={12} sm={6} key={favorite.id}>
                        <Card
                          sx={{
                            background: 'rgba(255, 255, 255, 0.1)',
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
                              height: 120,
                              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '3rem',
                              borderRadius: '12px 12px 0 0',
                            }}
                          >
                            {favorite.image}
                          </Box>
                          <CardContent>
                            <Typography variant="h6" sx={{ color: 'white', fontWeight: 600, mb: 1 }}>
                              {favorite.title}
                            </Typography>
                            <Typography sx={{ color: 'rgba(255, 255, 255, 0.7)', mb: 1 }}>
                              {favorite.location}
                            </Typography>
                            <Typography sx={{ color: 'white', fontWeight: 600 }}>
                              от {favorite.price.toLocaleString()} ₽
                            </Typography>
                          </CardContent>
                        </Card>
                      </Grid>
                    ))}
                  </Grid>
                )}

                {activeTab === 2 && (
                  <Box sx={{ textAlign: 'center', py: 4 }}>
                    <StarIcon sx={{ fontSize: 60, color: 'rgba(255, 255, 255, 0.3)', mb: 2 }} />
                    <Typography variant="h6" sx={{ color: 'white', mb: 1 }}>
                      У вас пока нет отзывов
                    </Typography>
                    <Typography sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                      После завершения бронирования вы сможете оставить отзыв
                    </Typography>
                  </Box>
                )}
              </Box>
            </Card>
          </Grid>
        </Grid>
      </motion.div>
    </Container>
  );
};

export default ProfilePage; 