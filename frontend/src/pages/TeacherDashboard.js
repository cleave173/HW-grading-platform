import React, { useEffect, useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Chip,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Rating,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Divider
} from '@mui/material';
import { useSelector, useDispatch } from 'react-redux';
import {
  fetchAssignments,
  gradeSubmission,
  fetchAssignmentStats
} from '../store/slices/assignmentsSlice';
import { useNavigate } from 'react-router-dom';

const TeacherDashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { assignments, loading, error } = useSelector(
    (state) => state.assignments
  );
  const [stats, setStats] = useState(null);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [gradeDialogOpen, setGradeDialogOpen] = useState(false);
  const [score, setScore] = useState('');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    dispatch(fetchAssignments());
  }, [dispatch]);

  const handleGradeClick = (submission) => {
    setSelectedSubmission(submission);
    setScore(submission.score || '');
    setFeedback(submission.feedback || '');
    setGradeDialogOpen(true);
  };

  const handleGradeSubmit = async () => {
    if (!selectedSubmission) return;

    try {
      await dispatch(gradeSubmission({
        assignmentId: selectedSubmission.assignment_id,
        submissionId: selectedSubmission.id,
        gradeData: {
          score: parseFloat(score),
          feedback
        }
      })).unwrap();
      setGradeDialogOpen(false);
      setSelectedSubmission(null);
    } catch (error) {
      console.error('Error grading submission:', error);
    }
  };

  const handleAssignmentClick = async (assignmentId) => {
    try {
      const stats = await dispatch(fetchAssignmentStats(assignmentId)).unwrap();
      setStats(stats);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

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
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Задания
            </Typography>
            <List>
              {assignments.map((assignment) => (
                <React.Fragment key={assignment.id}>
                  <ListItem
                    button
                    onClick={() => handleAssignmentClick(assignment.id)}
                  >
                    <ListItemText
                      primary={assignment.title}
                      secondary={
                        <>
                          <Typography component="span" variant="body2">
                            {assignment.description}
                          </Typography>
                          <br />
                          <Typography component="span" variant="body2" color="textSecondary">
                            Срок сдачи: {new Date(assignment.due_date).toLocaleDateString()}
                          </Typography>
                        </>
                      }
                    />
                    <ListItemSecondaryAction>
                      <Button
                        variant="contained"
                        color="primary"
                        onClick={() => navigate(`/assignments/${assignment.id}`)}
                      >
                        Просмотр
                      </Button>
                    </ListItemSecondaryAction>
                  </ListItem>
                  {stats && stats.assignment_id === assignment.id && (
                    <ListItem>
                      <Grid container spacing={2}>
                        <Grid item xs={12} sm={6} md={3}>
                          <Paper sx={{ p: 1, textAlign: 'center' }}>
                            <Typography variant="subtitle2">Всего решений</Typography>
                            <Typography variant="h6">{stats.total_submissions}</Typography>
                          </Paper>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                          <Paper sx={{ p: 1, textAlign: 'center' }}>
                            <Typography variant="subtitle2">Проверено</Typography>
                            <Typography variant="h6">{stats.graded_submissions}</Typography>
                          </Paper>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                          <Paper sx={{ p: 1, textAlign: 'center' }}>
                            <Typography variant="subtitle2">Средний балл</Typography>
                            <Typography variant="h6">
                              {stats.average_score ? stats.average_score.toFixed(1) : '0'}
                            </Typography>
                          </Paper>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                          <Paper sx={{ p: 1, textAlign: 'center' }}>
                            <Typography variant="subtitle2">Опоздавших</Typography>
                            <Typography variant="h6">{stats.late_submissions}</Typography>
                          </Paper>
                        </Grid>
                      </Grid>
                    </ListItem>
                  )}
                  <Divider />
                </React.Fragment>
              ))}
            </List>
          </Paper>
        </Grid>
      </Grid>

      <Dialog
        open={gradeDialogOpen}
        onClose={() => setGradeDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Проверка решения</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <TextField
              fullWidth
              label="Оценка"
              type="number"
              value={score}
              onChange={(e) => setScore(e.target.value)}
              margin="normal"
            />
            <TextField
              fullWidth
              label="Обратная связь"
              multiline
              rows={4}
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              margin="normal"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setGradeDialogOpen(false)}>Отмена</Button>
          <Button onClick={handleGradeSubmit} variant="contained" color="primary">
            Сохранить
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default TeacherDashboard; 