const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const assignmentRoutes = require('./routes/assignments');
const submissionRoutes = require('./routes/submissions');
const statisticsRoutes = require('./routes/statistics');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Логирование всех запросов
app.use((req, res, next) => {
  console.log(`=== Новый запрос ===`);
  console.log(`Метод: ${req.method}`);
  console.log(`Путь: ${req.path}`);
  console.log(`Заголовки:`, req.headers);
  console.log(`Тело запроса:`, req.body);
  console.log(`==================`);
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/submissions', submissionRoutes);
app.use('/api/statistics', statisticsRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('=== Ошибка сервера ===');
  console.error('Сообщение:', err.message);
  console.error('Стек:', err.stack);
  console.error('===================');
  res.status(500).json({ 
    message: 'Что-то пошло не так!',
    error: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Сервер запущен на порту ${PORT}`);
  console.log('Доступные маршруты:');
  console.log('- /api/auth');
  console.log('- /api/assignments');
  console.log('- /api/submissions');
  console.log('- /api/statistics');
}); 