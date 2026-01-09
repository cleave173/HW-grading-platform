import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  Box,
  TextField,
  Button,
  CircularProgress,
  Alert,
  Stepper,
  Step,
  StepLabel,
  Divider
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAssignmentDetails, submitAssignment } from '../store/slices/assignmentsSlice';

const steps = ['Ввод кода', 'Проверка', 'Подтверждение'];

const SubmissionForm = () => {
  const { assignmentId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { currentAssignment, loading, error } = useSelector((state) => state.assignments);
  const { user } = useSelector((state) => state.auth);
  const [activeStep, setActiveStep] = useState(0);
  const [code, setCode] = useState('');
  const [submissionError, setSubmissionError] = useState(null);

  useEffect(() => {
    dispatch(fetchAssignmentDetails(assignmentId));
  }, [dispatch, assignmentId]);

  const handleNext = () => {
    if (activeStep === steps.length - 1) {
      handleSubmit();
    } else {
      setActiveStep((prevStep) => prevStep + 1);
    }
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };

  const handleSubmit = async () => {
    try {
      await dispatch(submitAssignment({ assignmentId, code })).unwrap();
      navigate(`/assignments/${assignmentId}`);
    } catch (error) {
      setSubmissionError(error.message || 'Ошибка при отправке решения');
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

  const renderStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Box sx={{ mt: 2 }}>
            <Typography variant="h6" gutterBottom>
              Описание задания:
            </Typography>
            <Typography paragraph>{currentAssignment.description}</Typography>
            <Typography variant="h6" gutterBottom>
              Ваше решение:
            </Typography>
            <TextField
              multiline
              rows={15}
              fullWidth
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Введите ваш код здесь..."
              variant="outlined"
              sx={{ fontFamily: 'monospace' }}
            />
          </Box>
        );
      case 1:
        return (
          <Box sx={{ mt: 2 }}>
            <Typography variant="h6" gutterBottom>
              Проверьте ваше решение:
            </Typography>
            <Paper
              variant="outlined"
              sx={{
                p: 2,
                backgroundColor: '#f5f5f5',
                maxHeight: '400px',
                overflow: 'auto',
              }}
            >
              <pre style={{ margin: 0, fontFamily: 'monospace' }}>{code}</pre>
            </Paper>
          </Box>
        );
      case 2:
        return (
          <Box sx={{ mt: 2 }}>
            <Typography variant="h6" gutterBottom>
              Подтверждение отправки:
            </Typography>
            <Typography paragraph>
              Вы уверены, что хотите отправить это решение? После отправки вы не сможете его изменить.
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Задание: {currentAssignment.title}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Срок сдачи: {new Date(currentAssignment.due_date).toLocaleString()}
            </Typography>
          </Box>
        );
      default:
        return null;
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom>
          Отправка решения
        </Typography>
        <Typography variant="subtitle1" color="text.secondary" gutterBottom>
          {currentAssignment.title}
        </Typography>

        <Stepper activeStep={activeStep} sx={{ mt: 4, mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        <Divider sx={{ my: 3 }} />

        {renderStepContent(activeStep)}

        {submissionError && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {submissionError}
          </Alert>
        )}

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
          {activeStep > 0 && (
            <Button onClick={handleBack} sx={{ mr: 1 }}>
              Назад
            </Button>
          )}
          <Button
            variant="contained"
            onClick={handleNext}
            disabled={activeStep === 0 && !code.trim()}
          >
            {activeStep === steps.length - 1 ? 'Отправить' : 'Далее'}
          </Button>
        </Box>
      </Paper>
    </Container>
  );
};

export default SubmissionForm; 