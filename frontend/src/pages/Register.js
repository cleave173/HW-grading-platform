import React, { useState, useEffect } from 'react';
import { Box, Typography, Container, TextField, Button, Paper, FormControl, InputLabel, Select, MenuItem, Alert } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { register } from '../store/slices/authSlice';

const Register = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    role: 'student',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.firstName) {
      newErrors.firstName = 'Аты міндетті';
    } else if (formData.firstName.length < 2) {
      newErrors.firstName = 'Аты кемінде 2 таңбадан тұруы керек';
    }

    if (!formData.lastName) {
      newErrors.lastName = 'Тегі міндетті';
    } else if (formData.lastName.length < 2) {
      newErrors.lastName = 'Тегі кемінде 2 таңбадан тұруы керек';
    }

    if (!formData.email) {
      newErrors.email = 'Email міндетті';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Қате email';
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
        await dispatch(register(formData)).unwrap();
        navigate('/assignments');
      } catch (error) {
        console.error('Registration failed:', error);
        setServerError('Тіркелуде қате. Басқа email қолданыңыз.');
      }
    }
  };

  // Сброс ошибок при изменении полей
  useEffect(() => {
    setErrors({});
    setServerError('');
  }, [formData.firstName, formData.lastName, formData.email, formData.password]);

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
            Тіркелу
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
              label="Аты"
              value={formData.firstName}
              onChange={(e) =>
                setFormData({ ...formData, firstName: e.target.value })
              }
              error={!!errors.firstName}
              helperText={errors.firstName}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              label="Тегі"
              value={formData.lastName}
              onChange={(e) =>
                setFormData({ ...formData, lastName: e.target.value })
              }
              error={!!errors.lastName}
              helperText={errors.lastName}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              label="Email"
              type="email"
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
            <FormControl fullWidth margin="normal">
              <InputLabel>Рөлі</InputLabel>
              <Select
                value={formData.role}
                label="Рөлі"
                onChange={(e) =>
                  setFormData({ ...formData, role: e.target.value })
                }
              >
                <MenuItem value="student">Студент</MenuItem>
                <MenuItem value="teacher">Оқытушы</MenuItem>
              </Select>
            </FormControl>
            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{ mt: 3, mb: 2 }}
              disabled={!formData.firstName || !formData.lastName || !formData.email || !formData.password}
            >
              Тіркелу
            </Button>
            <Button
              fullWidth
              variant="text"
              onClick={() => navigate('/login')}
            >
              Аккаунтыңыз бар ма? Кіру
            </Button>
          </form>
        </Paper>
      </Box>
    </Container>
  );
};

export default Register; 