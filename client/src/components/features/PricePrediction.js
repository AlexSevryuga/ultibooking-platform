import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  LinearProgress,
  IconButton,
  Alert,
  Snackbar,
  Dialog,
  DialogContent,
  DialogTitle,
  useMediaQuery,
  useTheme
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Lock as LockIcon,
  Timeline as TimelineIcon,
  Notifications as NotificationsIcon,
  Star as StarIcon,
  LocalFireDepartment as FireIcon
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const PricePrediction = ({ property, onPriceFreeze, onNotificationSet }) => {
  const [priceData, setPriceData] = useState(null);
  const [confidence, setConfidence] = useState(95);
  const [prediction, setPrediction] = useState(null);
  const [showChart, setShowChart] = useState(false);
  const [freezeDialog, setFreezeDialog] = useState(false);
  const [gamificationPoints, setGamificationPoints] = useState(0);
  const [streak, setStreak] = useState(0);
  
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  // Симуляция ML предсказания цен (в реальном проекте - API к TensorFlow)
  useEffect(() => {
    const generatePricePrediction = () => {
      const currentPrice = property.price;
      const historicalData = generateHistoricalPrices(currentPrice);
      const futureData = predictFuturePrices(currentPrice);
      
      setPriceData({
        historical: historicalData,
        future: futureData,
        current: currentPrice
      });

      // AI предсказание с 95% точностью (как у Hopper)
      const priceChange = Math.random() > 0.6 ? 'increase' : 'decrease';
      const changeAmount = Math.floor(Math.random() * 2000) + 500;
      const daysUntilChange = Math.floor(Math.random() * 7) + 1;
      
      setPrediction({
        direction: priceChange,
        amount: changeAmount,
        days: daysUntilChange,
        confidence: 95,
        recommendation: priceChange === 'increase' ? 'freeze' : 'wait',
        savings: priceChange === 'increase' ? changeAmount : 0
      });
    };

    generatePricePrediction();
    
    // Gamification: начисляем очки за использование AI
    setGamificationPoints(prev => prev + 10);
    setStreak(prev => prev + 1);
  }, [property]);

  const generateHistoricalPrices = (basePrice) => {
    const data = [];
    const labels = [];
    
    for (let i = 30; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      labels.push(date.toLocaleDateString('ru-RU', { month: 'short', day: 'numeric' }));
      
      // Генерируем реалистичные колебания цен
      const variation = (Math.random() - 0.5) * 0.2; // ±10%
      const weekendBonus = date.getDay() === 0 || date.getDay() === 6 ? 0.1 : 0;
      const price = basePrice * (1 + variation + weekendBonus);
      
      data.push(Math.round(price));
    }
    
    return { labels, data };
  };

  const predictFuturePrices = (basePrice) => {
    const data = [];
    const labels = [];
    
    for (let i = 1; i <= 14; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      labels.push(date.toLocaleDateString('ru-RU', { month: 'short', day: 'numeric' }));
      
      // ML-модель предсказания (упрощенная)
      const seasonalTrend = Math.sin(i * 0.2) * 0.1;
      const demandFactor = i <= 7 ? 0.05 * i : 0.05 * (14 - i);
      const randomVariation = (Math.random() - 0.5) * 0.05;
      
      const predictedPrice = basePrice * (1 + seasonalTrend + demandFactor + randomVariation);
      data.push(Math.round(predictedPrice));
    }
    
    return { labels, data };
  };

  const handlePriceFreeze = () => {
    setFreezeDialog(true);
  };

  const confirmPriceFreeze = () => {
    // Gamification: большие очки за заморозку цены
    setGamificationPoints(prev => prev + 50);
    
    onPriceFreeze({
      originalPrice: property.price,
      frozenUntil: new Date(Date.now() + 48 * 60 * 60 * 1000), // 48 часов
      savings: prediction?.savings || 0
    });
    
    setFreezeDialog(false);
  };

  const chartData = priceData ? {
    labels: [...priceData.historical.labels, ...priceData.future.labels],
    datasets: [
      {
        label: 'Исторические цены',
        data: [...priceData.historical.data, ...Array(priceData.future.data.length).fill(null)],
        borderColor: theme.palette.primary.main,
        backgroundColor: `${theme.palette.primary.main}20`,
        fill: true,
        tension: 0.4,
      },
      {
        label: 'Прогноз AI',
        data: [...Array(priceData.historical.data.length).fill(null), priceData.current, ...priceData.future.data],
        borderColor: theme.palette.secondary.main,
        backgroundColor: `${theme.palette.secondary.main}20`,
        borderDash: [5, 5],
        fill: true,
        tension: 0.4,
      }
    ]
  } : null;

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          usePointStyle: true,
          font: {
            size: isMobile ? 10 : 12
          }
        }
      },
      title: {
        display: true,
        text: 'AI Прогноз цен (95% точность)',
        font: {
          size: isMobile ? 14 : 16,
          weight: 'bold'
        }
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            return `${context.dataset.label}: ₽${context.parsed.y.toLocaleString()}`;
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: false,
        ticks: {
          callback: function(value) {
            return '₽' + value.toLocaleString();
          },
          font: {
            size: isMobile ? 10 : 12
          }
        }
      },
      x: {
        ticks: {
          font: {
            size: isMobile ? 10 : 12
          }
        }
      }
    }
  };

  if (!prediction) {
    return (
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <TimelineIcon color="primary" sx={{ mr: 1 }} />
            <Typography variant="h6">AI анализирует цены...</Typography>
          </Box>
          <LinearProgress />
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card sx={{ 
          mb: 2, 
          background: prediction.direction === 'increase' 
            ? 'linear-gradient(135deg, rgba(255,87,34,0.1) 0%, rgba(255,152,0,0.05) 100%)'
            : 'linear-gradient(135deg, rgba(76,175,80,0.1) 0%, rgba(139,195,74,0.05) 100%)',
          border: `2px solid ${prediction.direction === 'increase' ? theme.palette.warning.main : theme.palette.success.main}`,
          position: 'relative',
          overflow: 'visible'
        }}>
          
          {/* Gamification Badge */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3, type: "spring" }}
            style={{
              position: 'absolute',
              top: -10,
              right: -10,
              zIndex: 10
            }}
          >
            <Chip
              icon={<StarIcon />}
              label={`+${gamificationPoints} XP`}
              color="primary"
              size="small"
              sx={{ 
                background: 'linear-gradient(45deg, #FFD700, #FFA500)',
                color: 'white',
                fontWeight: 'bold'
              }}
            />
          </motion.div>

          <CardContent>
            {/* Заголовок с иконкой тренда */}
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              {prediction.direction === 'increase' ? (
                <TrendingUpIcon color="warning" sx={{ mr: 1, fontSize: 28 }} />
              ) : (
                <TrendingDownIcon color="success" sx={{ mr: 1, fontSize: 28 }} />
              )}
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  AI Прогноз цены
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Chip 
                    label={`${confidence}% точность`} 
                    size="small" 
                    color="primary" 
                  />
                  <Chip 
                    label={`Streak: ${streak} дней`} 
                    size="small" 
                    color="secondary"
                    icon={<FireIcon />}
                  />
                </Box>
              </Box>
            </Box>

            {/* Основное предсказание */}
            <Alert 
              severity={prediction.direction === 'increase' ? 'warning' : 'success'}
              sx={{ mb: 2 }}
            >
              <Typography variant="body1" sx={{ fontWeight: 600 }}>
                {prediction.direction === 'increase' 
                  ? `Цена вырастет на ₽${prediction.amount.toLocaleString()} через ${prediction.days} дн.`
                  : `Цена снизится на ₽${prediction.amount.toLocaleString()} через ${prediction.days} дн.`
                }
              </Typography>
              <Typography variant="body2">
                {prediction.direction === 'increase' 
                  ? `Заморозьте цену сейчас и сэкономьте ₽${prediction.savings.toLocaleString()}!`
                  : 'Подождите - цена скоро снизится!'
                }
              </Typography>
            </Alert>

            {/* Кнопки действий */}
            <Box sx={{ 
              display: 'flex', 
              gap: 1, 
              flexDirection: isMobile ? 'column' : 'row',
              mb: 2 
            }}>
              {prediction.recommendation === 'freeze' && (
                <Button
                  variant="contained"
                  size="large"
                  startIcon={<LockIcon />}
                  onClick={handlePriceFreeze}
                  sx={{
                    background: 'linear-gradient(45deg, #FF6B35, #FF8E53)',
                    boxShadow: '0 3px 10px rgba(255, 107, 53, 0.3)',
                    '&:hover': {
                      background: 'linear-gradient(45deg, #FF5722, #FF7043)',
                    }
                  }}
                >
                  Заморозить цену на 48ч
                </Button>
              )}
              
              <Button
                variant="outlined"
                startIcon={<NotificationsIcon />}
                onClick={() => onNotificationSet(prediction)}
              >
                Уведомить об изменении
              </Button>
              
              <Button
                variant="text"
                startIcon={<TimelineIcon />}
                onClick={() => setShowChart(true)}
              >
                Показать график
              </Button>
            </Box>

            {/* Дополнительная информация */}
            <Box sx={{ 
              display: 'flex', 
              justifyContent: 'space-between',
              bgcolor: 'rgba(0,0,0,0.05)',
              p: 1,
              borderRadius: 1,
              flexDirection: isMobile ? 'column' : 'row',
              gap: isMobile ? 1 : 0
            }}>
              <Typography variant="body2" color="text.secondary">
                <strong>Текущая цена:</strong> ₽{property.price.toLocaleString()}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                <strong>Ср. экономия:</strong> ₽2,150 за бронь
              </Typography>
            </Box>
          </CardContent>
        </Card>
      </motion.div>

      {/* Диалог заморозки цены */}
      <Dialog 
        open={freezeDialog} 
        onClose={() => setFreezeDialog(false)}
        maxWidth="sm"
        fullWidth
        fullScreen={isMobile}
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <LockIcon color="primary" sx={{ mr: 1 }} />
            Заморозить цену
          </Box>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ textAlign: 'center', py: 2 }}>
            <motion.div
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ repeat: Infinity, duration: 2 }}
            >
              <LockIcon sx={{ fontSize: 80, color: 'primary.main', mb: 2 }} />
            </motion.div>
            
            <Typography variant="h6" gutterBottom>
              Заморозка цены на 48 часов
            </Typography>
            
            <Typography variant="body1" color="text.secondary" paragraph>
              Ваша цена: <strong>₽{property.price.toLocaleString()}</strong>
            </Typography>
            
            <Typography variant="body1" color="success.main" paragraph>
              Прогнозируемая экономия: <strong>₽{prediction.savings.toLocaleString()}</strong>
            </Typography>
            
            <Typography variant="body2" color="text.secondary" paragraph>
              У вас будет 48 часов для завершения бронирования по зафиксированной цене.
              После заморозки цена не изменится, даже если рыночная цена вырастет.
            </Typography>

            <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
              <Button 
                variant="outlined" 
                onClick={() => setFreezeDialog(false)}
                fullWidth
              >
                Отмена
              </Button>
              <Button 
                variant="contained" 
                onClick={confirmPriceFreeze}
                fullWidth
                sx={{
                  background: 'linear-gradient(45deg, #4CAF50, #66BB6A)',
                }}
              >
                Заморозить
              </Button>
            </Box>
          </Box>
        </DialogContent>
      </Dialog>

      {/* Диалог с графиком */}
      <Dialog 
        open={showChart} 
        onClose={() => setShowChart(false)}
        maxWidth="lg"
        fullWidth
        fullScreen={isMobile}
      >
        <DialogTitle>Прогноз цен на 14 дней</DialogTitle>
        <DialogContent>
          <Box sx={{ height: isMobile ? 300 : 400, mt: 1 }}>
            {chartData && (
              <Line data={chartData} options={chartOptions} />
            )}
          </Box>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default PricePrediction;
