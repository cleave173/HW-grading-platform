import React, { useState, useEffect } from 'react';
import { Box, Typography, Container, TextField, Button, Paper, Alert } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { login } from '../store/slices/authSlice';

const Login = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.email) {
      newErrors.email = 'Email міндетті';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Жарамсыз email';
    }

    if (!formData.password) {
      newErrors.password = 'Құпия сөз міндетті';
    } else if (formData.password.length < 5) {
      newErrors.password = 'Құпия сөз кемінде 5 таңбадан тұруы керек';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (validateForm()) {
      try {
        await dispatch(login(formData)).unwrap();
        navigate('/assignments');
      } catch (error) {
        console.error('Login failed:', error);
        setServerError('Жарамсыз email немесе құпия сөз');
      }
    }
  };

  // Сброс ошибок при изменении полей
  useEffect(() => {
    setErrors({});
    setServerError('');
  }, [formData.email, formData.password]);

  return (
    <Container maxWidth="sm">
      <Box
        sx={{
          mt: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Paper sx={{ p: 4, width: '100%' }}>
          <Typography variant="h4" component="h1" gutterBottom align="center">
            Жүйеге кіру
          </Typography>
          {serverError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {serverError}
            </Alert>
          )}
          <form onSubmit={handleSubmit}>
            <TextField
              margin="normal"
              required
              fullWidth
              label="Email"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              error={!!errors.email}
              helperText={errors.email}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              label="Құпия сөз"
              type="password"
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
              error={!!errors.password}
              helperText={errors.password}
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{ mt: 3, mb: 2 }}
              disabled={!formData.email || !formData.password}
            >
              Кіру
            </Button>
            <Button
              fullWidth
              variant="text"
              onClick={() => navigate('/register')}
            >
              Аккаунтыңыз жоқ па? Тіркелу
            </Button>
          </form>
        </Paper>
      </Box>
    </Container>
  );
};

export default Login; 