import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = 'http://localhost:3001/api';

// Async thunks
export const fetchAssignments = createAsyncThunk(
  'assignments/fetchAssignments',
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        return rejectWithValue('Не авторизован');
      }

      const response = await axios.get(`${API_URL}/assignments`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Преобразуем данные в нужный формат и удаляем дубликаты
      const assignments = response.data.reduce((acc, assignment) => {
        // Проверяем, нет ли уже такого задания
        if (!acc.find(a => a.id === assignment.id)) {
          acc.push({
            id: assignment.id,
            title: assignment.title,
            description: assignment.description,
            dueDate: assignment.due_date,
            maxScore: assignment.max_score,
            correctAnswer: assignment.correct_answer,
            createdAt: assignment.created_at,
            teacherName: `${assignment.teacher_first_name} ${assignment.teacher_last_name}`,
            isSubmitted: assignment.is_submitted,
            isCorrect: assignment.is_correct,
            submissionDate: assignment.submission_date,
            feedback: assignment.feedback,
            checkedBy: assignment.checked_by,
            checkedAt: assignment.checked_at,
            solved_count: parseInt(assignment.solved_count) || 0,
            submissions: assignment.submission_id ? [{
              user_id: assignment.checked_by,
              is_correct: assignment.is_correct,
              submitted_at: assignment.submission_date,
              feedback: assignment.feedback
            }] : []
          });
        }
        return acc;
      }, []);

      console.log('Преобразованные задания:', assignments);
      return assignments;
    } catch (error) {
      console.error('Ошибка при получении заданий:', error);
      if (error.response?.status === 401) {
        return rejectWithValue('Не авторизован');
      }
      if (error.response?.status === 403) {
        return rejectWithValue('Доступ запрещен');
      }
      return rejectWithValue(error.response?.data?.message || 'Ошибка при получении заданий');
    }
  }
);

export const fetchAssignmentDetails = createAsyncThunk(
  'assignments/fetchAssignmentDetails',
  async (id, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/assignments/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Ошибка при загрузке деталей задания');
    }
  }
);

export const createAssignment = createAsyncThunk(
  'assignments/createAssignment',
  async (assignment, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      const user = JSON.parse(localStorage.getItem('user'));
      
      console.log('Creating assignment with:', {
        token: token ? 'Token exists' : 'No token',
        user: user ? {
          id: user.id,
          role: user.role,
          email: user.email
        } : 'No user',
        assignment: assignment
      });
      
      if (!token || !user) {
        console.log('Access denied: No token or user');
        throw new Error('Нет доступа');
      }

      if (user.role !== 'teacher') {
        console.log('Access denied: User is not a teacher. Role:', user.role);
        throw new Error('Только преподаватели могут создавать задания');
      }

      // Форматируем дату в YYYY-MM-DD
      const dueDate = new Date(assignment.due_date);
      const formattedDate = dueDate.toISOString().split('T')[0];

      const assignmentData = {
        title: assignment.title,
        description: assignment.description,
        due_date: formattedDate,
        max_score: parseInt(assignment.max_score),
        correct_answer: assignment.correct_answer
      };

      console.log('Отправка данных задания:', assignmentData);
      const response = await axios.post(`${API_URL}/assignments`, assignmentData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      return response.data;
    } catch (error) {
      console.error('Ошибка при создании задания:', error);
      return rejectWithValue(error.response?.data?.message || 'Ошибка при создании задания');
    }
  }
);

export const submitAssignment = createAsyncThunk(
  'assignments/submitAssignment',
  async ({ assignmentId, code }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        return rejectWithValue('Требуется авторизация');
      }

      console.log('Отправка решения на сервер:', { assignmentId, codeLength: code.length });
      const response = await axios.post(
        `${API_URL}/submissions/${assignmentId}`,
        { code },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      console.log('Ответ от сервера:', response.data);
      return response.data;
    } catch (error) {
      console.error('Ошибка при отправке решения:', error);
      if (error.response) {
        return rejectWithValue(error.response.data.message || 'Ошибка при отправке решения');
      }
      return rejectWithValue('Ошибка при отправке решения');
    }
  }
);

export const gradeSubmission = createAsyncThunk(
  'assignments/gradeSubmission',
  async ({ assignmentId, submissionId, gradeData }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API_URL}/assignments/${assignmentId}/submissions/${submissionId}/grade`,
        gradeData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Ошибка при оценке решения');
    }
  }
);

export const fetchAssignmentStats = createAsyncThunk(
  'assignments/fetchAssignmentStats',
  async (assignmentId, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/assignments/${assignmentId}/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const deleteAssignment = createAsyncThunk(
  'assignments/deleteAssignment',
  async (assignmentId, { rejectWithValue }) => {
    try {
      console.log('Начало удаления задания:', assignmentId);
      const token = localStorage.getItem('token');
      if (!token) {
        return rejectWithValue('Не авторизован');
      }

      await axios.delete(`${API_URL}/assignments/${assignmentId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      console.log('Задание успешно удалено');
      return assignmentId;
    } catch (error) {
      console.error('Ошибка при удалении задания:', error);
      if (error.response?.status === 404) {
        return rejectWithValue('Задание не найдено');
      }
      if (error.response?.status === 403) {
        return rejectWithValue('У вас нет прав для удаления этого задания');
      }
      return rejectWithValue(error.response?.data?.message || 'Ошибка при удалении задания');
    }
  }
);

