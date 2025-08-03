import React, { useState } from 'react';
import { 
  Container, 
  Box, 
  Card, 
  Button, 
  TextField, 
  Grid, 
  Chip,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  LinearProgress,
  useMediaQuery,
  useTheme
} from '@mui/material';
import { 
  CurrencyBitcoin as BitcoinIcon,
  CurrencyExchange as ExchangeIcon,
  Security as SecurityIcon,
  Speed as SpeedIcon,
  Savings as SavingsIcon,
  QrCode as QrCodeIcon,
  ContentCopy as CopyIcon,
  CheckCircle as CheckIcon
} from '@mui/icons-material';
import { motion } from 'framer-motion';

const cryptocurrencies = [
  {
    id: 'bitcoin',
    name: 'Bitcoin',
    symbol: 'BTC',
    icon: '₿',
    currentPrice: 45000,
    change24h: 2.5,
    color: '#F7931A'
  },
  {
    id: 'ethereum',
    name: 'Ethereum',
    symbol: 'ETH',
    icon: 'Ξ',
    currentPrice: 3200,
    change24h: -1.2,
    color: '#627EEA'
  },
  {
    id: 'cardano',
    name: 'Cardano',
    symbol: 'ADA',
    icon: '₳',
    currentPrice: 0.45,
    change24h: 5.8,
    color: '#0033AD'
  },
  {
    id: 'solana',
    name: 'Solana',
    symbol: 'SOL',
    icon: '◎',
    currentPrice: 95,
    change24h: 3.1,
    color: '#14F195'
  },
  {
    id: 'polkadot',
    name: 'Polkadot',
    symbol: 'DOT',
    icon: '●',
    currentPrice: 18.5,
    change24h: -0.8,
    color: '#E6007A'
  },
  {
    id: 'chainlink',
    name: 'Chainlink',
    symbol: 'LINK',
    icon: '🔗',
    currentPrice: 12.3,
    change24h: 1.9,
    color: '#2A5ADA'
  }
];

const benefits = [
  {
    icon: <SecurityIcon />,
    title: 'Безопасность',
    description: 'Блокчейн обеспечивает максимальную защиту транзакций'
  },
  {
    icon: <SpeedIcon />,
    title: 'Скорость',
    description: 'Мгновенные переводы без посредников'
  },
  {
    icon: <SavingsIcon />,
    title: 'Экономия',
    description: 'Низкие комиссии по сравнению с традиционными платежами'
  },
  {
    icon: <ExchangeIcon />,
    title: 'Глобальность',
    description: 'Платежи в любой точке мира без ограничений'
  }
];

