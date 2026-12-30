// Возвращает приоритет операции.
function priority(operation) {
    if (operation == '+' || operation == '-') {
        return 1;
    } else {
        return 2;
    }
}

// Проверяет, является ли строка числом.
function isNumeric(str) {
    return /^\d+(\.\d+)?$/.test(str);
}

// Проверяет, является ли строка цифрой.
function isDigit(str) {
    return /^\d$/.test(str);
}

// Проверяет, является ли строка оператором.
function isOperation(str) {
    return /^[+\-*/]$/.test(str);
}

// Разделяет выражение на числа, операции и скобки.
function tokenize(str) {
    let tokens = [];
    let lastNumber = '';

    for (let char of str) {
        if (isDigit(char) || char == '.') {
            lastNumber += char;
        } else {
            if (lastNumber.length > 0) {
                tokens.push(lastNumber);
                lastNumber = '';
            }

            if (isOperation(char) || char == '(' || char == ')') {
                tokens.push(char);
            }
        }
    }

    if (lastNumber.length > 0) {
        tokens.push(lastNumber);
    }

    return tokens;
}

// Переводит выражение в обратную польскую запись.
function compile(str) {
    let out = [];
    let stack = [];

    for (let token of tokenize(str)) {
        if (isNumeric(token)) {
            out.push(token);
        } else if (isOperation(token)) {
            while (
                stack.length > 0 &&
                isOperation(stack[stack.length - 1]) &&
                priority(stack[stack.length - 1]) >= priority(token)
            ) {
                out.push(stack.pop());
            }
            stack.push(token);
        } else if (token == '(') {
            stack.push(token);
        } else if (token == ')') {
            while (stack.length > 0 && stack[stack.length - 1] != '(') {
                out.push(stack.pop());
            }
            if (stack.length == 0) {
                throw new Error('Неверные скобки');
            }
            stack.pop();
        }
    }

    while (stack.length > 0) {
        let item = stack.pop();
        if (item == '(') {
            throw new Error('Неверные скобки');
        }
        out.push(item);
    }

    return out.join(' ');
}

// Вычисляет выражение в обратной польской записи.
function evaluate(str) {
    let stack = [];

    for (let token of str.split(' ')) {
        if (isNumeric(token)) {
            stack.push(Number(token));
        } else if (isOperation(token)) {
            if (stack.length < 2) {
                throw new Error('Неверное выражение');
            }

            let b = stack.pop();
            let a = stack.pop();

            if (token == '+') stack.push(a + b);
            if (token == '-') stack.push(a - b);
            if (token == '*') stack.push(a * b);
            if (token == '/') stack.push(a / b);
        }
    }

    if (stack.length != 1 || !Number.isFinite(stack[0])) {
        throw new Error('Ошибка вычисления');
    }

    return stack[0];
}

// Обрабатывает нажатия на кнопки.
function clickHandler(event) {
    let button = event.target;

    if (button.tagName != 'BUTTON') return;

    let screen = document.querySelector('.screen span');

    if (button.classList.contains('clear')) {
        screen.textContent = '';
    } else if (button.classList.contains('result')) {
        try {
            let expression = screen.textContent;
            let result = evaluate(compile(expression));
            screen.textContent = Number(result.toFixed(2)).toString();
        } catch (error) {
            screen.textContent = 'Ошибка';
        }
    } else {
        screen.textContent += button.textContent;
    }
}

// Назначает один обработчик для всех кнопок.
window.onload = function () {
    document.querySelector('.buttons').addEventListener('click', clickHandler);
};
