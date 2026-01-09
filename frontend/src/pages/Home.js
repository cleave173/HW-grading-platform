import React from 'react';
import { Box, Typography, Container, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';

const Home = () => {
  const navigate = useNavigate();

  return (
    <Container>
      <Box
        sx={{
          mt: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Typography variant="h2" component="h1" gutterBottom>
          Үй тапсырмаларды тексеруге арналған платформаға қош келдіңіз
        </Typography>
        <Typography variant="h5" color="text.secondary" paragraph>
          Оқытушылар мен студенттерге арналған тиімді жүйе
        </Typography>
        <Box sx={{ mt: 4 }}>
          <Button
            variant="contained"
            size="large"
            onClick={() => navigate('/register')}
            sx={{ mr: 2 }}
          >
            Жұмысты бастау
          </Button>
          <Button
            variant="outlined"
            size="large"
            onClick={() => navigate('/login')}
          >
            Кіру
          </Button>
        </Box>
      </Box>
    </Container>
  );
};

export default Home; 