const vm = require('vm');

function executeCode(code, testCode) {
  try {
    // Создаем изолированный контекст для выполнения кода
    const context = vm.createContext({});
    
    // Выполняем код студента
    vm.runInContext(code, context);
    
    // Выполняем тест
    const result = vm.runInContext(testCode, context);
    
    return String(result);
  } catch (error) {
    return `Ошибка: ${error.message}`;
  }
}

module.exports = { executeCode }; 