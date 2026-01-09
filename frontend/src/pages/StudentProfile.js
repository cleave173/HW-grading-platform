import React, { useEffect, useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  LinearProgress,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  Alert,
} from '@mui/material';
import { useSelector, useDispatch } from 'react-redux';
import { fetchAssignments } from '../store/slices/assignmentsSlice';

const StudentProfile = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { assignments, loading, error } = useSelector((state) => state.assignments);
  const [stats, setStats] = useState({
    totalAssignments: 0,
    completedAssignments: 0,
    averageScore: 0,
    submissions: [],
  });

  useEffect(() => {
    dispatch(fetchAssignments());
  }, [dispatch]);

  useEffect(() => {
    if (assignments.length > 0) {
      // В реальном приложении эти данные должны приходить с бэкенда
      const mockSubmissions = assignments.map((assignment) => ({
        id: assignment.id,
        assignmentTitle: assignment.title,
        submittedAt: new Date(
          Date.now() - Math.floor(Math.random() * 10 * 24 * 60 * 60 * 1000)
        ),
        score: Math.floor(Math.random() * (assignment.maxScore + 1)),
        maxScore: assignment.maxScore,
        status: Math.random() > 0.3 ? 'graded' : 'pending',
      }));

      const completed = mockSubmissions.filter(
        (sub) => sub.status === 'graded'
      ).length;

      const avgScore =
        mockSubmissions.reduce((acc, sub) => {
          return sub.status === 'graded' ? acc + (sub.score / sub.maxScore) * 100 : acc;
        }, 0) / (completed || 1);

      setStats({
        totalAssignments: assignments.length,
        completedAssignments: completed,
        averageScore: avgScore,
        submissions: mockSubmissions,
      });
    }
  }, [assignments]);

  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '60vh',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg">
        <Alert severity="error" sx={{ mt: 4 }}>
          {error}
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ mt: 4, mb: 6 }}>
        <Grid container spacing={4}>
          <Grid item xs={12}>
            <Paper sx={{ p: 4, mb: 4 }}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  mb: 4,
                }}
              >
                <Box
                  sx={{
                    width: 80,
                    height: 80,
                    borderRadius: '50%',
                    backgroundColor: 'primary.main',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '2rem',
                    mr: 3,
                  }}
                >
                  {user.firstName[0]}
                  {user.lastName[0]}
                </Box>
                <Box>
                  <Typography variant="h4">
                    {user.firstName} {user.lastName}
                  </Typography>
                  <Typography variant="subtitle1" color="text.secondary">
                    {user.email}
                  </Typography>
                </Box>
              </Box>
            </Paper>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Выполнено заданий
                </Typography>
                <Typography variant="h3" sx={{ mb: 2 }}>
                  {stats.completedAssignments}/{stats.totalAssignments}
                </Typography>
                <LinearProgress
                  variant="determinate"
                  value={(stats.completedAssignments / stats.totalAssignments) * 100}
                  sx={{ height: 8, borderRadius: 4 }}
                />
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Средний балл
                </Typography>
                <Typography variant="h3" sx={{ mb: 2 }}>
                  {stats.averageScore.toFixed(1)}%
                </Typography>
                <LinearProgress
                  variant="determinate"
                  value={stats.averageScore}
                  sx={{ height: 8, borderRadius: 4 }}
                />
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Активные задания
                </Typography>
                <Typography variant="h3" sx={{ mb: 2 }}>
                  {stats.totalAssignments - stats.completedAssignments}
                </Typography>
                <LinearProgress
                  variant="determinate"
                  value={
                    ((stats.totalAssignments - stats.completedAssignments) /
                      stats.totalAssignments) *
                    100
                  }
                  sx={{ height: 8, borderRadius: 4 }}
                />
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h5" gutterBottom>
                История заданий
              </Typography>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Задание</TableCell>
                      <TableCell>Дата отправки</TableCell>
                      <TableCell>Статус</TableCell>
                      <TableCell align="right">Оценка</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {stats.submissions.map((submission) => (
                      <TableRow key={submission.id}>
                        <TableCell>{submission.assignmentTitle}</TableCell>
                        <TableCell>
                          {submission.submittedAt.toLocaleDateString('ru-RU')}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={
                              submission.status === 'graded'
                                ? 'Проверено'
                                : 'На проверке'
                            }
                            color={
                              submission.status === 'graded' ? 'success' : 'warning'
                            }
                            size="small"
                          />
                        </TableCell>
                        <TableCell align="right">
                          {submission.status === 'graded'
                            ? `${submission.score}/${submission.maxScore}`
                            : '—'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          </Grid>
        </Grid>
      </Box>
    </Container>
  );
};

export default StudentProfile; 