const express = require('express');
const router = express.Router();
const pool = require('../db/config');
const { authenticateToken, authorizeRole } = require('../middleware/auth');
const jwt = require('jsonwebtoken');

// Тестовый маршрут для проверки подключения
router.get('/test-connection', async (req, res) => {
  try {
    console.log('Тестирование подключения к базе данных...');
    const result = await pool.query('SELECT NOW()');
    console.log('Подключение успешно:', result.rows[0]);
    res.json({ message: 'Подключение к базе данных успешно', timestamp: result.rows[0].now });
  } catch (error) {
    console.error('Ошибка подключения к базе данных:', error);
    res.status(500).json({ 
      message: 'Ошибка подключения к базе данных',
      error: error.message,
      stack: error.stack
    });
  }
});

// Получение всех заданий
router.get('/', authenticateToken, async (req, res) => {
  try {
    console.log('=== Получение списка заданий ===');
    console.log('Текущий пользователь:', req.user);
    
    if (!req.user || !req.user.id) {
      console.error('Отсутствует информация о пользователе');
      return res.status(401).json({ message: 'Не авторизован' });
    }

    // Получаем задания
    const result = await pool.query(`
      SELECT 
        a.*,
        u.first_name as teacher_first_name,
        u.last_name as teacher_last_name,
        s.id as submission_id,
        s.code as submission_code,
        s.submitted_at as submission_date,
        s.is_correct,
        s.feedback,
        s.checked_by,
        s.checked_at,
        COUNT(DISTINCT CASE WHEN s.is_correct = true THEN s.student_id END) as solved_count
      FROM assignments a
      LEFT JOIN users u ON a.teacher_id = u.id
      LEFT JOIN submissions s ON a.id = s.assignment_id
      GROUP BY a.id, u.first_name, u.last_name, s.id, s.code, s.submitted_at, s.is_correct, s.feedback, s.checked_by, s.checked_at, a.title, a.description, a.due_date, a.max_score, a.correct_answer, a.created_at, a.teacher_id
      ORDER BY a.created_at DESC
    `);
    
    console.log('Найдено заданий:', result.rows.length);
    if (result.rows.length > 0) {
      console.log('Первое задание:', result.rows[0]);
    }

    res.json(result.rows);
  } catch (error) {
    console.error('Ошибка при получении заданий:', error);
    res.status(500).json({ 
      message: 'Ошибка при получении заданий',
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Получение задания по ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT a.*, u.first_name, u.last_name 
       FROM assignments a 
       LEFT JOIN users u ON a.teacher_id = u.id 
       WHERE a.id = $1`,
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Задание не найдено' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching assignment:', error);
    res.status(500).json({ message: 'Ошибка при получении задания' });
  }
});

// Создание нового задания (только для преподавателей)
router.post('/', authenticateToken, async (req, res) => {
  try {
    console.log('=== Создание нового задания ===');
    console.log('Данные запроса:', req.body);
    console.log('Пользователь:', req.user);

    if (req.user.role !== 'teacher') {
      return res.status(403).json({ message: 'Доступ запрещен' });
    }

    const { title, description, due_date, max_score, correct_answer } = req.body;
    
    console.log('Обработанные данные:', {
      title,
      description,
      due_date,
      max_score,
      correct_answer
    });

    // Проверяем обязательные поля
    if (!title || !description || !due_date || !max_score) {
      console.log('Отсутствуют обязательные поля');
      return res.status(400).json({ 
        message: 'Отсутствуют обязательные поля',
        required: ['title', 'description', 'due_date', 'max_score']
      });
    }

    const result = await pool.query(
      `INSERT INTO assignments (title, description, due_date, max_score, correct_answer, teacher_id) 
       VALUES ($1, $2, $3, $4, $5, $6) 
       RETURNING *`,
      [title, description, due_date, max_score, correct_answer, req.user.id]
    );

    console.log('Задание успешно создано:', result.rows[0]);
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('=== Ошибка при создании задания ===');
    console.error('Сообщение:', error.message);
    console.error('Стек:', error.stack);
    console.error('Код:', error.code);
    console.error('Детали:', error.detail);
    console.error('Подсказка:', error.hint);
    console.error('=== Конец информации об ошибке ===');
    
    res.status(500).json({ 
      message: 'Ошибка при создании задания',
      error: error.message,
      code: error.code
    });
  }
});

// Обновление задания (только для преподавателей)
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'teacher') {
      return res.status(403).json({ message: 'Доступ запрещен' });
    }

    const { title, description, dueDate, maxScore } = req.body;
    const result = await pool.query(
      `UPDATE assignments 
       SET title = $1, description = $2, due_date = $3, max_score = $4 
       WHERE id = $5 AND teacher_id = $6 
       RETURNING *`,
      [title, description, dueDate, maxScore, req.params.id, req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Задание не найдено' });
    }

    // Обновляем автоматические тесты
    if (req.body.tests && Array.isArray(req.body.tests)) {
      // Удаляем старые тесты
      await pool.query('DELETE FROM automated_tests WHERE assignment_id = $1', [req.params.id]);

      // Добавляем новые тесты
      for (const test of req.body.tests) {
        await pool.query(
          'INSERT INTO automated_tests (assignment_id, test_name, test_code, weight) VALUES ($1, $2, $3, $4)',
          [req.params.id, test.name, test.code, test.weight]
        );
      }
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating assignment:', error);
    res.status(500).json({ message: 'Ошибка при обновлении задания' });
  }
});

// Удаление задания (только для преподавателей)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    console.log('=== Удаление задания ===');
    console.log('ID задания:', req.params.id);
    console.log('Пользователь:', req.user);

    if (!req.user || req.user.role !== 'teacher') {
      console.log('Отказано в доступе: пользователь не является преподавателем');
      return res.status(403).json({ message: 'У вас нет прав на удаление этого задания' });
    }

    // Проверяем, существует ли задание
    const assignment = await pool.query(
      'SELECT * FROM assignments WHERE id = $1',
      [req.params.id]
    );

    if (assignment.rows.length === 0) {
      console.log('Задание не найдено');
      return res.status(404).json({ message: 'Задание не найдено' });
    }

    // Проверяем, принадлежит ли задание текущему преподавателю
    if (assignment.rows[0].teacher_id !== req.user.id) {
      console.log('Отказано в доступе: задание принадлежит другому преподавателю');
      return res.status(403).json({ message: 'У вас нет прав на удаление этого задания' });
    }

    // Удаляем все связанные решения
    console.log('Удаление связанных решений...');
    await pool.query('DELETE FROM submissions WHERE assignment_id = $1', [req.params.id]);
    
    // Удаляем само задание
    console.log('Удаление задания...');
    await pool.query('DELETE FROM assignments WHERE id = $1', [req.params.id]);

    console.log('Задание успешно удалено');
    res.json({ message: 'Задание успешно удалено' });
  } catch (error) {
    console.error('Ошибка при удалении задания:', error);
    res.status(500).json({ 
      message: 'Ошибка при удалении задания',
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Получение автоматических тестов для задания (только для преподавателей)
router.get('/:id/tests', authenticateToken, authorizeRole('teacher'), async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'SELECT * FROM automated_tests WHERE assignment_id = $1',
      [id]
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Get tests error:', error);
    res.status(500).json({ message: 'Ошибка при получении тестов' });
  }
});

// Получение всех решений для задания (только для преподавателей)
router.get('/:id/submissions', authenticateToken, authorizeRole('teacher'), async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT s.*, u.first_name, u.last_name, u.email
       FROM submissions s
       JOIN users u ON s.student_id = u.id
       WHERE s.assignment_id = $1
       ORDER BY s.submitted_at DESC`,
      [id]
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Get submissions error:', error);
    res.status(500).json({ message: 'Ошибка при получении решений' });
  }
});

// Маршрут для проверки решения
router.post('/:id/submissions/:submissionId/grade', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'teacher') {
      return res.status(403).json({ message: 'Доступ запрещен' });
    }

    const { submissionId } = req.params;
    const { score, feedback, testResults } = req.body;

    // Начинаем транзакцию
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Обновляем оценку и обратную связь
      await client.query(
        `UPDATE submissions 
         SET score = $1, feedback = $2, graded_at = CURRENT_TIMESTAMP 
         WHERE id = $3`,
        [score, feedback, submissionId]
      );

      // Если есть результаты тестов, сохраняем их
      if (testResults && Array.isArray(testResults)) {
        for (const result of testResults) {
          await client.query(
            `INSERT INTO test_results (submission_id, test_id, passed, output) 
             VALUES ($1, $2, $3, $4)`,
            [submissionId, result.testId, result.passed, result.output]
          );
        }
      }

      await client.query('COMMIT');

      // Получаем обновленное решение
      const result = await pool.query(
        `SELECT s.*, u.first_name, u.last_name, u.email
         FROM submissions s
         JOIN users u ON s.student_id = u.id
         WHERE s.id = $1`,
        [submissionId]
      );

      res.json(result.rows[0]);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Error grading submission:', error);
    res.status(500).json({ message: 'Ошибка при проверке решения' });
  }
});

