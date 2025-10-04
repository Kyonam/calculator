document.addEventListener('DOMContentLoaded', () => {
    const display = document.getElementById('display');
    const buttons = document.querySelector('.buttons');

    let currentExpression = '0';

    function updateDisplay() {
        // Replace code-like values with display-friendly ones
        let displayExpression = currentExpression
            .replace(/\*/g, '×')
            .replace(/\//g, '÷')
            .replace(/Math.sqrt/g, '√')
            .replace(/Math.sin/g, 'sin')
            .replace(/Math.cos/g, 'cos')
            .replace(/Math.tan/g, 'tan')
            .replace(/Math.log10/g, 'log')
            .replace(/\*\*/g, '^');
        display.textContent = displayExpression;
    }

    updateDisplay();

    buttons.addEventListener('click', (event) => {
        const target = event.target;
        if (!target.matches('button')) {
            return;
        }

        const { value } = target.dataset;

        if (value === '=') {
            handleEquals();
        } else if (value === 'C') {
            resetCalculator();
        } else if (value === 'Backspace') {
            handleBackspace();
        } else {
            appendValue(value);
        }
        
        updateDisplay();
    });

    function appendValue(value) {
        if (currentExpression === '0' && !'()*/+-^'.includes(value)) {
            currentExpression = '';
        }

        // Handle scientific functions that need an opening parenthesis
        if (['sin', 'cos', 'tan', 'log', 'sqrt'].includes(value)) {
            currentExpression += `Math.${value === 'log' ? 'log10' : value}(`;
        } else if (value === '^') {
            currentExpression += '**';
        } else {
            currentExpression += value;
        }
    }

    function handleEquals() {
        try {
            // Sanitize the expression before evaluating
            let expressionToEvaluate = currentExpression
                .replace(/×/g, '*')
                .replace(/÷/g, '/')
                .replace(/\^/g, '**');

            // A slightly safer way to evaluate than direct eval()
            const calculate = new Function('return ' + expressionToEvaluate);
            const result = parseFloat(calculate().toPrecision(15));
            currentExpression = String(result);
        } catch (error) {
            currentExpression = 'Error';
        }
    }

    function resetCalculator() {
        currentExpression = '0';
    }
    
    function handleBackspace() {
        if (currentExpression === 'Error' || currentExpression.length === 1) {
            currentExpression = '0';
            return;
        }
        // More robust backspace for functions
        const funcs = ['sin(', 'cos(', 'tan(', 'log10(', 'sqrt('];
        for (const func of funcs) {
            if (currentExpression.endsWith('Math.' + func)) {
                currentExpression = currentExpression.slice(0, -('Math.'.length + func.length));
                if (currentExpression === '') currentExpression = '0';
                return;
            }
        }
        currentExpression = currentExpression.slice(0, -1);
    }
});