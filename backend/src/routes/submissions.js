const express = require('express');
const pool = require('../db/config');
const { authenticateToken, authorizeRole } = require('../middleware/auth');
const { executeCode } = require('../utils/codeExecutor');
const router = express.Router();

// Функция для нормализации текста (игнорирование регистра и пробелов)
function normalizeText(text) {
  return text.trim().toLowerCase().replace(/\s+/g, ' ');
}

// Отправка решения
router.post('/:assignmentId', authenticateToken, async (req, res) => {
  try {
    console.log('=== Отправка решения ===');
    const { assignmentId } = req.params;
    const { code } = req.body;
    const studentId = req.user.id;

    console.log('Данные запроса:', {
      assignmentId,
      studentId,
      codeLength: code?.length
    });

    // Проверяем существование задания
    const assignment = await pool.query(
      'SELECT * FROM assignments WHERE id = $1',
      [assignmentId]
    );

    if (assignment.rows.length === 0) {
      console.log('Задание не найдено');
      return res.status(404).json({ message: 'Задание не найдено' });
    }

    // Проверяем, не истек ли срок сдачи
    if (new Date() > new Date(assignment.rows[0].due_date)) {
      console.log('Срок сдачи истек');
      return res.status(400).json({ message: 'Срок сдачи задания истек' });
    }

    // Проверяем, не было ли уже правильного решения
    const existingSubmission = await pool.query(
      'SELECT * FROM submissions WHERE assignment_id = $1 AND student_id = $2 AND is_correct = true',
      [assignmentId, studentId]
    );

    if (existingSubmission.rows.length > 0) {
      console.log('Решение уже было отправлено');
      return res.status(400).json({ message: 'Вы уже решили это задание правильно' });
    }

    // Нормализуем ответы для сравнения
    const normalizedCorrectAnswer = normalizeText(assignment.rows[0].correct_answer);
    const normalizedStudentAnswer = normalizeText(code);

    console.log('Сравнение ответов:', {
      correctAnswer: normalizedCorrectAnswer,
      studentAnswer: normalizedStudentAnswer,
      isCorrect: normalizedCorrectAnswer === normalizedStudentAnswer
    });

    // Проверяем ответ
    const isCorrect = normalizedCorrectAnswer === normalizedStudentAnswer;

    // Создаем запись о решении
    const result = await pool.query(
      `INSERT INTO submissions (
        assignment_id, 
        student_id, 
        code, 
        is_correct,
        submitted_at,
        checked_by,
        checked_at,
        feedback
      ) VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP, $5, $6, $7) 
      RETURNING *`,
      [
        assignmentId, 
        studentId, 
        code, 
        isCorrect,
        isCorrect ? req.user.id : null,
        isCorrect ? new Date() : null,
        isCorrect ? 'Решение проверено автоматически' : 'Решение неверное'
      ]
    );

    console.log('Решение сохранено:', result.rows[0]);

    // Получаем количество правильных решений для этого задания
    const solvedCount = await pool.query(
      'SELECT COUNT(DISTINCT student_id) FROM submissions WHERE assignment_id = $1 AND is_correct = true',
      [assignmentId]
    );

    // Получаем информацию о преподавателе
    const teacherInfo = await pool.query(
      'SELECT first_name, last_name FROM users WHERE id = $1',
      [assignment.rows[0].teacher_id]
    );

    // Формируем сообщение о результате
    const message = isCorrect 
      ? 'Правильный ответ! Задание решено успешно.'
      : 'Неправильный ответ. Попробуйте еще раз.';

    res.status(201).json({
      ...result.rows[0],
      message,
      is_correct: isCorrect,
      solved_count: parseInt(solvedCount.rows[0].count),
      teacher_name: teacherInfo.rows[0] ? `${teacherInfo.rows[0].first_name} ${teacherInfo.rows[0].last_name}` : null
    });
  } catch (error) {
    console.error('=== Ошибка при отправке решения ===');
    console.error('Сообщение:', error.message);
    console.error('Стек:', error.stack);
    console.error('Код:', error.code);
    console.error('Детали:', error.detail);
    console.error('Подсказка:', error.hint);
    console.error('=== Конец информации об ошибке ===');
    
    res.status(500).json({ 
      message: 'Произошла ошибка при проверке решения. Пожалуйста, попробуйте снова.',
      error: error.message,
      code: error.code
    });
  }
});

