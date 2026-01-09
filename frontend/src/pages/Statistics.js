import React, { useEffect, useState } from 'react';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow
} from '@mui/material';
import { useSelector } from 'react-redux';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

const Statistics = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const user = useSelector(state => state.auth.user);

  useEffect(() => {
    const fetchStatistics = async () => {
      try {
        const response = await fetch('/api/statistics', {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        const data = await response.json();
        setStats(data);
      } catch (error) {
        console.error('Ошибка при загрузке статистики:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStatistics();
  }, []);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        Статистика
      </Typography>

      <Grid container spacing={3}>
        {/* Общая статистика */}
        <Grid item xs={12} md={4}>
          <Paper
            sx={{
              p: 2,
              display: 'flex',
              flexDirection: 'column',
              height: 240,
            }}
          >
            <Typography variant="h6" gutterBottom>
              Общая информация
            </Typography>
            <Box sx={{ mt: 2 }}>
              <Typography variant="body1">
                Всего заданий: {stats?.totalAssignments}
              </Typography>
              <Typography variant="body1">
                Выполнено заданий: {stats?.completedAssignments}
              </Typography>
              <Typography variant="body1">
                Средний балл: {stats?.averageGrade?.toFixed(2)}
              </Typography>
            </Box>
          </Paper>
        </Grid>

        {/* График успеваемости */}
        <Grid item xs={12} md={8}>
          <Paper
            sx={{
              p: 2,
              display: 'flex',
              flexDirection: 'column',
              height: 240,
            }}
          >
            <Typography variant="h6" gutterBottom>
              Динамика успеваемости
            </Typography>
            <ResponsiveContainer>
              <BarChart
                data={stats?.gradeDistribution}
                margin={{
                  top: 5,
                  right: 30,
                  left: 20,
                  bottom: 5,
                }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="value" fill="#8884d8" name="Количество оценок" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Таблица последних результатов */}
        <Grid item xs={12}>
          <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column' }}>
            <Typography variant="h6" gutterBottom>
              Последние результаты
            </Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Задание</TableCell>
                    <TableCell>Дата сдачи</TableCell>
                    <TableCell>Автоматическая оценка</TableCell>
                    <TableCell>Ручная оценка</TableCell>
                    <TableCell>Итоговая оценка</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {stats?.recentSubmissions?.map((submission) => (
                    <TableRow key={submission.id}>
                      <TableCell>{submission.assignment_title}</TableCell>
                      <TableCell>
                        {new Date(submission.submitted_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell>{submission.automated_score}</TableCell>
                      <TableCell>{submission.manual_score}</TableCell>
                      <TableCell>
                        {((submission.automated_score + submission.manual_score) / 2).toFixed(1)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Statistics; 