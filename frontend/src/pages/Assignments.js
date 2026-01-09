import React, { useEffect, useState } from 'react';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Button,
  Box,
  CircularProgress,
  Alert,
  Card,
  CardContent,
  CardActions,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Stepper,
  Step,
  StepLabel,
  Divider,
  Fade,
  Grow,
  Zoom
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchAssignments, createAssignment, submitAssignment, deleteAssignment } from '../store/slices/assignmentsSlice';
import { Add as AddIcon, Assignment as AssignmentIcon, CheckCircle as CheckCircleIcon, Delete as DeleteIcon, Edit as EditIcon } from '@mui/icons-material';
import { useSnackbar } from 'notistack';

const Assignments = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { assignments, loading, error } = useSelector((state) => state.assignments);
  const { user } = useSelector((state) => state.auth);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [submissionCode, setSubmissionCode] = useState('');
  const [openCreateDialog, setOpenCreateDialog] = useState(false);
  const [newAssignment, setNewAssignment] = useState({
    title: '',
    description: '',
    due_date: '',
    max_score: '',
    correct_answer: ''
  });
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [assignmentToDelete, setAssignmentToDelete] = useState(null);
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    console.log('Бет жүктелуде...');
    console.log('Қазіргі қолданушы:', user);
    
    if (user) {
      console.log('Тапсырмаларды жүктеу басталды...');
      dispatch(fetchAssignments());
    }
  }, [dispatch, user]);

  const handleOpenDialog = (assignment) => {
    setSelectedAssignment(assignment);
    setSubmissionCode('');
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedAssignment(null);
    setSubmissionCode('');
  };

  const handleSubmit = async () => {
    if (!submissionCode.trim()) {
      enqueueSnackbar('Шешімді енгізіңіз', { variant: 'warning' });
      return;
    }

    try {
      console.log('Отправка решения для задания:', selectedAssignment.id);
      const result = await dispatch(submitAssignment({
        assignmentId: selectedAssignment.id,
        code: submissionCode
      })).unwrap();

      console.log('Результат отправки:', result);

      if (result.is_correct) {
        enqueueSnackbar('Дұрыс', { variant: 'success' });
        handleCloseDialog();
        setSubmissionCode('');
        await dispatch(fetchAssignments());
      } else {
        enqueueSnackbar('Қате шешім, қайталап көріңіз', { variant: 'error' });
      }
    } catch (error) {
      console.error('Ошибка при отправке решения:', error);
      enqueueSnackbar(error, { variant: 'error' });
    }
  };

  const handleCreateAssignment = async () => {
    if (!user || user.role !== 'teacher') {
      enqueueSnackbar('Тек оқытушылар тапсырма құра алады', { variant: 'error' });
      return;
    }

    try {
      await dispatch(createAssignment(newAssignment)).unwrap();
      enqueueSnackbar('Тапсырма сәтті құрылды', { variant: 'success' });
      setOpenCreateDialog(false);
      setNewAssignment({
        title: '',
        description: '',
        due_date: '',
        max_score: '',
        correct_answer: ''
      });
      dispatch(fetchAssignments());
    } catch (error) {
      console.error('Ошибка при создании задания:', error);
      enqueueSnackbar(error, { variant: 'error' });
    }
  };

  const handleDeleteAssignment = async (assignmentId) => {
    try {
      console.log('Начало удаления задания:', assignmentId);
      await dispatch(deleteAssignment(assignmentId)).unwrap();
      enqueueSnackbar('Тапсырма сәтті жойылды', { variant: 'success' });
      setOpenDeleteDialog(false);
      await dispatch(fetchAssignments());
    } catch (error) {
      console.error('Ошибка при удалении задания:', error);
      enqueueSnackbar(error, { variant: 'error' });
    }
  };

  const getAssignmentStatus = (assignment) => {
    console.log('Получение статуса для задания:', assignment);
    if (user?.role === 'teacher') {
      return `Дұрыс шешкен: ${assignment.solved_count || 0} студент`;
    }

    // Проверяем, есть ли решение от текущего пользователя
    const userSubmission = assignment.submissions?.find(sub => sub.user_id === user?.id);
    console.log('Решение пользователя:', userSubmission);
    
    if (!userSubmission) {
      return 'Шешілмеген';
    }
    
    if (userSubmission.is_correct) {
      return 'Дұрыс шешілген';
    }
    
    return 'Қате';
  };

  const getStatusColor = (assignment) => {
    console.log('Получение цвета статуса для задания:', assignment);
    if (user?.role === 'teacher') {
      return 'primary';
    }

    // Проверяем, есть ли решение от текущего пользователя
    const userSubmission = assignment.submissions?.find(sub => sub.user_id === user?.id);
    console.log('Решение пользователя для цвета:', userSubmission);
    
    if (!userSubmission) {
      return 'default';
    }
    
    if (userSubmission.is_correct) {
      return 'success';
    }
    
    return 'error';
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <Typography color="error">{error}</Typography>
      </Box>
    );
  }

  if (assignments.length === 0) {
    console.log('Қол жетімді тапсырмалар жоқ');
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Typography variant="h4" component="h1" sx={{ 
          fontWeight: 600,
          background: 'linear-gradient(45deg, #2196f3 30%, #21CBF3 90%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}>
          Тапсырмалар
        </Typography>
        {user?.role === 'teacher' && (
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={() => setOpenCreateDialog(true)}
            sx={{
              background: 'linear-gradient(45deg, #2196f3 30%, #21CBF3 90%)',
              boxShadow: '0 3px 5px 2px rgba(33, 203, 243, .3)',
            }}
          >
            Тапсырма құру
          </Button>
        )}
      </Box>

      <Grid container spacing={3}>
        {assignments.map((assignment, index) => (
          <Grid item xs={12} key={assignment.id}>
            <Card sx={{ 
              transition: 'transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0 8px 12px rgba(0, 0, 0, 0.15)',
              }
            }}>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                  <Box flex={1}>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                      {assignment.title}
                    </Typography>
                    <Typography color="textSecondary" gutterBottom>
                      Оқытушы: {assignment.teacherName}
                    </Typography>
                    <Typography variant="body2" paragraph sx={{ color: 'text.secondary' }}>
                      {assignment.description}
                    </Typography>
                    <Box display="flex" gap={1} mb={2} flexWrap="wrap">
                      <Chip
                        label={`Мерзімі: ${new Date(assignment.dueDate).toLocaleDateString()}`}
                        color="primary"
                        size="small"
                        sx={{ 
                          background: 'linear-gradient(45deg, #2196f3 30%, #21CBF3 90%)',
                          color: 'white',
                        }}
                      />
                      <Chip
                        label={`Макс. ұпай: ${assignment.maxScore}`}
                        color="secondary"
                        size="small"
                        sx={{ 
                          background: 'linear-gradient(45deg, #f50057 30%, #ff4081 90%)',
                          color: 'white',
                        }}
                      />
                      <Chip
                        label={getAssignmentStatus(assignment)}
                        color={getStatusColor(assignment)}
                        size="small"
                        sx={{ 
                          background: getStatusColor(assignment) === 'success' 
                            ? 'linear-gradient(45deg, #4caf50 30%, #8bc34a 90%)'
                            : getStatusColor(assignment) === 'error'
                            ? 'linear-gradient(45deg, #f44336 30%, #ff5722 90%)'
                            : getStatusColor(assignment) === 'primary'
                            ? 'linear-gradient(45deg, #2196f3 30%, #21CBF3 90%)'
                            : 'linear-gradient(45deg, #9e9e9e 30%, #bdbdbd 90%)',
                          color: 'white',
                        }}
                      />
                    </Box>
                  </Box>
                  <Box>
                    {user?.role === 'teacher' ? (
                      <Button
                        color="error"
                        startIcon={<DeleteIcon />}
                        onClick={() => {
                          setAssignmentToDelete(assignment);
                          setOpenDeleteDialog(true);
                        }}
                        sx={{
                          background: 'linear-gradient(45deg, #f44336 30%, #ff5722 90%)',
                          color: 'white',
                          '&:hover': {
                            background: 'linear-gradient(45deg, #ff5722 30%, #f44336 90%)',
                          },
                        }}
                      >
                        Жою
                      </Button>
                    ) : (
                      <Button
                        variant="contained"
                        color="primary"
                        onClick={() => handleOpenDialog(assignment)}
                        disabled={assignment.submissions?.some(sub => sub.user_id === user?.id && sub.is_correct)}
                        sx={{
                          background: 'linear-gradient(45deg, #2196f3 30%, #21CBF3 90%)',
                          boxShadow: '0 3px 5px 2px rgba(33, 203, 243, .3)',
                        }}
                      >
                        Шешу
                      </Button>
                    )}
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Диалоги */}
      <Dialog 
        open={openCreateDialog} 
        onClose={() => setOpenCreateDialog(false)}
        PaperProps={{
          sx: {
            background: 'linear-gradient(135deg, #ffffff 0%, #f5f5f5 100%)',
          }
        }}
      >
        <DialogTitle sx={{ 
          background: 'linear-gradient(45deg, #2196f3 30%, #21CBF3 90%)',
          color: 'white',
        }}>
          Жаңа тапсырма құру
        </DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Атауы"
            fullWidth
            value={newAssignment.title}
            onChange={(e) => setNewAssignment({ ...newAssignment, title: e.target.value })}
          />
          <TextField
            margin="dense"
            label="Сипаттама"
            fullWidth
            multiline
            rows={4}
            value={newAssignment.description}
            onChange={(e) => setNewAssignment({ ...newAssignment, description: e.target.value })}
          />
          <TextField
            margin="dense"
            label="Мерзімі"
            type="date"
            fullWidth
            InputLabelProps={{ shrink: true }}
            value={newAssignment.due_date}
            onChange={(e) => setNewAssignment({ ...newAssignment, due_date: e.target.value })}
          />
          <TextField
            margin="dense"
            label="Максималды ұпай"
            type="number"
            fullWidth
            value={newAssignment.max_score}
            onChange={(e) => setNewAssignment({ ...newAssignment, max_score: e.target.value })}
          />
          <TextField
            margin="dense"
            label="Дұрыс жауап"
            fullWidth
            multiline
            rows={4}
            value={newAssignment.correct_answer}
            onChange={(e) => setNewAssignment({ ...newAssignment, correct_answer: e.target.value })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenCreateDialog(false)}>Болдырмау</Button>
          <Button 
            onClick={handleCreateAssignment} 
            color="primary"
            sx={{
              background: 'linear-gradient(45deg, #2196f3 30%, #21CBF3 90%)',
              color: 'white',
              '&:hover': {
                background: 'linear-gradient(45deg, #21CBF3 30%, #2196f3 90%)',
              },
            }}
          >
            Құру
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog 
        open={openDialog} 
        onClose={handleCloseDialog} 
        maxWidth="md" 
        fullWidth
        PaperProps={{
          sx: {
            background: 'linear-gradient(135deg, #ffffff 0%, #f5f5f5 100%)',
          }
        }}
      >
        <DialogTitle sx={{ 
          background: 'linear-gradient(45deg, #2196f3 30%, #21CBF3 90%)',
          color: 'white',
        }}>
          Тапсырма шешу: {selectedAssignment?.title}
        </DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Сіздің шешіміңіз"
            fullWidth
            multiline
            rows={10}
            value={submissionCode}
            onChange={(e) => setSubmissionCode(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Болдырмау</Button>
          <Button 
            onClick={handleSubmit} 
            color="primary"
            sx={{
              background: 'linear-gradient(45deg, #2196f3 30%, #21CBF3 90%)',
              color: 'white',
              '&:hover': {
                background: 'linear-gradient(45deg, #21CBF3 30%, #2196f3 90%)',
              },
            }}
          >
            Жіберу
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog 
        open={openDeleteDialog} 
        onClose={() => setOpenDeleteDialog(false)}
        PaperProps={{
          sx: {
            background: 'linear-gradient(135deg, #ffffff 0%, #f5f5f5 100%)',
          }
        }}
      >
        <DialogTitle sx={{ 
          background: 'linear-gradient(45deg, #f44336 30%, #ff5722 90%)',
          color: 'white',
        }}>
          Жоюды растау
        </DialogTitle>
        <DialogContent>
          <Typography>
            "{assignmentToDelete?.title}" тапсырмасын жойғыңыз келе ме?
            Бұл әрекетті болдырмауға болмайды.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeleteDialog(false)}>Болдырмау</Button>
          <Button 
            onClick={() => handleDeleteAssignment(assignmentToDelete?.id)} 
            color="error"
            sx={{
              background: 'linear-gradient(45deg, #f44336 30%, #ff5722 90%)',
              color: 'white',
              '&:hover': {
                background: 'linear-gradient(45deg, #ff5722 30%, #f44336 90%)',
              },
            }}
          >
            Жою
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Assignments; 