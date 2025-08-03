import React, { useState } from 'react';
import { 
  Container, 
  Box, 
  Card, 
  CardContent,
  Button, 
  Typography,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  ListItemIcon,
  Avatar,
  Chip,
  IconButton,
  Badge,
  Tabs,
  Tab,
  useMediaQuery,
  useTheme,
  Divider
} from '@mui/material';
import { 
  Notifications as NotificationsIcon,
  NotificationsActive as NotificationsActiveIcon,
  NotificationsNone as NotificationsNoneIcon,
  Delete as DeleteIcon,
  MarkEmailRead as MarkEmailReadIcon,
  MarkEmailUnread as MarkEmailUnreadIcon,
  Hotel as HotelIcon,
  Flight as FlightIcon,
  Payment as PaymentIcon,
  Event as EventIcon,
  LocalOffer as LocalOfferIcon,
  Info as InfoIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon
} from '@mui/icons-material';
import { motion } from 'framer-motion';

const NotificationsPage = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      type: 'booking',
      title: 'Бронирование подтверждено',
      message: 'Ваше бронирование в отеле "Эко-отель в Сочи" подтверждено на 15-20 января 2024',
      timestamp: '2024-01-10T10:30:00',
      read: false,
      priority: 'high',
      icon: 'hotel',
      action: 'view_booking'
    },
    {
      id: 2,
      type: 'payment',
      title: 'Оплата прошла успешно',
      message: 'Оплата за бронирование в размере 8,500 ₽ прошла успешно',
      timestamp: '2024-01-10T09:15:00',
      read: false,
      priority: 'medium',
      icon: 'payment',
      action: 'view_receipt'
    },
    {
      id: 3,
      type: 'promo',
      title: 'Специальное предложение',
      message: 'Скидка 20% на все отели в Сочи до конца месяца!',
      timestamp: '2024-01-09T14:20:00',
      read: true,
      priority: 'low',
      icon: 'offer',
      action: 'view_offer'
    },
    {
      id: 4,
      type: 'reminder',
      title: 'Напоминание о поездке',
      message: 'Через 3 дня у вас запланирована поездка в Сочи',
      timestamp: '2024-01-09T08:45:00',
      read: true,
      priority: 'medium',
      icon: 'event',
      action: 'view_trip'
    },
    {
      id: 5,
      type: 'flight',
      title: 'Изменение рейса',
      message: 'Ваш рейс Москва-Сочи перенесен на 2 часа позже',
      timestamp: '2024-01-08T16:30:00',
      read: false,
      priority: 'high',
      icon: 'flight',
      action: 'view_flight'
    },
    {
      id: 6,
      type: 'system',
      title: 'Обновление приложения',
      message: 'Доступна новая версия приложения с улучшенным интерфейсом',
      timestamp: '2024-01-08T12:00:00',
      read: true,
      priority: 'low',
      icon: 'info',
      action: 'update_app'
    },
    {
      id: 7,
      type: 'booking',
      title: 'Отмена бронирования',
      message: 'Ваше бронирование в отеле "Горный курорт" отменено',
      timestamp: '2024-01-07T11:20:00',
      read: true,
      priority: 'high',
      icon: 'hotel',
      action: 'view_booking'
    },
    {
      id: 8,
      type: 'promo',
      title: 'Бонусные баллы',
      message: 'Вы получили 500 бонусных баллов за ваше последнее бронирование',
      timestamp: '2024-01-07T09:30:00',
      read: true,
      priority: 'medium',
      icon: 'offer',
      action: 'view_rewards'
    }
  ]);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleMarkAsRead = (id) => {
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === id 
          ? { ...notification, read: true }
          : notification
      )
    );
  };

  const handleMarkAllAsRead = () => {
    setNotifications(prev => 
      prev.map(notification => ({ ...notification, read: true }))
    );
  };

  const handleDeleteNotification = (id) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id));
  };

  const handleDeleteAll = () => {
    setNotifications([]);
  };

  const getIcon = (iconType) => {
    switch (iconType) {
      case 'hotel':
        return <HotelIcon />;
      case 'flight':
        return <FlightIcon />;
      case 'payment':
        return <PaymentIcon />;
      case 'event':
        return <EventIcon />;
      case 'offer':
        return <LocalOfferIcon />;
      case 'info':
        return <InfoIcon />;
      default:
        return <NotificationsIcon />;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return '#f44336';
      case 'medium':
        return '#ff9800';
      case 'low':
        return '#4caf50';
      default:
        return '#757575';
    }
  };

  const getPriorityLabel = (priority) => {
    switch (priority) {
      case 'high':
        return 'Важно';
      case 'medium':
        return 'Средне';
      case 'low':
        return 'Низко';
      default:
        return 'Обычно';
    }
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 1) {
      return 'Только что';
    } else if (diffInHours < 24) {
      return `${diffInHours} ч назад`;
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return `${diffInDays} дн назад`;
    }
  };

  const filteredNotifications = notifications.filter(notification => {
    if (activeTab === 0) return !notification.read; // Непрочитанные
    if (activeTab === 1) return notification.read; // Прочитанные
    return true; // Все
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <Container maxWidth="md" sx={{ py: { xs: 2, md: 4 } }}>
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
            Уведомления
          </Typography>
          <Typography 
            variant="body1" 
            sx={{ 
              color: 'white',
              fontSize: '1.2rem',
              textShadow: '0 1px 2px rgba(0,0,0,0.5)',
            }}
          >
            Будьте в курсе всех событий
          </Typography>
        </Box>

        {/* Stats Card */}
        <Card
          sx={{
            background: 'rgba(255, 255, 255, 0.15)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            borderRadius: 4,
            p: 3,
            mb: 3,
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Badge badgeContent={unreadCount} color="error">
                <NotificationsActiveIcon sx={{ fontSize: 40, color: 'white' }} />
              </Badge>
              <Box>
                <Typography variant="h6" sx={{ color: 'white', fontWeight: 600 }}>
                  {notifications.length} уведомлений
                </Typography>
                <Typography sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                  {unreadCount} непрочитанных
                </Typography>
              </Box>
            </Box>
            
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <Button
                variant="outlined"
                onClick={handleMarkAllAsRead}
                startIcon={<MarkEmailReadIcon />}
                sx={{
                  borderColor: 'rgba(255, 255, 255, 0.5)',
                  color: 'white',
                  '&:hover': {
                    borderColor: 'white',
                    background: 'rgba(255, 255, 255, 0.1)',
                  },
                }}
              >
                Прочитать все
              </Button>
              <Button
                variant="outlined"
                onClick={handleDeleteAll}
                startIcon={<DeleteIcon />}
                sx={{
                  borderColor: 'rgba(255, 255, 255, 0.5)',
                  color: 'white',
                  '&:hover': {
                    borderColor: 'white',
                    background: 'rgba(255, 255, 255, 0.1)',
                  },
                }}
              >
                Удалить все
              </Button>
            </Box>
          </Box>
        </Card>

        {/* Tabs */}
        <Card
          sx={{
            background: 'rgba(255, 255, 255, 0.15)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            borderRadius: 4,
            overflow: 'hidden',
          }}
        >
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            sx={{
              '& .MuiTab-root': {
                color: 'rgba(255, 255, 255, 0.7)',
                fontSize: '1.1rem',
                fontWeight: 600,
                '&.Mui-selected': {
                  color: 'white',
                },
              },
              '& .MuiTabs-indicator': {
                backgroundColor: 'white',
                height: 3,
              },
            }}
          >
            <Tab 
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <NotificationsActiveIcon />
                  Непрочитанные
                  {unreadCount > 0 && (
                    <Chip
                      label={unreadCount}
                      size="small"
                      sx={{
                        background: '#f44336',
                        color: 'white',
                        fontSize: '0.7rem',
                        height: 20,
                        minWidth: 20,
                      }}
                    />
                  )}
                </Box>
              } 
            />
            <Tab 
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <MarkEmailReadIcon />
                  Прочитанные
                </Box>
              } 
            />
            <Tab 
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <NotificationsIcon />
                  Все
                </Box>
              } 
            />
          </Tabs>

          <CardContent sx={{ p: 0 }}>
            {filteredNotifications.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 8 }}>
                <NotificationsNoneIcon sx={{ fontSize: 80, color: 'rgba(255, 255, 255, 0.3)', mb: 3 }} />
                <Typography variant="h6" sx={{ color: 'white', mb: 1 }}>
                  Уведомлений нет
                </Typography>
                <Typography sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                  {activeTab === 0 ? 'Все уведомления прочитаны' : 'Уведомления появятся здесь'}
                </Typography>
              </Box>
            ) : (
              <List sx={{ p: 0 }}>
                {filteredNotifications.map((notification, index) => (
                  <motion.div
                    key={notification.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                  >
                    <ListItem
                      sx={{
                        background: notification.read 
                          ? 'rgba(255, 255, 255, 0.05)' 
                          : 'rgba(255, 255, 255, 0.1)',
                        borderLeft: `4px solid ${getPriorityColor(notification.priority)}`,
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          background: 'rgba(255, 255, 255, 0.15)',
                        },
                      }}
                    >
                      <ListItemAvatar>
                        <Avatar
                          sx={{
                            background: getPriorityColor(notification.priority),
                            color: 'white',
                          }}
                        >
                          {getIcon(notification.icon)}
                        </Avatar>
                      </ListItemAvatar>
                      
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                            <Typography
                              sx={{
                                color: 'white',
                                fontWeight: notification.read ? 400 : 600,
                                fontSize: '1rem',
                              }}
                            >
                              {notification.title}
                            </Typography>
                            <Chip
                              label={getPriorityLabel(notification.priority)}
                              size="small"
                              sx={{
                                background: `${getPriorityColor(notification.priority)}20`,
                                color: getPriorityColor(notification.priority),
                                border: `1px solid ${getPriorityColor(notification.priority)}`,
                                fontSize: '0.7rem',
                                height: 20,
                              }}
                            />
                          </Box>
                        }
                        secondary={
                          <Box>
                            <Typography
                              sx={{
                                color: 'rgba(255, 255, 255, 0.8)',
                                fontSize: '0.9rem',
                                mb: 1,
                              }}
                            >
                              {notification.message}
                            </Typography>
                            <Typography
                              sx={{
                                color: 'rgba(255, 255, 255, 0.6)',
                                fontSize: '0.8rem',
                              }}
                            >
                              {formatTimestamp(notification.timestamp)}
                            </Typography>
                          </Box>
                        }
                      />
                      
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        {!notification.read && (
                          <IconButton
                            onClick={() => handleMarkAsRead(notification.id)}
                            sx={{ color: 'rgba(255, 255, 255, 0.7)' }}
                          >
                            <MarkEmailReadIcon />
                          </IconButton>
                        )}
                        <IconButton
                          onClick={() => handleDeleteNotification(notification.id)}
                          sx={{ color: 'rgba(255, 255, 255, 0.7)' }}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Box>
                    </ListItem>
                    {index < filteredNotifications.length - 1 && (
                      <Divider sx={{ opacity: 0.3 }} />
                    )}
                  </motion.div>
                ))}
              </List>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </Container>
  );
};

export default NotificationsPage; 