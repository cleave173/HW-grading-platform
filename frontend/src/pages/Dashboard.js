import React from 'react';
import { useSelector } from 'react-redux';
import {
  Container,
  Typography,
  Grid,
  Paper,
  Box,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider
} from '@mui/material';
import {
  Assignment as AssignmentIcon,
  School as SchoolIcon,
  Person as PersonIcon,
  Assessment as AssessmentIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  const menuItems = [
    {
      title: 'Тапсырмалар',
      icon: <AssignmentIcon />,
      path: '/assignments',
      description: 'Тапсырмаларды көру және орындау'
    },
    {
      title: 'Профиль',
      icon: <PersonIcon />,
      path: '/profile',
      description: 'Қолданушы туралы ақпарат'
    }
  ];

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h4" gutterBottom>
              Қош келдіңіз, {user?.firstName} {user?.lastName}!
            </Typography>
            <Typography variant="subtitle1" color="text.secondary" gutterBottom>
              {user?.role === 'teacher' ? 'Оқытушы' : 'Студент'}
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Мәзір
            </Typography>
            <List>
              {menuItems.map((item, index) => (
                <React.Fragment key={item.path}>
                  <ListItem
                    button
                    onClick={() => navigate(item.path)}
                    sx={{
                      '&:hover': {
                        backgroundColor: 'action.hover'
                      }
                    }}
                  >
                    <ListItemIcon>{item.icon}</ListItemIcon>
                    <ListItemText
                      primary={item.title}
                      secondary={item.description}
                    />
                  </ListItem>
                  {index < menuItems.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          </Paper>
        </Grid>

        {user?.role === 'student' && (
          <Grid item xs={12}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Статистика
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} md={4}>
                  <Box textAlign="center">
                    <AssessmentIcon sx={{ fontSize: 40, color: 'primary.main' }} />
                    <Typography variant="h6">0</Typography>
                    <Typography color="text.secondary">Отправлено заданий</Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} md={4}>
                  <Box textAlign="center">
                    <AssignmentIcon sx={{ fontSize: 40, color: 'success.main' }} />
                    <Typography variant="h6">0</Typography>
                    <Typography color="text.secondary">Проверено заданий</Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} md={4}>
                  <Box textAlign="center">
                    <SchoolIcon sx={{ fontSize: 40, color: 'warning.main' }} />
                    <Typography variant="h6">0</Typography>
                    <Typography color="text.secondary">Средний балл</Typography>
                  </Box>
                </Grid>
              </Grid>
            </Paper>
          </Grid>
        )}
      </Grid>
    </Container>
  );
};

export default Dashboard; 