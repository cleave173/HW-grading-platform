const errorHandler = (err, req, res, next) => {
  console.error(err.stack);

  // Обработка ошибок JWT
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      message: 'Недействительный токен авторизации'
    });
  }

  // Обработка ошибок валидации
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      message: 'Ошибка валидации',
      errors: err.errors
    });
  }

  // Обработка ошибок базы данных
  if (err.code === '23505') { // Unique violation
    return res.status(409).json({
      message: 'Запись с такими данными уже существует'
    });
  }

  if (err.code === '23503') { // Foreign key violation
    return res.status(400).json({
      message: 'Невозможно выполнить операцию: нарушение связей между данными'
    });
  }

  // Обработка ошибок файловой системы
  if (err.code === 'ENOENT') {
    return res.status(404).json({
      message: 'Файл не найден'
    });
  }

  // Пользовательские ошибки
  if (err.statusCode) {
    return res.status(err.statusCode).json({
      message: err.message
    });
  }

  // Общая обработка ошибок
  res.status(500).json({
    message: 'Внутренняя ошибка сервера'
  });
};

class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = {
  errorHandler,
  AppError
}; 