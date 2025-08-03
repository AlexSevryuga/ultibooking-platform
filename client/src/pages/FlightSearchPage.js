import React from 'react';
import { Box, Container } from '@mui/material';
import { motion } from 'framer-motion';
import FlightSearch from '../components/features/FlightSearch';

const FlightSearchPage = () => {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        pt: { xs: 8, md: 10 },
        pb: 4
      }}
    >
      <Container maxWidth="xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <FlightSearch />
        </motion.div>
      </Container>
    </Box>
  );
};

export default FlightSearchPage; 