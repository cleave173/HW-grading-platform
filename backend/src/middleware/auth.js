const jwt = require('jsonwebtoken');
const pool = require('../db/config');

const authenticateToken = async (req, res, next) => {
  try {
    console.log('=== Аутентификация ===');
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      console.log('Токен отсутствует');
      return res.status(401).json({ message: 'Требуется авторизация' });
    }

    console.log('Токен получен, проверка...');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('Токен проверен:', decoded);
    
    // Проверяем существование пользователя в базе
    console.log('Поиск пользователя в базе...');
    const result = await pool.query(
      'SELECT id, email, role, first_name, last_name FROM users WHERE id = $1',
      [decoded.userId]
    );

    if (result.rows.length === 0) {
      console.log('Пользователь не найден');
      return res.status(401).json({ message: 'Пользователь не найден' });
    }

    console.log('Пользователь найден:', result.rows[0]);
    req.user = result.rows[0];
    next();
  } catch (error) {
    console.error('=== Ошибка аутентификации ===');
    console.error('Сообщение:', error.message);
    console.error('Стек:', error.stack);
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: 'Недействительный токен' });
    }
    return res.status(500).json({ 
      message: 'Ошибка сервера',
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

const authorizeRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Требуется авторизация' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Нет доступа' });
    }

    next();
  };
};

module.exports = {
  authenticateToken,
  authorizeRole
}; 