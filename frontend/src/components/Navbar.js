import React, { useState } from 'react';
import { Typography, Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';

const Navbar = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  const handleLogout = () => {
    // Implement the logout logic here
  };

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
      <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 600 }}>
        Үй тапсырмалары
      </Typography>

      {user ? (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Typography variant="body1" sx={{ color: 'text.secondary' }}>
            {user.role === 'teacher' ? 'Оқытушы' : 'Студент'}: {user.firstName} {user.lastName}
          </Typography>
          <Button 
            color="inherit" 
            onClick={handleLogout}
            sx={{
              background: 'linear-gradient(45deg, #f44336 30%, #ff5722 90%)',
              color: 'white',
              '&:hover': {
                background: 'linear-gradient(45deg, #ff5722 30%, #f44336 90%)',
              },
            }}
          >
            Шығу
          </Button>
        </Box>
      ) : (
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button 
            color="inherit" 
            onClick={() => navigate('/login')}
            sx={{
              background: 'linear-gradient(45deg, #2196f3 30%, #21CBF3 90%)',
              color: 'white',
              '&:hover': {
                background: 'linear-gradient(45deg, #21CBF3 30%, #2196f3 90%)',
              },
            }}
          >
            Кіру
          </Button>
          <Button 
            color="inherit" 
            onClick={() => navigate('/register')}
            sx={{
              background: 'linear-gradient(45deg, #4caf50 30%, #8bc34a 90%)',
              color: 'white',
              '&:hover': {
                background: 'linear-gradient(45deg, #8bc34a 30%, #4caf50 90%)',
              },
            }}
          >
            Тіркелу
          </Button>
        </Box>
      )}
    </Box>
  );
};

export default Navbar; 