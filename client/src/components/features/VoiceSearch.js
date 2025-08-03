import React, { useState, useEffect, useRef } from 'react';
import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  IconButton,
  Button,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip,
  Alert,
  LinearProgress,
  useMediaQuery,
  useTheme
} from '@mui/material';
import {
  Mic as MicIcon,
  MicOff as MicOffIcon,
  Close as CloseIcon,
  VolumeUp as VolumeUpIcon,
  Search as SearchIcon,
  LocationOn as LocationIcon,
  CalendarToday as CalendarIcon,
  Person as PersonIcon,
  Lightbulb as LightbulbIcon
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const VoiceSearch = ({ open, onClose, socket }) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [recognition, setRecognition] = useState(null);
  const [searchResults, setSearchResults] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [error, setError] = useState('');
  const [confidence, setConfidence] = useState(0);
  
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const audioRef = useRef(null);

  // Предустановленные команды и предложения
  const voiceCommands = {
    'найти отель': { type: 'search', category: 'hotel' },
    'найти квартиру': { type: 'search', category: 'apartment' },
    'показать мои бронирования': { type: 'navigate', path: '/bookings' },
    'открыть профиль': { type: 'navigate', path: '/profile' },
    'показать избранное': { type: 'navigate', path: '/wishlist' },
    'помощь': { type: 'help' }
  };

  const quickSuggestions = [
    "Найти отель в Сочи на завтра",
    "Показать квартиры в Москве на выходные",
    "Эко-отели рядом со мной",
    "Дешевые варианты в Санкт-Петербурге",
    "Отели с бассейном в Казани"
  ];

  // Инициализация Web Speech API
  useEffect(() => {
    if (!open) return;

    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognitionInstance = new SpeechRecognition();

      recognitionInstance.continuous = true;
      recognitionInstance.interimResults = true;
      recognitionInstance.lang = 'ru-RU';
      recognitionInstance.maxAlternatives = 3;

      recognitionInstance.onstart = () => {
        setIsListening(true);
        setError('');
        playStartSound();
      };

      recognitionInstance.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcriptPart = event.results[i][0].transcript;
          const confidence = event.results[i][0].confidence;
          
          setConfidence(confidence);

          if (event.results[i].isFinal) {
            finalTranscript += transcriptPart;
          } else {
            interimTranscript += transcriptPart;
          }
        }

        setTranscript(finalTranscript);
        setInterimTranscript(interimTranscript);

        if (finalTranscript) {
          processVoiceCommand(finalTranscript.toLowerCase().trim());
        }
      };

      recognitionInstance.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setError(getErrorMessage(event.error));
        setIsListening(false);
        playErrorSound();
      };

      recognitionInstance.onend = () => {
        setIsListening(false);
        playEndSound();
      };

      setRecognition(recognitionInstance);
      setSuggestions(quickSuggestions);
    } else {
      setError('Голосовой поиск не поддерживается в вашем браузере');
    }
  }, [open]);

  const getErrorMessage = (error) => {
    switch (error) {
      case 'no-speech':
        return 'Речь не обнаружена. Попробуйте еще раз.';
      case 'audio-capture':
        return 'Микрофон недоступен. Проверьте настройки.';
      case 'not-allowed':
        return 'Доступ к микрофону запрещен. Разрешите в настройках браузера.';
      case 'network':
        return 'Ошибка сети. Проверьте интернет-соединение.';
      default:
        return 'Произошла ошибка распознавания речи.';
    }
  };

  const playStartSound = () => {
    // Звук начала записи
    if (audioRef.current) {
      audioRef.current.src = 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmQbBSGH0fLNeSsFJHfH8N2QQAoUXrTp66hVFApGn+DyvmQbBSGH0fLNeSsFJHfH8N2QQAoUXrTp66hVFApGn+DyvmQbBSGH0fLNeSsFJHfH8N2QQAoUXrTp66hVFApGn+DyvmQbBQ==';
      audioRef.current.play().catch(() => {});
    }
  };

  const playEndSound = () => {
    // Звук окончания записи
    if (audioRef.current) {
      audioRef.current.src = 'data:audio/wav;base64,UklGRuoCAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YdoCAAC4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4';
      audioRef.current.play().catch(() => {});
    }
  };

  const playErrorSound = () => {
    // Звук ошибки
    if (audioRef.current) {
      audioRef.current.src = 'data:audio/wav;base64,UklGRlwBAABXQVZFZm10IBAAAAABAAEARB8AAIhYAQACABAAZGF0YTgBAADY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2NjY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djY2OnY2Njp2dnZ6djE=';
      audioRef.current.play().catch(() => {});
    }
  };

  const processVoiceCommand = async (command) => {
    setIsProcessing(true);
    
    // Проверяем точные команды
    const exactCommand = voiceCommands[command];
    if (exactCommand) {
      handleExactCommand(exactCommand);
      return;
    }

    // Анализируем запрос с помощью AI (мок)
    const searchData = await analyzeSearchQuery(command);
    
    if (searchData) {
      setSearchResults([searchData]);
      
      // Отправляем через WebSocket для real-time обновлений
      if (socket) {
        socket.emit('voice-search', {
          query: command,
          results: searchData,
          timestamp: new Date()
        });
      }
    }
    
    setIsProcessing(false);
  };

  const analyzeSearchQuery = async (query) => {
    // Простой AI анализ запроса (в реальном проекте - TensorFlow.js или API)
    const words = query.toLowerCase().split(' ');
    
    let destination = '';
    let dates = '';
    let guests = 1;
    let type = 'hotel';

    // Поиск города
    const cities = ['москва', 'санкт-петербург', 'сочи', 'казань', 'новосибирск', 'екатеринбург'];
    const foundCity = cities.find(city => query.includes(city));
    if (foundCity) {
      destination = foundCity.charAt(0).toUpperCase() + foundCity.slice(1);
    }

    // Поиск типа жилья
    if (words.some(w => ['квартира', 'апартаменты'].includes(w))) {
      type = 'apartment';
    } else if (words.some(w => ['дом', 'дача', 'коттедж'].includes(w))) {
      type = 'house';
    }

    // Поиск дат
    if (words.includes('завтра')) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      dates = tomorrow.toLocaleDateString('ru-RU');
    } else if (words.includes('выходные')) {
      dates = 'на выходные';
    }

    // Поиск количества гостей
    const guestNumbers = words.filter(w => !isNaN(parseInt(w)));
    if (guestNumbers.length > 0) {
      guests = parseInt(guestNumbers[0]);
    }

    return {
      query,
      destination: destination || 'не указан',
      type,
      dates: dates || 'не указаны',
      guests,
      action: 'search'
    };
  };

  const handleExactCommand = (command) => {
    switch (command.type) {
      case 'navigate':
        navigate(command.path);
        onClose();
        break;
      case 'help':
        // Показать помощь
        break;
      default:
        break;
    }
  };

  const startListening = () => {
    if (recognition && !isListening) {
      setTranscript('');
      setInterimTranscript('');
      setError('');
      recognition.start();
    }
  };

  const stopListening = () => {
    if (recognition && isListening) {
      recognition.stop();
    }
  };

  const handleSuggestionClick = (suggestion) => {
    setTranscript(suggestion);
    processVoiceCommand(suggestion.toLowerCase());
  };

  const executeSearch = (searchData) => {
    const params = new URLSearchParams({
      destination: searchData.destination,
      type: searchData.type,
      guests: searchData.guests.toString()
    });
    
    if (searchData.dates && searchData.dates !== 'не указаны') {
      params.set('dates', searchData.dates);
    }

    navigate(`/search/results?${params}`);
    onClose();
  };

  return (
    <>
      <audio ref={audioRef} style={{ display: 'none' }} />
      
      <Dialog 
        open={open} 
        onClose={onClose}
        maxWidth="sm"
        fullWidth
        fullScreen={isMobile}
        PaperProps={{
          sx: {
            borderRadius: isMobile ? 0 : 3,
            minHeight: isMobile ? '100vh' : '60vh'
          }
        }}
      >
        <DialogContent sx={{ p: 0 }}>
          {/* Заголовок */}
          <Box sx={{ 
            p: 2, 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            borderBottom: 1,
            borderColor: 'divider'
          }}>
            <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center' }}>
              <MicIcon color="primary" sx={{ mr: 1 }} />
              Голосовой поиск
            </Typography>
            <IconButton onClick={onClose}>
              <CloseIcon />
            </IconButton>
          </Box>

          {/* Основная область */}
          <Box sx={{ p: 3, textAlign: 'center' }}>
            <AnimatePresence mode="wait">
              {!isListening && !transcript && (
                <motion.div
                  key="idle"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                >
                  <Box sx={{ mb: 4 }}>
                    <motion.div
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <IconButton
                        onClick={startListening}
                        sx={{
                          width: 120,
                          height: 120,
                          background: 'linear-gradient(45deg, #1976d2 30%, #dc004e 90%)',
                          color: 'white',
                          fontSize: '3rem',
                          '&:hover': {
                            background: 'linear-gradient(45deg, #1565c0 30%, #c2185b 90%)',
                          }
                        }}
                      >
                        <MicIcon sx={{ fontSize: '3rem' }} />
                      </IconButton>
                    </motion.div>
                    
                    <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>
                      Нажмите и говорите
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Скажите, что вы ищете
                    </Typography>
                  </Box>

                  {/* Быстрые предложения */}
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="subtitle2" sx={{ mb: 2, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <LightbulbIcon fontSize="small" sx={{ mr: 1 }} />
                      Попробуйте сказать:
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, justifyContent: 'center' }}>
                      {quickSuggestions.slice(0, 3).map((suggestion, index) => (
                        <Chip
                          key={index}
                          label={suggestion}
                          variant="outlined"
                          onClick={() => handleSuggestionClick(suggestion)}
                          sx={{ cursor: 'pointer' }}
                        />
                      ))}
                    </Box>
                  </Box>
                </motion.div>
              )}

              {isListening && (
                <motion.div
                  key="listening"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <Box sx={{ mb: 4 }}>
                    <motion.div
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ repeat: Infinity, duration: 1.5 }}
                    >
                      <IconButton
                        onClick={stopListening}
                        sx={{
                          width: 120,
                          height: 120,
                          background: 'linear-gradient(45deg, #ff4444 30%, #cc0000 90%)',
                          color: 'white',
                          fontSize: '3rem'
                        }}
                      >
                        <MicIcon sx={{ fontSize: '3rem' }} />
                      </IconButton>
                    </motion.div>
                    
                    <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>
                      Слушаю...
                    </Typography>
                    
                    {confidence > 0 && (
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
                        <Typography variant="body2" color="text.secondary" sx={{ mr: 1 }}>
                          Уверенность: {Math.round(confidence * 100)}%
                        </Typography>
                        <LinearProgress 
                          variant="determinate" 
                          value={confidence * 100} 
                          sx={{ width: 100 }}
                        />
                      </Box>
                    )}
                    
                    {interimTranscript && (
                      <Typography variant="body1" sx={{ 
                        minHeight: 24, 
                        fontStyle: 'italic',
                        color: 'text.secondary'
                      }}>
                        {interimTranscript}
                      </Typography>
                    )}
                  </Box>
                </motion.div>
              )}

              {transcript && !isListening && (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  <Card sx={{ mb: 3, textAlign: 'left' }}>
                    <CardContent>
                      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                        Вы сказали:
                      </Typography>
                      <Typography variant="h6" sx={{ mb: 2 }}>
                        "{transcript}"
                      </Typography>
                      
                      {isProcessing && (
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                          <LinearProgress sx={{ flexGrow: 1, mr: 2 }} />
                          <Typography variant="body2">Анализирую...</Typography>
                        </Box>
                      )}

                      {searchResults.length > 0 && (
                        <Box>
                          {searchResults.map((result, index) => (
                            <Box key={index} sx={{ mb: 2 }}>
                              <Typography variant="subtitle2" gutterBottom>
                                Результат поиска:
                              </Typography>
                              <List dense>
                                <ListItem>
                                  <ListItemIcon><LocationIcon /></ListItemIcon>
                                  <ListItemText 
                                    primary="Направление" 
                                    secondary={result.destination}
                                  />
                                </ListItem>
                                <ListItem>
                                  <ListItemIcon><CalendarIcon /></ListItemIcon>
                                  <ListItemText 
                                    primary="Даты" 
                                    secondary={result.dates}
                                  />
                                </ListItem>
                                <ListItem>
                                  <ListItemIcon><PersonIcon /></ListItemIcon>
                                  <ListItemText 
                                    primary="Гости" 
                                    secondary={`${result.guests} человек`}
                                  />
                                </ListItem>
                              </List>
                              
                              <Button
                                variant="contained"
                                fullWidth
                                startIcon={<SearchIcon />}
                                onClick={() => executeSearch(result)}
                                sx={{ mt: 2 }}
                              >
                                Найти варианты
                              </Button>
                            </Box>
                          ))}
                        </Box>
                      )}
                    </CardContent>
                  </Card>

                  <Button
                    variant="outlined"
                    onClick={startListening}
                    startIcon={<MicIcon />}
                    sx={{ mr: 2 }}
                  >
                    Попробовать еще раз
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Ошибки */}
            {error && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {error}
              </Alert>
            )}
          </Box>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default VoiceSearch;