const initialState = {
  assignments: [],
  currentAssignment: null,
  submissions: [],
  stats: null,
  loading: false,
  error: null
};

const assignmentsSlice = createSlice({
  name: 'assignments',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentAssignment: (state, action) => {
      state.currentAssignment = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch assignments
      .addCase(fetchAssignments.pending, (state) => {
        console.log('Начало загрузки заданий...');
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAssignments.fulfilled, (state, action) => {
        console.log('Задания успешно загружены:', action.payload);
        state.loading = false;
        state.assignments = action.payload;
      })
      .addCase(fetchAssignments.rejected, (state, action) => {
        console.error('Ошибка при загрузке заданий:', action.payload);
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch assignment details
      .addCase(fetchAssignmentDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAssignmentDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.currentAssignment = action.payload;
      })
      .addCase(fetchAssignmentDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create assignment
      .addCase(createAssignment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createAssignment.fulfilled, (state, action) => {
        state.loading = false;
        state.assignments.push(action.payload);
      })
      .addCase(createAssignment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Submit assignment
      .addCase(submitAssignment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(submitAssignment.fulfilled, (state, action) => {
        state.loading = false;
        console.log('Обработка успешной отправки:', action.payload);
        const assignmentIndex = state.assignments.findIndex(
          a => a.id === action.payload.assignment_id
        );
        if (assignmentIndex !== -1) {
          const currentUser = JSON.parse(localStorage.getItem('user'));
          console.log('Обновление задания:', {
            before: state.assignments[assignmentIndex],
            after: {
              ...state.assignments[assignmentIndex],
              submissions: [
                ...(state.assignments[assignmentIndex].submissions || []),
                {
                  user_id: currentUser.id,
                  is_correct: action.payload.is_correct,
                  submitted_at: action.payload.submitted_at,
                  feedback: action.payload.feedback
                }
              ],
              solved_count: action.payload.is_correct ? (state.assignments[assignmentIndex].solved_count || 0) + 1 : state.assignments[assignmentIndex].solved_count,
              isSubmitted: true,
              isCorrect: action.payload.is_correct,
              submissionDate: action.payload.submitted_at,
              feedback: action.payload.feedback
            }
          });
          state.assignments[assignmentIndex] = {
            ...state.assignments[assignmentIndex],
            submissions: [
              ...(state.assignments[assignmentIndex].submissions || []),
              {
                user_id: currentUser.id,
                is_correct: action.payload.is_correct,
                submitted_at: action.payload.submitted_at,
                feedback: action.payload.feedback
              }
            ],
            solved_count: action.payload.is_correct ? (state.assignments[assignmentIndex].solved_count || 0) + 1 : state.assignments[assignmentIndex].solved_count,
            isSubmitted: true,
            isCorrect: action.payload.is_correct,
            submissionDate: action.payload.submitted_at,
            feedback: action.payload.feedback
          };
        }
      })
      .addCase(submitAssignment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Grade submission
      .addCase(gradeSubmission.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(gradeSubmission.fulfilled, (state, action) => {
        state.loading = false;
        if (state.currentAssignment) {
          const submissionIndex = state.currentAssignment.submissions.findIndex(
            (s) => s.id === action.payload.id
          );
          if (submissionIndex !== -1) {
            state.currentAssignment.submissions[submissionIndex] = action.payload;
          }
        }
      })
      .addCase(gradeSubmission.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch assignment stats
      .addCase(fetchAssignmentStats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAssignmentStats.fulfilled, (state, action) => {
        state.loading = false;
        state.stats = action.payload;
      })
      .addCase(fetchAssignmentStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Ошибка при получении статистики';
      })
      // Delete assignment
      .addCase(deleteAssignment.fulfilled, (state, action) => {
        console.log('Удаление задания успешно:', action.payload);
        state.assignments = state.assignments.filter(assignment => assignment.id !== action.payload);
        state.error = null;
      })
      .addCase(deleteAssignment.rejected, (state, action) => {
        console.error('Ошибка при удалении задания:', action.payload);
        state.error = action.payload;
      });
  }
});

export const { clearError, setCurrentAssignment } = assignmentsSlice.actions;
export default assignmentsSlice.reducer; 