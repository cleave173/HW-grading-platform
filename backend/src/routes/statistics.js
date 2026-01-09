const express = require('express');
const { pool } = require('../db/config');
const { authenticateToken } = require('../middleware/auth');
const router = express.Router();

router.get('/', (req, res) => {
  res.json({ message: 'Get statistics' });
});

router.get('/', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const role = req.user.role;

    // Получаем общую статистику
    const totalAssignmentsQuery = role === 'teacher' ?
      'SELECT COUNT(*) FROM assignments WHERE teacher_id = $1' :
      'SELECT COUNT(*) FROM assignments';
    
    const completedAssignmentsQuery = role === 'teacher' ?
      'SELECT COUNT(DISTINCT s.id) FROM submissions s JOIN assignments a ON s.assignment_id = a.id WHERE a.teacher_id = $1' :
      'SELECT COUNT(*) FROM submissions WHERE student_id = $1';

    const averageGradeQuery = role === 'teacher' ?
      'SELECT AVG((automated_score + manual_score) / 2) FROM submissions s JOIN assignments a ON s.assignment_id = a.id WHERE a.teacher_id = $1' :
      'SELECT AVG((automated_score + manual_score) / 2) FROM submissions WHERE student_id = $1';

    const [totalAssignments, completedAssignments, averageGrade] = await Promise.all([
      pool.query(totalAssignmentsQuery, [userId]),
      pool.query(completedAssignmentsQuery, [userId]),
      pool.query(averageGradeQuery, [userId])
    ]);

    // Получаем распределение оценок
    const gradeDistributionQuery = role === 'teacher' ?
      `SELECT 
        FLOOR((automated_score + manual_score) / 2) as grade_range,
        COUNT(*) as count
       FROM submissions s
       JOIN assignments a ON s.assignment_id = a.id
       WHERE a.teacher_id = $1
       GROUP BY grade_range
       ORDER BY grade_range` :
      `SELECT 
        FLOOR((automated_score + manual_score) / 2) as grade_range,
        COUNT(*) as count
       FROM submissions
       WHERE student_id = $1
       GROUP BY grade_range
       ORDER BY grade_range`;

    const gradeDistribution = await pool.query(gradeDistributionQuery, [userId]);

    // Получаем последние результаты
    const recentSubmissionsQuery = role === 'teacher' ?
      `SELECT 
        s.id,
        s.submitted_at,
        s.automated_score,
        s.manual_score,
        a.title as assignment_title,
        u.first_name || ' ' || u.last_name as student_name
       FROM submissions s
       JOIN assignments a ON s.assignment_id = a.id
       JOIN users u ON s.student_id = u.id
       WHERE a.teacher_id = $1
       ORDER BY s.submitted_at DESC
       LIMIT 10` :
      `SELECT 
        s.id,
        s.submitted_at,
        s.automated_score,
        s.manual_score,
        a.title as assignment_title
       FROM submissions s
       JOIN assignments a ON s.assignment_id = a.id
       WHERE s.student_id = $1
       ORDER BY s.submitted_at DESC
       LIMIT 10`;

    const recentSubmissions = await pool.query(recentSubmissionsQuery, [userId]);

    // Форматируем распределение оценок для графика
    const gradeDistributionData = gradeDistribution.rows.map(row => ({
      name: `${row.grade_range}-${parseInt(row.grade_range) + 1}`,
      value: parseInt(row.count)
    }));

    res.json({
      totalAssignments: parseInt(totalAssignments.rows[0].count),
      completedAssignments: parseInt(completedAssignments.rows[0].count),
      averageGrade: parseFloat(averageGrade.rows[0].avg || 0),
      gradeDistribution: gradeDistributionData,
      recentSubmissions: recentSubmissions.rows
    });
  } catch (error) {
    console.error('Ошибка при получении статистики:', error);
    res.status(500).json({ message: 'Ошибка при получении статистики' });
  }
});

module.exports = router; 