function CryptoPaymentPage() {
  const [selectedCrypto, setSelectedCrypto] = useState('bitcoin');
  const [amount, setAmount] = useState('');
  const [paymentStep, setPaymentStep] = useState(1);
  const [copied, setCopied] = useState(false);
  
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const selectedCryptoData = cryptocurrencies.find(crypto => crypto.id === selectedCrypto);
  const cryptoAmount = amount ? parseFloat(amount) / selectedCryptoData.currentPrice : 0;

  const handleCopyAddress = () => {
    navigator.clipboard.writeText('bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePayment = () => {
    setPaymentStep(2);
    // Здесь будет логика обработки платежа
  };

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 2, md: 4 } }}>
      {/* Заголовок */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <Box sx={{ textAlign: 'center', mb: { xs: 3, md: 4 } }}>
          <Typography 
            variant="h3" 
            component="h1" 
            gutterBottom
            sx={{
              fontSize: { xs: '1.8rem', sm: '2.2rem', md: '3rem' },
              lineHeight: { xs: 1.2, md: 1.3 },
              mb: { xs: 2, md: 3 }
            }}
          >
            💎 Криптоплатежи
          </Typography>
          <Typography variant="h6" sx={{ 
            mb: { xs: 3, md: 4 }, 
            color: 'rgba(255, 255, 255, 0.9)',
            fontWeight: 400,
            fontSize: { xs: '0.9rem', sm: '1.1rem', md: '1.25rem' },
            lineHeight: { xs: 1.4, md: 1.6 },
            px: { xs: 1, md: 0 }
          }}>
            Безопасные и быстрые платежи криптовалютами<br />
            Поддержка 6 популярных криптовалют
          </Typography>
        </Box>
      </motion.div>

      {/* Преимущества */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.6 }}
      >
        <Grid container spacing={{ xs: 2, md: 3 }} sx={{ mb: { xs: 3, md: 4 } }}>
          {benefits.map((benefit, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <motion.div whileHover={{ scale: isMobile ? 1.02 : 1.05 }}>
                <Card sx={{ 
                  textAlign: 'center', 
                  p: { xs: 1.5, md: 2 },
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center'
                }}>
                  <Box sx={{ 
                    color: '#667eea', 
                    fontSize: { xs: '2rem', md: '3rem' },
                    mb: 1
                  }}>
                    {benefit.icon}
                  </Box>
                  <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
                    {benefit.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {benefit.description}
                  </Typography>
                </Card>
              </motion.div>
            </Grid>
          ))}
        </Grid>
      </motion.div>

      <Grid container spacing={3}>
        {/* Курсы криптовалют */}
        <Grid item xs={12} md={4}>
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
          >
            <Card sx={{ p: 2, height: 'fit-content' }}>
              <Typography variant="h6" gutterBottom sx={{ mb: 2 }}>
                📊 Курсы криптовалют
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {cryptocurrencies.map((crypto) => (
                  <Box
                    key={crypto.id}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      p: 1,
                      borderRadius: 1,
                      cursor: 'pointer',
                      bgcolor: selectedCrypto === crypto.id ? 'rgba(102, 126, 234, 0.1)' : 'transparent',
                      border: selectedCrypto === crypto.id ? '1px solid #667eea' : '1px solid transparent',
                      '&:hover': {
                        bgcolor: 'rgba(102, 126, 234, 0.05)'
                      }
                    }}
                    onClick={() => setSelectedCrypto(crypto.id)}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Typography variant="h6" sx={{ mr: 1, color: crypto.color }}>
                        {crypto.icon}
                      </Typography>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {crypto.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {crypto.symbol}
                        </Typography>
                      </Box>
                    </Box>
                    <Box sx={{ textAlign: 'right' }}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        ${crypto.currentPrice.toLocaleString()}
                      </Typography>
                      <Typography 
                        variant="caption" 
                        sx={{ 
                          color: crypto.change24h >= 0 ? 'success.main' : 'error.main',
                          fontWeight: 600
                        }}
                      >
                        {crypto.change24h >= 0 ? '+' : ''}{crypto.change24h}%
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </Box>
            </Card>
          </motion.div>
        </Grid>

        {/* Форма платежа */}
        <Grid item xs={12} md={8}>
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
          >
            <Card sx={{ p: { xs: 2, md: 3 } }}>
              {paymentStep === 1 ? (
                <>
                  <Typography variant="h5" gutterBottom>
                    💳 Оплата криптовалютой
                  </Typography>
                  
                  <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                      <FormControl fullWidth sx={{ mb: 2 }}>
                        <InputLabel>Выберите криптовалюту</InputLabel>
                        <Select
                          value={selectedCrypto}
                          onChange={(e) => setSelectedCrypto(e.target.value)}
                          label="Выберите криптовалюту"
                        >
                          {cryptocurrencies.map((crypto) => (
                            <MenuItem key={crypto.id} value={crypto.id}>
                              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <Typography sx={{ mr: 1, color: crypto.color }}>
                                  {crypto.icon}
                                </Typography>
                                {crypto.name} ({crypto.symbol})
                              </Box>
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>

                      <TextField
                        fullWidth
                        label="Сумма в рублях"
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        sx={{ mb: 2 }}
                        InputProps={{
                          startAdornment: <Typography sx={{ mr: 1 }}>₽</Typography>
                        }}
                      />

                      {amount && (
                        <Alert severity="info" sx={{ mb: 2 }}>
                          <Typography variant="body2">
                            К оплате: <strong>{cryptoAmount.toFixed(6)} {selectedCryptoData.symbol}</strong>
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Курс: 1 {selectedCryptoData.symbol} = ₽{selectedCryptoData.currentPrice.toLocaleString()}
                          </Typography>
                        </Alert>
                      )}
                    </Grid>

                    <Grid item xs={12} md={6}>
                      <Box sx={{ 
                        p: 2, 
                        border: '1px solid rgba(102, 126, 234, 0.3)', 
                        borderRadius: 2,
                        bgcolor: 'rgba(102, 126, 234, 0.05)'
                      }}>
                        <Typography variant="h6" gutterBottom>
                          📋 Детали платежа
                        </Typography>
                        <Box sx={{ mb: 2 }}>
                          <Typography variant="body2" color="text.secondary">
                            Выбранная валюта:
                          </Typography>
                          <Typography variant="body1" sx={{ fontWeight: 600 }}>
                            {selectedCryptoData.name} ({selectedCryptoData.symbol})
                          </Typography>
                        </Box>
                        <Box sx={{ mb: 2 }}>
                          <Typography variant="body2" color="text.secondary">
                            Комиссия сети:
                          </Typography>
                          <Typography variant="body1" sx={{ fontWeight: 600 }}>
                            ~0.0001 {selectedCryptoData.symbol}
                          </Typography>
                        </Box>
                        <Box sx={{ mb: 2 }}>
                          <Typography variant="body2" color="text.secondary">
                            Время подтверждения:
                          </Typography>
                          <Typography variant="body1" sx={{ fontWeight: 600 }}>
                            10-30 минут
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>
                  </Grid>

                  <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
                    <Button
                      variant="contained"
                      size="large"
                      onClick={handlePayment}
                      disabled={!amount || parseFloat(amount) <= 0}
                      sx={{ flex: 1 }}
                    >
                      Перейти к оплате
                    </Button>
                  </Box>
                </>
              ) : (
                <>
                  <Typography variant="h5" gutterBottom>
                    🔐 Оплата
                  </Typography>
                  
                  <Alert severity="info" sx={{ mb: 3 }}>
                    Отправьте точно указанную сумму на адрес ниже. После подтверждения транзакции в сети, 
                    ваш заказ будет автоматически подтвержден.
                  </Alert>

                  <Box sx={{ 
                    p: 3, 
                    border: '2px dashed rgba(102, 126, 234, 0.3)', 
                    borderRadius: 2,
                    textAlign: 'center',
                    mb: 3
                  }}>
                    <QrCodeIcon sx={{ fontSize: 100, color: 'text.secondary', mb: 2 }} />
                    <Typography variant="h6" gutterBottom>
                      Адрес для оплаты
                    </Typography>
                    <Typography 
                      variant="body1" 
                      sx={{ 
                        fontFamily: 'monospace', 
                        bgcolor: 'rgba(0,0,0,0.05)', 
                        p: 1, 
                        borderRadius: 1,
                        wordBreak: 'break-all'
                      }}
                    >
                      bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh
                    </Typography>
                    <Button
                      startIcon={copied ? <CheckIcon /> : <CopyIcon />}
                      onClick={handleCopyAddress}
                      sx={{ mt: 2 }}
                    >
                      {copied ? 'Скопировано!' : 'Копировать адрес'}
                    </Button>
                  </Box>

                  <Box sx={{ mb: 3 }}>
                    <Typography variant="h6" gutterBottom>
                      Сумма к оплате:
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: '#667eea' }}>
                      {cryptoAmount.toFixed(6)} {selectedCryptoData.symbol}
                    </Typography>
                  </Box>

                  <LinearProgress sx={{ mb: 2 }} />
                  <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
                    Ожидание платежа... Обычно занимает 10-30 минут
                  </Typography>

                  <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
                    <Button
                      variant="outlined"
                      onClick={() => setPaymentStep(1)}
                      sx={{ flex: 1 }}
                    >
                      Назад
                    </Button>
                    <Button
                      variant="contained"
                      sx={{ flex: 1 }}
                    >
                      Проверить статус
                    </Button>
                  </Box>
                </>
              )}
            </Card>
          </motion.div>
        </Grid>
      </Grid>

      {/* Информация о безопасности */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.6 }}
      >
        <Card sx={{ mt: 4, p: 3 }}>
          <Typography variant="h6" gutterBottom>
            🔒 Безопасность криптоплатежей
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <Typography variant="body2" color="text.secondary" paragraph>
                • Все транзакции защищены криптографией блокчейна
              </Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                • Адреса генерируются автоматически для каждой транзакции
              </Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                • Никакие личные данные не передаются третьим лицам
              </Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="body2" color="text.secondary" paragraph>
                • Поддержка 6 популярных криптовалют
              </Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                • Мгновенное подтверждение после получения средств
              </Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                • 24/7 мониторинг всех транзакций
              </Typography>
            </Grid>
          </Grid>
        </Card>
      </motion.div>
    </Container>
  );
}

export default CryptoPaymentPage; 