// Маршрут для получения статистики по заданию
router.get('/:id/stats', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'teacher') {
      return res.status(403).json({ message: 'Доступ запрещен' });
    }

    const { id } = req.params;
    const stats = await pool.query(
      `SELECT 
        COUNT(*) as total_submissions,
        COUNT(CASE WHEN score IS NOT NULL THEN 1 END) as graded_submissions,
        AVG(score) as average_score,
        MIN(score) as min_score,
        MAX(score) as max_score,
        COUNT(CASE WHEN submitted_at > due_date THEN 1 END) as late_submissions
       FROM submissions
       WHERE assignment_id = $1`,
      [id]
    );

    res.json(stats.rows[0]);
  } catch (error) {
    console.error('Error fetching assignment stats:', error);
    res.status(500).json({ message: 'Ошибка при получении статистики' });
  }
});

// Маршрут для получения решений студента
router.get('/student/:studentId', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT s.*, a.title as assignment_title, a.max_score
       FROM submissions s
       JOIN assignments a ON s.assignment_id = a.id
       WHERE s.student_id = $1
       ORDER BY s.submitted_at DESC`,
      [req.params.studentId]
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching student submissions:', error);
    res.status(500).json({ message: 'Ошибка при получении решений студента' });
  }
});

module.exports = router; 