// Получение решения студентом
router.get('/:submissionId', authenticateToken, async (req, res) => {
  try {
    const { submissionId } = req.params;
    const userId = req.user.id;

    const result = await pool.query(
      `SELECT s.*, a.title as assignment_title, a.description as assignment_description
       FROM submissions s
       JOIN assignments a ON s.assignment_id = a.id
       WHERE s.id = $1 AND (s.student_id = $2 OR $3 = 'teacher')`,
      [submissionId, userId, req.user.role]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Решение не найдено' });
    }

    // Получаем результаты тестов
    const testResults = await pool.query(
      `SELECT tr.*, at.test_name
       FROM test_results tr
       JOIN automated_tests at ON tr.test_id = at.id
       WHERE tr.submission_id = $1`,
      [submissionId]
    );

    // Получаем комментарии
    const comments = await pool.query(
      `SELECT c.*, u.first_name, u.last_name
       FROM comments c
       JOIN users u ON c.user_id = u.id
       WHERE c.submission_id = $1
       ORDER BY c.created_at DESC`,
      [submissionId]
    );

    res.json({
      ...result.rows[0],
      testResults: testResults.rows,
      comments: comments.rows,
    });
  } catch (error) {
    console.error('Get submission error:', error);
    res.status(500).json({ message: 'Ошибка при получении решения' });
  }
});

// Получение всех решений студента
router.get('/student/:studentId', authenticateToken, async (req, res) => {
  try {
    console.log('=== Получение решений студента ===');
    const { studentId } = req.params;
    const currentUser = req.user;
    
    console.log('ID студента:', studentId);
    console.log('Текущий пользователь:', currentUser);

    // Проверяем права доступа
    const isTeacher = currentUser.role === 'teacher';
    const isOwnSubmissions = currentUser.id === parseInt(studentId);
    
    console.log('Проверка прав:', {
      isTeacher,
      isOwnSubmissions,
      userId: currentUser.id,
      requestedStudentId: studentId
    });

    if (!isTeacher && !isOwnSubmissions) {
      console.log('Отказано в доступе');
      return res.status(403).json({ message: 'У вас нет прав для просмотра этих решений' });
    }

    const submissions = await pool.query(
      `SELECT s.*, 
              u.first_name as student_first_name,
              u.last_name as student_last_name,
              c.first_name as checker_first_name,
              c.last_name as checker_last_name,
              t.first_name as teacher_first_name,
              t.last_name as teacher_last_name
       FROM submissions s
       JOIN users u ON s.student_id = u.id
       LEFT JOIN users c ON s.checked_by = c.id
       LEFT JOIN assignments a ON s.assignment_id = a.id
       LEFT JOIN users t ON a.teacher_id = t.id
       WHERE s.student_id = $1
       ORDER BY s.submitted_at DESC`,
      [studentId]
    );

    console.log('Найдено решений:', submissions.rows.length);
    res.json(submissions.rows);
  } catch (error) {
    console.error('Ошибка при получении решений:', error);
    res.status(500).json({ message: 'Ошибка при получении решений' });
  }
});

// Добавление комментария к решению
router.post('/:submissionId/comments', authenticateToken, async (req, res) => {
  try {
    const { submissionId } = req.params;
    const { content } = req.body;
    const userId = req.user.id;

    // Проверяем существование решения
    const submission = await pool.query(
      'SELECT * FROM submissions WHERE id = $1',
      [submissionId]
    );

    if (submission.rows.length === 0) {
      return res.status(404).json({ message: 'Решение не найдено' });
    }

    // Проверяем права доступа
    if (req.user.role !== 'teacher' && req.user.id !== submission.rows[0].student_id) {
      return res.status(403).json({ message: 'Нет прав для комментирования этого решения' });
    }

    const result = await pool.query(
      'INSERT INTO comments (submission_id, user_id, content) VALUES ($1, $2, $3) RETURNING *',
      [submissionId, userId, content]
    );

    // Получаем информацию о пользователе для ответа
    const userInfo = await pool.query(
      'SELECT first_name, last_name FROM users WHERE id = $1',
      [userId]
    );

    res.status(201).json({
      ...result.rows[0],
      first_name: userInfo.rows[0].first_name,
      last_name: userInfo.rows[0].last_name,
    });
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({ message: 'Ошибка при добавлении комментария' });
  }
});

router.get('/', (req, res) => {
  res.json({ message: 'Get all submissions' });
});

router.post('/', (req, res) => {
  res.json({ message: 'Create submission' });
});

module.exports = router; 