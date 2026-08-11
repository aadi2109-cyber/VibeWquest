import React, { useState } from 'react';

const precedence: Record<string, number> = {
  '+': 1,
  '-': 1,
  '*': 2,
  '/': 2,
};

const tokenize = (expression: string) => expression
  .replace(/\s+/g, '')
  .match(/\d*\.?\d+|[()+\-*/]/g) ?? [];

const applyOperator = (values: number[], operator: string) => {
  const right = values.pop();
  const left = values.pop();
  if (left === undefined || right === undefined) {
    throw new Error('Invalid expression');
  }

  if (operator === '+') values.push(left + right);
  if (operator === '-') values.push(left - right);
  if (operator === '*') values.push(left * right);
  if (operator === '/') values.push(left / right);
};

const calculateExpression = (expression: string) => {
  const values: number[] = [];
  const operators: string[] = [];

  for (const token of tokenize(expression)) {
    if (/^\d/.test(token) || token.startsWith('.')) {
      values.push(Number(token));
      continue;
    }

    if (token === '(') {
      operators.push(token);
      continue;
    }

    if (token === ')') {
      while (operators.length && operators[operators.length - 1] !== '(') {
        applyOperator(values, operators.pop() as string);
      }
      if (operators.pop() !== '(') {
        throw new Error('Mismatched parentheses');
      }
      continue;
    }

    while (
      operators.length &&
      operators[operators.length - 1] !== '(' &&
      precedence[operators[operators.length - 1]] >= precedence[token]
    ) {
      applyOperator(values, operators.pop() as string);
    }
    operators.push(token);
  }

  while (operators.length) {
    const operator = operators.pop() as string;
    if (operator === '(') {
      throw new Error('Mismatched parentheses');
    }
    applyOperator(values, operator);
  }

  if (values.length !== 1 || !Number.isFinite(values[0])) {
    throw new Error('Invalid expression');
  }

  return values[0];
};

export const Calculator: React.FC = () => {
  const [display, setDisplay] = useState('0');
  const [equation, setEquation] = useState('');

  const handleNum = (num: string) => {
    if (display === '0' || display === 'Error') {
      setDisplay(num);
    } else {
      setDisplay(display + num);
    }
  };

  const handleOp = (op: string) => {
    setEquation(display + ' ' + op + ' ');
    setDisplay('0');
  };

  const handleEqual = () => {
    try {
      const result = calculateExpression(equation + display);
      setDisplay(String(result));
      setEquation('');
    } catch {
      setDisplay('Error');
    }
  };

  const handleClear = () => {
    setDisplay('0');
    setEquation('');
  };

  const buttons = [
    ['C', '(', ')', '/'],
    ['7', '8', '9', '*'],
    ['4', '5', '6', '-'],
    ['1', '2', '3', '+'],
    ['0', '.', '=', '']
  ];

  return (
    <div className="flex flex-col h-full bg-black/60 text-white p-4">
      <div className="flex-1 flex flex-col items-end justify-end p-4 mb-4 bg-white/5 rounded-xl border border-white/10">
        <div className="text-white/50 text-sm h-5">{equation}</div>
        <div className="text-4xl font-light">{display}</div>
      </div>
      
      <div className="grid grid-cols-4 gap-2">
        {buttons.map((row, i) => 
          row.map((btn, j) => {
            if (!btn) return <div key={`empty-${i}-${j}`} />;
            const isOp = ['/', '*', '-', '+', '='].includes(btn);
            const isAction = ['C', '(', ')'].includes(btn);
            
            return (
              <button
                key={btn}
                onClick={() => {
                  if (btn === 'C') handleClear();
                  else if (btn === '=') handleEqual();
                  else if (isOp) handleOp(btn);
                  else handleNum(btn);
                }}
                className={`p-4 rounded-xl text-lg transition-colors ${
                  isOp ? 'bg-blue-500/80 hover:bg-blue-500 text-white font-medium' :
                  isAction ? 'bg-white/20 hover:bg-white/30 text-white' :
                  'bg-white/10 hover:bg-white/20 text-white/90'
                }`}
              >
                {btn}
              </button>
            )
          })
        )}
      </div>
    </div>
  );
};
