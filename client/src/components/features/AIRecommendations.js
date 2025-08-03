import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  LinearProgress,
  IconButton,
  Collapse,
  useMediaQuery,
  useTheme
} from '@mui/material';
import {
  Psychology as PsychologyIcon,
  TrendingUp as TrendingIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  Star as StarIcon,
  LocationOn as LocationIcon
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { aiAPI } from '../../services/api';

const AIRecommendations = () => {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState({});
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  useEffect(() => {
    loadRecommendations();
  }, []);

  const loadRecommendations = async () => {
    try {
      setLoading(true);
      const response = await aiAPI.getRecommendations();
      setRecommendations(response.data.data);
    } catch (error) {
      console.error('Ошибка загрузки рекомендаций:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExpand = (id) => {
    setExpanded(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const getConfidenceColor = (confidence) => {
    if (confidence >= 0.8) return 'success';
    if (confidence >= 0.6) return 'warning';
    return 'error';
  };

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <LinearProgress />
        <Typography sx={{ mt: 2, textAlign: 'center', color: 'white' }}>
          Загружаем AI рекомендации...
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <PsychologyIcon sx={{ fontSize: 32, color: '#667eea', mr: 2 }} />
          <Typography
            variant="h4"
            sx={{
              fontWeight: 700,
              color: 'white',
              textShadow: '0 1px 2px rgba(0,0,0,0.5)'
            }}
          >
            AI Рекомендации
          </Typography>
        </Box>

        <Grid container spacing={3}>
          {recommendations.map((recommendation, index) => (
            <Grid item xs={12} md={6} key={recommendation.id}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <Card
                  sx={{
                    background: 'rgba(255, 255, 255, 0.15)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    borderRadius: 3,
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: '0 12px 24px rgba(102, 126, 234, 0.2)',
                    },
                  }}
                >
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                      <Box>
                        <Typography
                          variant="h6"
                          sx={{
                            fontWeight: 700,
                            color: 'white',
                            mb: 1
                          }}
                        >
                          {recommendation.title}
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{
                            color: 'rgba(255, 255, 255, 0.8)',
                            mb: 2
                          }}
                        >
                          {recommendation.reason}
                        </Typography>
                      </Box>
                      <IconButton
                        onClick={() => handleExpand(recommendation.id)}
                        sx={{ color: 'white' }}
                      >
                        {expanded[recommendation.id] ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                      </IconButton>
                    </Box>

                    {/* Confidence Score */}
                    <Box sx={{ mb: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                          Уверенность AI
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'white', fontWeight: 600 }}>
                          {Math.round(recommendation.confidence * 100)}%
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={recommendation.confidence * 100}
                        color={getConfidenceColor(recommendation.confidence)}
                        sx={{
                          height: 8,
                          borderRadius: 4,
                          backgroundColor: 'rgba(255, 255, 255, 0.2)',
                          '& .MuiLinearProgress-bar': {
                            borderRadius: 4,
                          }
                        }}
                      />
                    </Box>

                    <Collapse in={expanded[recommendation.id]}>
                      {recommendation.type === 'property' && recommendation.properties && (
                        <Box sx={{ mt: 2 }}>
                          <Typography variant="subtitle2" sx={{ color: 'white', mb: 2, fontWeight: 600 }}>
                            Рекомендуемые объекты:
                          </Typography>
                          {recommendation.properties.map((property) => (
                            <Box
                              key={property.id}
                              sx={{
                                p: 2,
                                mb: 2,
                                background: 'rgba(255, 255, 255, 0.1)',
                                borderRadius: 2,
                                border: '1px solid rgba(255, 255, 255, 0.2)'
                              }}
                            >
                              <Typography variant="subtitle1" sx={{ color: 'white', fontWeight: 600, mb: 1 }}>
                                {property.title}
                              </Typography>
                              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                <LocationIcon sx={{ fontSize: 16, color: '#667eea', mr: 1 }} />
                                <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                                  {property.location}
                                </Typography>
                              </Box>
                              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                <StarIcon sx={{ fontSize: 16, color: '#ffd700', mr: 1 }} />
                                <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                                  {property.rating} • {property.price} {property.currency}
                                </Typography>
                              </Box>
                              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                {property.amenities.slice(0, 3).map((amenity, idx) => (
                                  <Chip
                                    key={idx}
                                    label={amenity}
                                    size="small"
                                    sx={{
                                      background: 'rgba(102, 126, 234, 0.2)',
                                      color: 'white',
                                      fontSize: '0.7rem'
                                    }}
                                  />
                                ))}
                              </Box>
                            </Box>
                          ))}
                        </Box>
                      )}

                      {recommendation.type === 'destination' && recommendation.destinations && (
                        <Box sx={{ mt: 2 }}>
                          <Typography variant="subtitle2" sx={{ color: 'white', mb: 2, fontWeight: 600 }}>
                            Популярные направления:
                          </Typography>
                          {recommendation.destinations.map((destination, idx) => (
                            <Box
                              key={idx}
                              sx={{
                                p: 2,
                                mb: 1,
                                background: 'rgba(255, 255, 255, 0.1)',
                                borderRadius: 2,
                                border: '1px solid rgba(255, 255, 255, 0.2)',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center'
                              }}
                            >
                              <Typography variant="body1" sx={{ color: 'white', fontWeight: 600 }}>
                                {destination.name}
                              </Typography>
                              <Chip
                                label={`${Math.round(destination.score * 100)}%`}
                                color={getConfidenceColor(destination.score)}
                                size="small"
                                sx={{ color: 'white' }}
                              />
                            </Box>
                          ))}
                        </Box>
                      )}
                    </Collapse>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>
          ))}
        </Grid>
      </motion.div>
    </Box>
  );
};

export default AIRecommendations; 