import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  LinearProgress,
  Badge,
  Avatar,
  Chip,
  Dialog,
  DialogContent,
  DialogTitle,
  Grid,
  Button,
  IconButton,
  Fab,
  Zoom,
  useMediaQuery,
  useTheme
} from '@mui/material';
import {
  Star as StarIcon,
  EmojiEvents as TrophyIcon,
  LocalFireDepartment as FireIcon,
  Flight as FlightIcon,
  Hotel as HotelIcon,
  Nature as EcoIcon,
  Savings as SavingsIcon,
  Timeline as TimelineIcon,
  Close as CloseIcon,
  Share as ShareIcon,
  WhatsApp as WhatsAppIcon,
  Telegram as TelegramIcon,
  Twitter as TwitterIcon
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';

const GamificationSystem = ({ userId, onAchievementUnlocked }) => {
  const [userStats, setUserStats] = useState({
    level: 5,
    xp: 2340,
    xpToNext: 2660,
    totalBookings: 12,
    totalSavings: 24500,
    currentStreak: 8,
    maxStreak: 15,
    ecoScore: 78
  });
  
  const [achievements, setAchievements] = useState([]);
  const [showAchievement, setShowAchievement] = useState(null);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [newAchievement, setNewAchievement] = useState(null);
  
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  // Все возможные достижения (в стиле Hopper)
  const allAchievements = [
    {
      id: 'first_booking',
      title: 'Первый шаг',
      description: 'Совершите первое бронирование',
      icon: <HotelIcon />,
      reward: 100,
      unlocked: true,
      rarity: 'common'
    },
    {
      id: 'price_predictor',
      title: 'Предсказатель цен',
      description: 'Используйте AI прогноз 10 раз',
      icon: <TimelineIcon />,
      reward: 250,
      unlocked: true,
      rarity: 'rare'
    },
    {
      id: 'eco_warrior',
      title: 'Эко-воин',
      description: 'Выберите 5 экологичных вариантов',
      icon: <EcoIcon />,
      reward: 300,
      unlocked: false,
      rarity: 'epic'
    },
    {
      id: 'streak_master',
      title: 'Мастер серий',
      description: 'Достигните 10-дневной серии',
      icon: <FireIcon />,
      reward: 500,
      unlocked: true,
      rarity: 'legendary'
    },
    {
      id: 'savings_champion',
      title: 'Чемпион экономии',
      description: 'Сэкономьте ₽10,000',
      icon: <SavingsIcon />,
      reward: 400,
      unlocked: true,
      rarity: 'epic'
    },
    {
      id: 'globe_trotter',
      title: 'Путешественник',
      description: 'Посетите 10 городов',
      icon: <FlightIcon />,
      reward: 600,
      unlocked: false,
      rarity: 'legendary'
    }
  ];

  // Лидерборд (мок данные)
  const leaderboard = [
    { id: 1, name: 'Алексей К.', avatar: null, xp: 5840, level: 8, savings: 45200 },
    { id: 2, name: 'Мария В.', avatar: null, xp: 4920, level: 7, savings: 38900 },
    { id: 3, name: 'Вы', avatar: null, xp: userStats.xp, level: userStats.level, savings: userStats.totalSavings },
    { id: 4, name: 'Дмитрий С.', avatar: null, xp: 3560, level: 6, savings: 22100 },
    { id: 5, name: 'Анна Л.', avatar: null, xp: 2890, level: 5, savings: 19800 }
  ];

  useEffect(() => {
    // Проверяем новые достижения при загрузке
    const unlockedAchievements = allAchievements.filter(a => a.unlocked);
    setAchievements(unlockedAchievements);
    
    // Симуляция получения нового достижения
    const timer = setTimeout(() => {
      simulateNewAchievement();
    }, 3000);
    
    return () => clearTimeout(timer);
  }, []);

  const simulateNewAchievement = () => {
    const newAchiev = allAchievements.find(a => a.id === 'eco_warrior');
    if (!newAchiev.unlocked) {
      newAchiev.unlocked = true;
      setNewAchievement(newAchiev);
      setAchievements(prev => [...prev, newAchiev]);
      
      // Конфетти эффект
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#FFD700', '#FF6B35', '#4CAF50']
      });
      
      // Обновляем XP
      setUserStats(prev => ({
        ...prev,
        xp: prev.xp + newAchiev.reward
      }));
      
      if (onAchievementUnlocked) {
        onAchievementUnlocked(newAchiev);
      }
    }
  };

  const getRarityColor = (rarity) => {
    switch (rarity) {
      case 'common': return '#9E9E9E';
      case 'rare': return '#2196F3';
      case 'epic': return '#9C27B0';
      case 'legendary': return '#FF9800';
      default: return '#9E9E9E';
    }
  };

  const getLevelProgress = () => {
    return (userStats.xp / (userStats.xp + userStats.xpToNext)) * 100;
  };

  const shareAchievement = (achievement, platform) => {
    const text = `🏆 Я получил достижение "${achievement.title}" в UltiBooking! Уже сэкономил ₽${userStats.totalSavings.toLocaleString()} на путешествиях`;
    const url = 'https://ultibooking.app';
    
    switch (platform) {
      case 'whatsapp':
        window.open(`https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`);
        break;
      case 'telegram':
        window.open(`https://t.me/share/url?url=${url}&text=${encodeURIComponent(text)}`);
        break;
      case 'twitter':
        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${url}`);
        break;
    }
  };

  return (
    <>
      {/* Основная статистика */}
      <Card sx={{ mb: 2, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', mr: 2, width: 56, height: 56 }}>
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                {userStats.level}
              </Typography>
            </Avatar>
            <Box sx={{ flexGrow: 1 }}>
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                Уровень {userStats.level} Путешественник
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.8 }}>
                {userStats.xp.toLocaleString()} / {(userStats.xp + userStats.xpToNext).toLocaleString()} XP
              </Typography>
              <LinearProgress 
                variant="determinate" 
                value={getLevelProgress()}
                sx={{ 
                  mt: 1,
                  height: 8,
                  borderRadius: 4,
                  bgcolor: 'rgba(255,255,255,0.2)',
                  '& .MuiLinearProgress-bar': {
                    bgcolor: '#FFD700'
                  }
                }}
              />
            </Box>
          </Box>

          <Grid container spacing={2}>
            <Grid item xs={6} sm={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                  {userStats.totalBookings}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8 }}>
                  Бронирований
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                  ₽{userStats.totalSavings.toLocaleString()}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8 }}>
                  Сэкономлено
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Box sx={{ textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FireIcon sx={{ mr: 0.5 }} />
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                  {userStats.currentStreak}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8, ml: 0.5 }}>
                  дней
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Box sx={{ textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <EcoIcon sx={{ mr: 0.5 }} />
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                  {userStats.ecoScore}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8, ml: 0.5 }}>
                  эко
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Достижения */}
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center' }}>
              <TrophyIcon color="primary" sx={{ mr: 1 }} />
              Достижения ({achievements.length}/{allAchievements.length})
            </Typography>
            <Button 
              variant="outlined" 
              size="small"
              onClick={() => setShowLeaderboard(true)}
            >
              Рейтинг
            </Button>
          </Box>

          <Grid container spacing={1}>
            {achievements.slice(0, 6).map((achievement) => (
              <Grid item xs={4} sm={2} key={achievement.id}>
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Box
                    sx={{
                      textAlign: 'center',
                      p: 1,
                      borderRadius: 2,
                      cursor: 'pointer',
                      '&:hover': { bgcolor: 'rgba(0,0,0,0.04)' }
                    }}
                    onClick={() => setShowAchievement(achievement)}
                  >
                    <Avatar
                      sx={{
                        bgcolor: getRarityColor(achievement.rarity),
                        mx: 'auto',
                        mb: 1,
                        width: 40,
                        height: 40
                      }}
                    >
                      {achievement.icon}
                    </Avatar>
                    <Typography variant="caption" sx={{ fontWeight: 600 }}>
                      {achievement.title}
                    </Typography>
                  </Box>
                </motion.div>
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>

      {/* Диалог достижения */}
      <Dialog 
        open={!!showAchievement} 
        onClose={() => setShowAchievement(null)}
        maxWidth="sm"
        fullWidth
      >
        {showAchievement && (
          <DialogContent sx={{ textAlign: 'center', p: 3 }}>
            <motion.div
              initial={{ scale: 0.5 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
            >
              <Avatar
                sx={{
                  bgcolor: getRarityColor(showAchievement.rarity),
                  mx: 'auto',
                  mb: 2,
                  width: 80,
                  height: 80
                }}
              >
                {React.cloneElement(showAchievement.icon, { sx: { fontSize: 40 } })}
              </Avatar>
            </motion.div>

            <Chip 
              label={`${showAchievement.rarity.toUpperCase()}`}
              sx={{ 
                bgcolor: getRarityColor(showAchievement.rarity), 
                color: 'white',
                mb: 2
              }}
            />

            <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 1 }}>
              {showAchievement.title}
            </Typography>
            
            <Typography variant="body1" color="text.secondary" paragraph>
              {showAchievement.description}
            </Typography>

            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 3 }}>
              <StarIcon sx={{ color: '#FFD700', mr: 1 }} />
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                +{showAchievement.reward} XP
              </Typography>
            </Box>

            <Typography variant="body2" color="text.secondary" paragraph>
              Поделитесь достижением с друзьями:
            </Typography>

            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1 }}>
              <IconButton onClick={() => shareAchievement(showAchievement, 'whatsapp')}>
                <WhatsAppIcon sx={{ color: '#25D366' }} />
              </IconButton>
              <IconButton onClick={() => shareAchievement(showAchievement, 'telegram')}>
                <TelegramIcon sx={{ color: '#0088cc' }} />
              </IconButton>
              <IconButton onClick={() => shareAchievement(showAchievement, 'twitter')}>
                <TwitterIcon sx={{ color: '#1DA1F2' }} />
              </IconButton>
            </Box>
          </DialogContent>
        )}
      </Dialog>

      {/* Диалог лидерборда */}
      <Dialog 
        open={showLeaderboard} 
        onClose={() => setShowLeaderboard(false)}
        maxWidth="sm"
        fullWidth
        fullScreen={isMobile}
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <TrophyIcon color="primary" sx={{ mr: 1 }} />
            Рейтинг путешественников
          </Box>
          <IconButton onClick={() => setShowLeaderboard(false)}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          {leaderboard.map((user, index) => (
            <motion.div
              key={user.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  p: 2,
                  mb: 1,
                  borderRadius: 2,
                  bgcolor: user.name === 'Вы' ? 'primary.light' : 'transparent',
                  color: user.name === 'Вы' ? 'primary.contrastText' : 'inherit',
                  border: user.name === 'Вы' ? 2 : 1,
                  borderColor: user.name === 'Вы' ? 'primary.main' : 'divider'
                }}
              >
                <Typography 
                  variant="h6" 
                  sx={{ 
                    width: 30,
                    fontWeight: 'bold',
                    color: index < 3 ? '#FFD700' : 'inherit'
                  }}
                >
                  {index + 1}
                </Typography>
                
                <Avatar sx={{ mx: 2 }}>
                  {user.name.split(' ').map(n => n[0]).join('')}
                </Avatar>
                
                <Box sx={{ flexGrow: 1 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                    {user.name}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.7 }}>
                    Уровень {user.level} • {user.xp.toLocaleString()} XP
                  </Typography>
                </Box>
                
                <Box sx={{ textAlign: 'right' }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                    ₽{user.savings.toLocaleString()}
                  </Typography>
                  <Typography variant="caption" sx={{ opacity: 0.7 }}>
                    сэкономлено
                  </Typography>
                </Box>
              </Box>
            </motion.div>
          ))}
        </DialogContent>
      </Dialog>

      {/* Уведомление о новом достижении */}
      <AnimatePresence>
        {newAchievement && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.3 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -100, scale: 0.3 }}
            transition={{ type: "spring", stiffness: 500, damping: 25 }}
            style={{
              position: 'fixed',
              bottom: 20,
              left: 20,
              right: 20,
              zIndex: 9999
            }}
          >
            <Card sx={{ 
              background: 'linear-gradient(135deg, #FFD700 0%, #FF8C00 100%)',
              color: 'white',
              boxShadow: '0 8px 32px rgba(255, 215, 0, 0.3)'
            }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <TrophyIcon sx={{ fontSize: 40, mr: 2 }} />
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                      Новое достижение!
                    </Typography>
                    <Typography variant="body2">
                      {newAchievement.title} (+{newAchievement.reward} XP)
                    </Typography>
                  </Box>
                  <IconButton 
                    sx={{ color: 'white' }}
                    onClick={() => setNewAchievement(null)}
                  >
                    <CloseIcon />
                  </IconButton>
                </Box>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default GamificationSystem;
