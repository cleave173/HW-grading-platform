import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
  Box,
  Rating,
  Divider
} from '@mui/material';
import { useDispatch } from 'react-redux';
import { updateSubmissionGrade } from '../store/slices/assignmentsSlice';

const GradingDialog = ({ open, onClose, submission }) => {
  const dispatch = useDispatch();
  const [grade, setGrade] = useState(submission?.manual_score || 0);
  const [feedback, setFeedback] = useState(submission?.feedback || '');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    try {
      setLoading(true);
      await dispatch(updateSubmissionGrade({
        submissionId: submission.id,
        grade,
        feedback
      })).unwrap();
      onClose();
    } catch (error) {
      console.error('Ошибка при сохранении оценки:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Оценка работы</DialogTitle>
      <DialogContent>
        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle1" gutterBottom>
            Студент: {submission?.student_name}
          </Typography>
          <Typography variant="subtitle1" gutterBottom>
            Задание: {submission?.assignment_title}
          </Typography>
          <Divider sx={{ my: 2 }} />
          
          <Typography variant="h6" gutterBottom>
            Содержание работы:
          </Typography>
          <Typography variant="body1" sx={{ mb: 2, whiteSpace: 'pre-wrap' }}>
            {submission?.content}
          </Typography>
          
          <Typography variant="h6" gutterBottom>
            Результаты автоматических тестов:
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Оценка: {submission?.automated_score || 0}
          </Typography>
          
          <Box sx={{ mt: 3 }}>
            <Typography variant="h6" gutterBottom>
              Ручная оценка:
            </Typography>
            <Rating
              value={grade}
              onChange={(event, newValue) => setGrade(newValue)}
              max={10}
              size="large"
              sx={{ mb: 2 }}
            />
            
            <TextField
              label="Комментарий к работе"
              multiline
              rows={4}
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              fullWidth
              variant="outlined"
              sx={{ mt: 2 }}
            />
          </Box>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Отмена</Button>
        <Button 
          onClick={handleSubmit} 
          variant="contained" 
          disabled={loading}
        >
          Сохранить оценку
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default GradingDialog; 