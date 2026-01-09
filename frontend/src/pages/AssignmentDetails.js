import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  Box,
  Grid,
  Button,
  CircularProgress,
  Alert,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Rating
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAssignmentDetails, gradeSubmission } from '../store/slices/assignmentsSlice';

const AssignmentDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { currentAssignment, loading, error } = useSelector((state) => state.assignments);
  const { user } = useSelector((state) => state.auth);
  const [gradeDialogOpen, setGradeDialogOpen] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [gradeData, setGradeData] = useState({
    score: '',
    feedback: ''
  });

  useEffect(() => {
    dispatch(fetchAssignmentDetails(id));
  }, [dispatch, id]);

  const handleGradeClick = (submission) => {
    setSelectedSubmission(submission);
    setGradeData({
      score: submission.score || '',
      feedback: submission.feedback || ''
    });
    setGradeDialogOpen(true);
  };

  const handleGradeSubmit = async () => {
    try {
      await dispatch(gradeSubmission({
        assignmentId: id,
        submissionId: selectedSubmission.id,
        gradeData
      })).unwrap();
      setGradeDialogOpen(false);
      setSelectedSubmission(null);
    } catch (error) {
      console.error('Error grading submission:', error);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Container>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  if (!currentAssignment) {
    return (
      <Container>
        <Alert severity="info">Задание не найдено</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom>
          {currentAssignment.title}
        </Typography>
        <Typography variant="body1" paragraph>
          {currentAssignment.description}
        </Typography>
        <Box display="flex" gap={2} mb={3}>
          <Chip
            label={`Срок: ${new Date(currentAssignment.due_date).toLocaleDateString()}`}
            color="primary"
          />
          <Chip
            label={`Макс. балл: ${currentAssignment.max_score}`}
            color="secondary"
          />
          <Chip
            label={`Преподаватель: ${currentAssignment.first_name} ${currentAssignment.last_name}`}
          />
        </Box>

        <Divider sx={{ my: 3 }} />

        {user?.role === 'teacher' ? (
          <>
            <Typography variant="h6" gutterBottom>
              Решения студентов
            </Typography>
            <List>
              {currentAssignment.submissions?.map((submission) => (
                <React.Fragment key={submission.id}>
                  <ListItem>
                    <ListItemText
                      primary={`${submission.first_name} ${submission.last_name}`}
                      secondary={
                        <>
                          <Typography component="span" variant="body2">
                            Отправлено: {new Date(submission.submitted_at).toLocaleString()}
                          </Typography>
                          <br />
                          <Typography component="span" variant="body2">
                            Статус: {submission.score !== null ? 'Проверено' : 'На проверке'}
                          </Typography>
                          {submission.score !== null && (
                            <Typography component="span" variant="body2" color="primary">
                              Оценка: {submission.score}/{currentAssignment.max_score}
                            </Typography>
                          )}
                        </>
                      }
                    />
                    <ListItemSecondaryAction>
                      <Button
                        variant="outlined"
                        onClick={() => handleGradeClick(submission)}
                      >
                        {submission.score !== null ? 'Изменить оценку' : 'Оценить'}
                      </Button>
                    </ListItemSecondaryAction>
                  </ListItem>
                  <Divider />
                </React.Fragment>
              ))}
            </List>
          </>
        ) : (
          <>
            <Typography variant="h6" gutterBottom>
              Ваше решение
            </Typography>
            {currentAssignment.submissions?.find(
              (s) => s.student_id === user.id
            ) ? (
              <Paper variant="outlined" sx={{ p: 2, backgroundColor: '#f5f5f5' }}>
                <pre style={{ margin: 0 }}>
                  {currentAssignment.submissions.find(
                    (s) => s.student_id === user.id
                  ).code}
                </pre>
              </Paper>
            ) : (
              <Typography color="text.secondary">
                Вы еще не отправили решение
              </Typography>
            )}
          </>
        )}
      </Paper>

      {/* Диалог оценки */}
      <Dialog open={gradeDialogOpen} onClose={() => setGradeDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          Оценка работы: {selectedSubmission?.first_name} {selectedSubmission?.last_name}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Отправлено: {selectedSubmission?.submitted_at && new Date(selectedSubmission.submitted_at).toLocaleString()}
            </Typography>

            <Box sx={{ mt: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Код решения:
              </Typography>
              <Paper
                variant="outlined"
                sx={{
                  p: 2,
                  backgroundColor: '#f5f5f5',
                  maxHeight: '200px',
                  overflow: 'auto',
                }}
              >
                <pre style={{ margin: 0 }}>{selectedSubmission?.code}</pre>
              </Paper>
            </Box>

            <Typography variant="subtitle1" gutterBottom>
              Оценка (максимум {currentAssignment.max_score} баллов):
            </Typography>
            <TextField
              type="number"
              value={gradeData.score}
              onChange={(e) =>
                setGradeData({
                  ...gradeData,
                  score: Math.min(
                    Math.max(0, parseInt(e.target.value, 10) || 0),
                    currentAssignment.max_score
                  ),
                })
              }
              fullWidth
              margin="dense"
              inputProps={{
                min: 0,
                max: currentAssignment.max_score,
              }}
            />

            <Typography variant="subtitle1" sx={{ mt: 2 }} gutterBottom>
              Комментарий к работе:
            </Typography>
            <TextField
              multiline
              rows={4}
              value={gradeData.feedback}
              onChange={(e) =>
                setGradeData({ ...gradeData, feedback: e.target.value })
              }
              fullWidth
              margin="dense"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setGradeDialogOpen(false)}>Отмена</Button>
          <Button onClick={handleGradeSubmit} variant="contained">
            Сохранить оценку
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default AssignmentDetails; 