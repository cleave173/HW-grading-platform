import React, { useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Grid,
  Avatar,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip
} from '@mui/material';
import {
  Person as PersonIcon,
  Email as EmailIcon,
  School as SchoolIcon,
  Assignment as AssignmentIcon
} from '@mui/icons-material';
import { useSelector } from 'react-redux';

const Profile = () => {
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    console.log('Profile Component - User Data:', user);
    console.log('Profile Component - User First Name:', user?.firstName);
    console.log('Profile Component - User Last Name:', user?.lastName);
  }, [user]);

  if (!user) {
    console.log('Profile Component - No user found');
    return (
      <Container>
        <Typography>Қолданушы табылмады</Typography>
      </Container>
    );
  }

  const getInitials = () => {
    console.log('Profile Component - Getting initials for:', user);
    if (!user.firstName || !user.lastName) {
      console.log('Profile Component - Missing name data');
      return '?';
    }
    return `${user.firstName[0]}${user.lastName[0]}`;
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Paper sx={{ p: 3 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Box display="flex" flexDirection="column" alignItems="center">
              <Avatar
                sx={{
                  width: 120,
                  height: 120,
                  mb: 2,
                  bgcolor: 'primary.main'
                }}
              >
                {getInitials()}
              </Avatar>
              <Typography variant="h5" gutterBottom>
                {user.firstName || 'Аты көрсетілмеген'} {user.lastName || 'Тегі көрсетілмеген'}
              </Typography>
              <Chip
                label={user.role === 'teacher' ? 'Оқытушы' : 'Студент'}
                color={user.role === 'teacher' ? 'primary' : 'secondary'}
                sx={{ mb: 2 }}
              />
            </Box>
          </Grid>
          <Grid item xs={12} md={8}>
            <Typography variant="h6" gutterBottom>
              Қолданушы туралы ақпарат
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <List>
              <ListItem>
                <ListItemIcon>
                  <PersonIcon />
                </ListItemIcon>
                <ListItemText
                  primary="Қолданушы аты"
                  secondary={`${user.firstName || 'Аты көрсетілмеген'} ${user.lastName || 'Тегі көрсетілмеген'}`}
                />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <EmailIcon />
                </ListItemIcon>
                <ListItemText
                  primary="Email"
                  secondary={user.email || 'Email көрсетілмеген'}
                />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <SchoolIcon />
                </ListItemIcon>
                <ListItemText
                  primary="Рөлі"
                  secondary={user.role === 'teacher' ? 'Оқытушы' : 'Студент'}
                />
              </ListItem>
            </List>

            <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
              Статистика
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <List>
              <ListItem>
                <ListItemIcon>
                  <AssignmentIcon />
                </ListItemIcon>
                <ListItemText
                  primary="Тапсырмалар"
                  secondary={
                    user.role === 'teacher'
                      ? 'Құрылған тапсырмалар'
                      : 'Жіберілген шешімдер'
                  }
                />
              </ListItem>
            </List>
          </Grid>
        </Grid>
      </Paper>
    </Container>
  );
};

export default Profile; 