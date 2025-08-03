import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  Avatar,
  Chip,
  LinearProgress,
  Alert,
  Snackbar,
  Divider,
  TextField,
  FormControlLabel,
  Switch,
  useMediaQuery,
  useTheme
} from '@mui/material';
import {
  AccountBalanceWallet as WalletIcon,
  QrCode as QrCodeIcon,
  Security as SecurityIcon,
  Speed as SpeedIcon,
  TrendingDown as TrendingDownIcon,
  Close as CloseIcon,
  ContentCopy as CopyIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Timer as TimerIcon
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import QRCode from 'qrcode';

const CryptoPayment = ({ totalAmount, currency = 'RUB', onPaymentComplete, onPaymentCancel }) => {
  const [selectedCrypto, setSelectedCrypto] = useState(null);
  const [paymentStep, setPaymentStep] = useState('select'); // select, confirm, processing, completed
  const [cryptoRates, setCryptoRates] = useState({});
  const [qrCode, setQrCode] = useState('');
  const [walletAddress, setWalletAddress] = useState('');
  const [timeLeft, setTimeLeft] = useState(900); // 15 минут
  const [paymentId, setPaymentId] = useState('');
  const [notification, setNotification] = useState({ open: false, message: '', severity: 'info' });
  const [saveWallet, setSaveWallet] = useState(false);
  
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  // Поддерживаемые криптовалюты
  const supportedCryptos = [
    {
      id: 'bitcoin',
      name: 'Bitcoin',
      symbol: 'BTC',
      icon: '₿',
      color: '#F7931A',
      network: 'Bitcoin',
      fees: 'Низкие',
      speed: '10-60 мин',
      popular: true
    },
    {
      id: 'ethereum',
      name: 'Ethereum',
      symbol: 'ETH',
      icon: '◊',
      color: '#627EEA',
      network: 'Ethereum',
      fees: 'Средние',
      speed: '2-5 мин',
      popular: true
    },
    {
      id: 'usdt',
      name: 'Tether',
      symbol: 'USDT',
      icon: '₮',
      color: '#26A17B',
      network: 'Ethereum/Tron',
      fees: 'Низкие',
      speed: '1-3 мин',
      popular: true,
      stable: true
    },
    {
      id: 'bnb',
      name: 'BNB',
      symbol: 'BNB',
      icon: '🅱',
      color: '#F3BA2F',
      network: 'BSC',
      fees: 'Очень низкие',
      speed: '1-2 мин',
      popular: false
    },
    {
      id: 'litecoin',
      name: 'Litecoin',
      symbol: 'LTC',
      icon: 'Ł',
      color: '#BFBBBB',
      network: 'Litecoin',
      fees: 'Очень низкие',
      speed: '5-15 мин',
      popular: false
    },
    {
      id: 'polygon',
      name: 'Polygon',
      symbol: 'MATIC',
      icon: '🔷',
      color: '#8247E5',
      network: 'Polygon',
      fees: 'Минимальные',
      speed: '1-2 мин',
      popular: false
    }
  ];

  // Мок курсы криптовалют
  useEffect(() => {
    const mockRates = {
      bitcoin: { rub: 2850000, usd: 30500, change24h: -2.3 },
      ethereum: { rub: 180000, usd: 1920, change24h: 1.8 },
      usdt: { rub: 93.5, usd: 1.00, change24h: 0.1 },
      bnb: { rub: 23500, usd: 251, change24h: -0.8 },
      litecoin: { rub: 6800, usd: 72.5, change24h: 3.2 },
      polygon: { rub: 78, usd: 0.83, change24h: 5.4 }
    };
    
    setCryptoRates(mockRates);
  }, []);

  // Таймер для платежа
  useEffect(() => {
    let timer;
    if (paymentStep === 'processing' && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            setPaymentStep('expired');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [paymentStep, timeLeft]);

  const getCryptoAmount = (crypto) => {
    if (!cryptoRates[crypto.id]) return 0;
    const rate = currency === 'USD' ? cryptoRates[crypto.id].usd : cryptoRates[crypto.id].rub;
    return (totalAmount / rate).toFixed(crypto.id === 'bitcoin' ? 8 : 6);
  };

  const getUsdEquivalent = (crypto) => {
    if (!cryptoRates[crypto.id]) return 0;
    const cryptoAmount = getCryptoAmount(crypto);
    return (cryptoAmount * cryptoRates[crypto.id].usd).toFixed(2);
  };

  const handleCryptoSelect = async (crypto) => {
    setSelectedCrypto(crypto);
    setPaymentStep('confirm');
    
    // Генерируем адрес кошелька (мок)
    const mockAddress = generateMockAddress(crypto.symbol);
    setWalletAddress(mockAddress);
    setPaymentId(`UB-${Date.now()}-${crypto.symbol}`);
    
    // Генерируем QR код
    try {
      const qrString = `${crypto.name.toLowerCase()}:${mockAddress}?amount=${getCryptoAmount(crypto)}&label=UltiBooking Payment`;
      const qrCodeUrl = await QRCode.toDataURL(qrString, {
        width: 256,
        margin: 2,
        color: {
          dark: theme.palette.text.primary,
          light: theme.palette.background.paper
        }
      });
      setQrCode(qrCodeUrl);
    } catch (error) {
      console.error('QR code generation failed:', error);
    }
  };

  const generateMockAddress = (symbol) => {
    const prefixes = {
      'BTC': '1',
      'ETH': '0x',
      'USDT': '0x',
      'BNB': '0x',
      'LTC': 'L',
      'MATIC': '0x'
    };
    
    const prefix = prefixes[symbol] || '0x';
    const length = symbol === 'BTC' ? 34 : symbol === 'LTC' ? 34 : 42;
    const chars = '0123456789ABCDEFabcdef';
    let address = prefix;
    
    for (let i = prefix.length; i < length; i++) {
      address += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    
    return address;
  };

  const handlePaymentConfirm = () => {
    setPaymentStep('processing');
    setTimeLeft(900); // 15 минут
    
    // Симуляция обработки платежа
    setTimeout(() => {
      if (Math.random() > 0.1) { // 90% успешных платежей
        setPaymentStep('completed');
        setNotification({
          open: true,
          message: 'Платеж успешно подтвержден в блокчейне!',
          severity: 'success'
        });
        setTimeout(() => {
          onPaymentComplete({
            paymentId,
            method: 'crypto',
            crypto: selectedCrypto,
            amount: getCryptoAmount(selectedCrypto),
            usdAmount: getUsdEquivalent(selectedCrypto),
            txHash: `0x${Math.random().toString(16).substr(2, 64)}`
          });
        }, 2000);
      } else {
        setPaymentStep('failed');
        setNotification({
          open: true,
          message: 'Ошибка обработки платежа. Попробуйте снова.',
          severity: 'error'
        });
      }
    }, 5000);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setNotification({
      open: true,
      message: 'Скопировано в буфер обмена',
      severity: 'success'
    });
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getPriceChange = (crypto) => {
    const change = cryptoRates[crypto.id]?.change24h || 0;
    return {
      value: Math.abs(change),
      positive: change >= 0,
      color: change >= 0 ? theme.palette.success.main : theme.palette.error.main
    };
  };

  return (
    <Dialog 
      open={true} 
      onClose={onPaymentCancel}
      maxWidth="md"
      fullWidth
      fullScreen={isMobile}
    >
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <WalletIcon color="primary" sx={{ mr: 1 }} />
          Криптоплатеж
        </Box>
        <IconButton onClick={onPaymentCancel}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent>
        <AnimatePresence mode="wait">
          {/* Выбор криптовалюты */}
          {paymentStep === 'select' && (
            <motion.div
              key="select"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <Alert severity="info" sx={{ mb: 3 }}>
                <Typography variant="body2">
                  Оплачивайте криптовалютой и получайте до 3% кэшбэка! 
                  Все транзакции защищены блокчейном.
                </Typography>
              </Alert>

              <Typography variant="h6" gutterBottom>
                К оплате: {totalAmount.toLocaleString()} {currency}
              </Typography>

              <Grid container spacing={2}>
                {supportedCryptos.map((crypto) => {
                  const priceChange = getPriceChange(crypto);
                  return (
                    <Grid item xs={12} sm={6} key={crypto.id}>
                      <motion.div
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <Card 
                          sx={{ 
                            cursor: 'pointer',
                            border: `2px solid transparent`,
                            '&:hover': {
                              border: `2px solid ${crypto.color}`,
                              boxShadow: `0 4px 20px ${crypto.color}30`
                            }
                          }}
                          onClick={() => handleCryptoSelect(crypto)}
                        >
                          <CardContent>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                              <Avatar 
                                sx={{ 
                                  bgcolor: crypto.color, 
                                  mr: 2, 
                                  width: 40, 
                                  height: 40,
                                  fontSize: '1.2rem'
                                }}
                              >
                                {crypto.icon}
                              </Avatar>
                              <Box sx={{ flexGrow: 1 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                                    {crypto.name}
                                  </Typography>
                                  {crypto.popular && (
                                    <Chip label="Популярно" size="small" color="primary" />
                                  )}
                                  {crypto.stable && (
                                    <Chip label="Стабильная" size="small" color="success" />
                                  )}
                                </Box>
                                <Typography variant="body2" color="text.secondary">
                                  {crypto.symbol} • {crypto.network}
                                </Typography>
                              </Box>
                            </Box>

                            <Box sx={{ mb: 2 }}>
                              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                                {getCryptoAmount(crypto)} {crypto.symbol}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                ≈ ${getUsdEquivalent(crypto)} USD
                              </Typography>
                            </Box>

                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <SpeedIcon fontSize="small" color="action" sx={{ mr: 0.5 }} />
                                <Typography variant="caption">{crypto.speed}</Typography>
                              </Box>
                              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <Typography 
                                  variant="caption" 
                                  sx={{ 
                                    color: priceChange.color,
                                    fontWeight: 'bold'
                                  }}
                                >
                                  {priceChange.positive ? '+' : '-'}{priceChange.value}%
                                </Typography>
                              </Box>
                            </Box>

                            <Typography variant="caption" color="text.secondary">
                              Комиссия: {crypto.fees}
                            </Typography>
                          </CardContent>
                        </Card>
                      </motion.div>
                    </Grid>
                  );
                })}
              </Grid>
            </motion.div>
          )}

          {/* Подтверждение платежа */}
          {paymentStep === 'confirm' && selectedCrypto && (
            <motion.div
              key="confirm"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <Alert severity="warning" sx={{ mb: 3 }}>
                <Typography variant="body2">
                  Отправьте точную сумму на указанный адрес. Неправильная сумма может привести к потере средств.
                </Typography>
              </Alert>

              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Card>
                    <CardContent sx={{ textAlign: 'center' }}>
                      <Typography variant="h6" gutterBottom>
                        QR-код для оплаты
                      </Typography>
                      {qrCode && (
                        <img 
                          src={qrCode} 
                          alt="Payment QR Code" 
                          style={{ maxWidth: '100%', height: 'auto' }}
                        />
                      )}
                      <Typography variant="caption" color="text.secondary">
                        Отсканируйте камерой кошелька
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'bold' }}>
                      Детали платежа
                    </Typography>
                    
                    <Box sx={{ p: 2, bgcolor: 'grey.100', borderRadius: 2, mb: 2 }}>
                      <Typography variant="body2" color="text.secondary">
                        Сумма к оплате
                      </Typography>
                      <Typography variant="h5" sx={{ fontWeight: 'bold', color: selectedCrypto.color }}>
                        {getCryptoAmount(selectedCrypto)} {selectedCrypto.symbol}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        ≈ ${getUsdEquivalent(selectedCrypto)} USD
                      </Typography>
                    </Box>

                    <Box sx={{ mb: 2 }}>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Адрес кошелька
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <TextField
                          value={walletAddress}
                          size="small"
                          fullWidth
                          InputProps={{ readOnly: true }}
                          sx={{ mr: 1 }}
                        />
                        <IconButton onClick={() => copyToClipboard(walletAddress)}>
                          <CopyIcon />
                        </IconButton>
                      </Box>
                    </Box>

                    <Box sx={{ mb: 2 }}>
                      <Typography variant="body2" color="text.secondary">
                        ID платежа: {paymentId}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Сеть: {selectedCrypto.network}
                      </Typography>
                    </Box>

                    <FormControlLabel
                      control={
                        <Switch 
                          checked={saveWallet}
                          onChange={(e) => setSaveWallet(e.target.checked)}
                        />
                      }
                      label="Сохранить кошелек для быстрых платежей"
                    />
                  </Box>

                  <Button
                    variant="contained"
                    fullWidth
                    size="large"
                    onClick={handlePaymentConfirm}
                    sx={{
                      background: `linear-gradient(45deg, ${selectedCrypto.color}, ${selectedCrypto.color}CC)`,
                      '&:hover': {
                        background: `linear-gradient(45deg, ${selectedCrypto.color}DD, ${selectedCrypto.color}AA)`
                      }
                    }}
                  >
                    Я отправил {selectedCrypto.symbol}
                  </Button>
                </Grid>
              </Grid>
            </motion.div>
          )}

          {/* Обработка платежа */}
          {paymentStep === 'processing' && (
            <motion.div
              key="processing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                >
                  <SecurityIcon sx={{ fontSize: 80, color: 'primary.main', mb: 2 }} />
                </motion.div>

                <Typography variant="h6" gutterBottom>
                  Ожидаем подтверждения в блокчейне
                </Typography>
                
                <Typography variant="body2" color="text.secondary" paragraph>
                  Это может занять несколько минут в зависимости от загрузки сети
                </Typography>

                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 3 }}>
                  <TimerIcon sx={{ mr: 1 }} />
                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                    {formatTime(timeLeft)}
                  </Typography>
                </Box>

                <LinearProgress sx={{ mb: 2 }} />
                
                <Typography variant="body2" color="text.secondary">
                  ID транзакции будет доступен после подтверждения
                </Typography>
              </Box>
            </motion.div>
          )}

          {/* Успешный платеж */}
          {paymentStep === 'completed' && (
            <motion.div
              key="completed"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
            >
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 260, damping: 20 }}
                >
                  <CheckCircleIcon sx={{ fontSize: 100, color: 'success.main', mb: 2 }} />
                </motion.div>

                <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold' }}>
                  Платеж успешно выполнен!
                </Typography>
                
                <Typography variant="body1" color="text.secondary" paragraph>
                  Ваш криптоплатеж подтвержден в блокчейне
                </Typography>

                <Box sx={{ 
                  bgcolor: 'success.light', 
                  color: 'success.contrastText',
                  p: 2, 
                  borderRadius: 2, 
                  mb: 3 
                }}>
                  <Typography variant="body2">
                    Вы получили 3% кэшбэк в UBT токенах!
                  </Typography>
                </Box>

                <Typography variant="body2" color="text.secondary">
                  Детали бронирования отправлены на ваш email
                </Typography>
              </Box>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Уведомления */}
        <Snackbar
          open={notification.open}
          autoHideDuration={4000}
          onClose={() => setNotification({ ...notification, open: false })}
        >
          <Alert 
            onClose={() => setNotification({ ...notification, open: false })} 
            severity={notification.severity}
          >
            {notification.message}
          </Alert>
        </Snackbar>
      </DialogContent>
    </Dialog>
  );
};

export default CryptoPayment;
