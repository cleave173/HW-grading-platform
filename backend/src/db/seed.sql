-- Добавляем тестовые задания
INSERT INTO assignments (title, description, due_date, max_score) VALUES
('Сложение двух чисел', 'Напишите функцию add(a, b), которая принимает два числа и возвращает их сумму.', '2026-12-31', 100),
('Проверка палиндрома', 'Напишите функцию isPalindrome(str), которая проверяет, является ли строка палиндромом.', '2026-12-31', 100),
('Сортировка массива', 'Напишите функцию sortArray(arr), которая сортирует массив чисел по возрастанию.', '2026-12-31', 100);

-- Добавляем автоматические тесты для первого задания
INSERT INTO automated_tests (assignment_id, test_code, expected_output) VALUES
(1, 'add(2, 3)', '5'),
(1, 'add(-1, -1)', '-2'),
(1, 'add(0, 5)', '5'),
(1, 'add(1000, 2000)', '3000');

-- Добавляем автоматические тесты для второго задания
INSERT INTO automated_tests (assignment_id, test_code, expected_output) VALUES
(2, 'isPalindrome("шалаш")', 'true'),
(2, 'isPalindrome("привет")', 'false'),
(2, 'isPalindrome("")', 'true'),
(2, 'isPalindrome("A man, a plan, a canal: Panama")', 'true');

-- Добавляем автоматические тесты для третьего задания
INSERT INTO automated_tests (assignment_id, test_code, expected_output) VALUES
(3, 'sortArray([3,1,4,1,5])', '[1,1,3,4,5]'),
(3, 'sortArray([])', '[]'),
(3, 'sortArray([-3,1,-4,1,5])', '[-4,-3,1,1,5]'),
(3, 'sortArray([3,3,2,2,1,1])', '[1,1,2,2,3,3]'); 