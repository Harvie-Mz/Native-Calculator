import { useCallback, useEffect, useState } from 'react';
import { Delete, Minus, Square, X } from 'lucide-react';

type Operator = '+' | '-' | '*' | '/';

interface CalculatorState {
  display: string;
  previousValue: number | null;
  operator: Operator | null;
  waitingForOperand: boolean;
  expression: string;
}

const INITIAL_STATE: CalculatorState = {
  display: '0',
  previousValue: null,
  operator: null,
  waitingForOperand: false,
  expression: '',
};

const OPERATOR_SYMBOLS: Record<Operator, string> = {
  '+': '+',
  '-': '−',
  '*': '×',
  '/': '/',
};

function compute(left: number, right: number, op: Operator): number | string {
  switch (op) {
    case '+':
      return left + right;
    case '-':
      return left - right;
    case '*':
      return left * right;
    case '/':
      return right === 0 ? 'Cannot divide by zero' : left / right;
  }
}

function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return 'Error';
  const rounded = Number(value.toPrecision(12));
  const str = String(rounded);
  return str.length > 14 ? rounded.toExponential(6) : str;
}

export function CalculatorPreview() {
  const [calc, setCalc] = useState<CalculatorState>(INITIAL_STATE);
  const [activeKey, setActiveKey] = useState<string | null>(null);

  const flashKey = useCallback((key: string) => {
    setActiveKey(key);
    window.setTimeout(() => {
      setActiveKey((prev) => (prev === key ? null : prev));
    }, 120);
  }, []);

  const inputDigit = useCallback(
    (digit: string) => {
      flashKey(digit);
      setCalc((prev) => {
        if (prev.display === 'Cannot divide by zero' || prev.display === 'Error') {
          return { ...INITIAL_STATE, display: digit };
        }
        if (prev.waitingForOperand) {
          return {
            ...prev,
            display: digit,
            waitingForOperand: false,
          };
        }
        if (prev.display.replace('-', '').length >= 14) return prev;
        return {
          ...prev,
          display: prev.display === '0' ? digit : prev.display + digit,
        };
      });
    },
    [flashKey]
  );

  const inputDecimal = useCallback(() => {
    flashKey('.');
    setCalc((prev) => {
      if (prev.display === 'Cannot divide by zero' || prev.display === 'Error') {
        return { ...INITIAL_STATE, display: '0.' };
      }
      if (prev.waitingForOperand) {
        return {
          ...prev,
          display: '0.',
          waitingForOperand: false,
        };
      }
      if (prev.display.includes('.')) return prev;
      return {
        ...prev,
        display: prev.display + '.',
      };
    });
  }, [flashKey]);

  const clearAll = useCallback(() => {
    flashKey('C');
    setCalc(INITIAL_STATE);
  }, [flashKey]);

  const clearEntry = useCallback(() => {
    flashKey('CE');
    setCalc((prev) => ({
      ...prev,
      display: '0',
      waitingForOperand: false,
    }));
  }, [flashKey]);

  const backspace = useCallback(() => {
    flashKey('BS');
    setCalc((prev) => {
      if (prev.display === 'Cannot divide by zero' || prev.display === 'Error') {
        return INITIAL_STATE;
      }
      if (prev.waitingForOperand) return prev;
      if (prev.display.length <= 1 || (prev.display.length === 2 && prev.display.startsWith('-'))) {
        return { ...prev, display: '0' };
      }
      return { ...prev, display: prev.display.slice(0, -1) };
    });
  }, [flashKey]);

  const toggleSign = useCallback(() => {
    flashKey('+/-');
    setCalc((prev) => {
      if (prev.display === '0' || prev.display === 'Cannot divide by zero' || prev.display === 'Error') {
        return prev;
      }
      return {
        ...prev,
        display: prev.display.startsWith('-') ? prev.display.slice(1) : `-${prev.display}`,
      };
    });
  }, [flashKey]);

  const chooseOperator = useCallback(
    (nextOp: Operator) => {
      flashKey(nextOp);
      setCalc((prev) => {
        if (prev.display === 'Cannot divide by zero' || prev.display === 'Error') {
          return INITIAL_STATE;
        }
        const inputValue = parseFloat(prev.display);

        if (prev.previousValue === null) {
          return {
            display: prev.display,
            previousValue: inputValue,
            operator: nextOp,
            waitingForOperand: true,
            expression: `${prev.display} ${OPERATOR_SYMBOLS[nextOp]}`,
          };
        }

        if (prev.waitingForOperand) {
          return {
            ...prev,
            operator: nextOp,
            expression: `${formatNumber(prev.previousValue)} ${OPERATOR_SYMBOLS[nextOp]}`,
          };
        }

        const result = compute(prev.previousValue, inputValue, prev.operator!);
        if (typeof result === 'string') {
          return {
            ...INITIAL_STATE,
            display: result,
          };
        }
        const formatted = formatNumber(result);
        return {
          display: formatted,
          previousValue: result,
          operator: nextOp,
          waitingForOperand: true,
          expression: `${formatted} ${OPERATOR_SYMBOLS[nextOp]}`,
        };
      });
    },
    [flashKey]
  );

  const evaluate = useCallback(() => {
    flashKey('=');
    setCalc((prev) => {
      if (prev.operator === null || prev.previousValue === null) {
        return prev;
      }
      const right = parseFloat(prev.display);
      const result = compute(prev.previousValue, right, prev.operator);
      if (typeof result === 'string') {
        return {
          ...INITIAL_STATE,
          display: result,
        };
      }
      return {
        display: formatNumber(result),
        previousValue: null,
        operator: null,
        waitingForOperand: true,
        expression: `${formatNumber(prev.previousValue)} ${OPERATOR_SYMBOLS[prev.operator]} ${prev.display} =`,
      };
    });
  }, [flashKey]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      if (/^[0-9]$/.test(e.key)) {
        inputDigit(e.key);
      } else if (e.key === '.') {
        inputDecimal();
      } else if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/') {
        e.preventDefault();
        chooseOperator(e.key);
      } else if (e.key === 'Enter' || e.key === '=') {
        if (document.activeElement?.tagName !== 'BUTTON') {
          e.preventDefault();
          evaluate();
        }
      } else if (e.key === 'Backspace') {
        backspace();
      } else if (e.key === 'Escape') {
        clearAll();
      } else if (e.key === 'Delete') {
        clearEntry();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [inputDigit, inputDecimal, chooseOperator, evaluate, backspace, clearAll, clearEntry]);

  const btnBase =
    'flex h-14 items-center justify-center text-xl font-bold text-[#f2f2f2] transition-colors duration-100 select-none focus-visible:outline-offset-[-2px]';

  const getBtnBg = (key: string, isDefaultHighlight?: boolean) => {
    if (activeKey === key) return 'bg-[#5c5c5c]';
    if (isDefaultHighlight) return 'bg-[#737373] hover:bg-[#828282]';
    return 'bg-[#121212] hover:bg-[#2a2a2a] active:bg-[#3f3f3f]';
  };

  return (
    <div id="preview" className="flex h-full flex-col">
      <div className="mb-3 flex items-center justify-between gap-4">
        <span className="text-sm font-medium text-[#e6edf3]">
          Interactive Preview
        </span>

        <span className="text-xs text-[#768390]">
          Keyboard supported
        </span>
      </div>

      <div className="flex flex-1 items-center justify-center rounded-md border border-[#2a313c] bg-[#161b22] p-6">
        <div
          className="w-full max-w-[320px] overflow-hidden rounded-sm border border-[#303030] bg-[#121212] shadow-2xl shadow-black/60"
          aria-label="Interactive Native Calculator preview"
        >
            {/* Windows-style title bar matching the screenshot */}
            <div className="flex h-8 items-center justify-between border-b border-[#1f1f1f] bg-[#1a1a1a] pl-2.5">
              <div className="flex items-center gap-2">
                <img
                  src="/assets/aistudio/Code_Generated_Image__1__6ad8d696.png"
                  alt=""
                  width={16}
                  height={16}
                  referrerPolicy="no-referrer"
                  className="h-4 w-4 shrink-0 rounded-[3px] object-contain"
                />
                <span className="text-xs font-medium text-[#d4d4d4]">
                  Native Calculator
                </span>
              </div>
              <div className="flex h-full items-center text-[#a0a0a0]">
                <span className="flex h-full w-9 items-center justify-center" aria-hidden="true">
                  <Minus className="h-3 w-3" />
                </span>
                <span className="flex h-full w-9 items-center justify-center" aria-hidden="true">
                  <Square className="h-2.5 w-2.5" />
                </span>
                <span className="flex h-full w-9 items-center justify-center" aria-hidden="true">
                  <X className="h-3 w-3" />
                </span>
              </div>
            </div>

            {/* Display */}
            <div className="flex min-h-[112px] flex-col items-end justify-end bg-[#121212] px-5 pb-4 pt-6">
              <div className="min-h-[18px] text-right font-mono text-xs text-[#8a8a8a] tabular-nums">
                {calc.expression}
              </div>
              <div
                aria-live="polite"
                className={`mt-1 w-full truncate text-right font-display font-bold tracking-tight text-white tabular-nums ${
                  calc.display.length > 12 ? 'text-2xl' : 'text-5xl'
                }`}
              >
                {calc.display}
              </div>
            </div>

            {/* 4-column keypad matching screenshot */}
            <div className="grid grid-cols-4 bg-[#121212]">
              <button type="button" onClick={clearAll} className={`${btnBase} ${getBtnBg('C')}`}>
                C
              </button>
              <button type="button" onClick={clearEntry} className={`${btnBase} ${getBtnBg('CE')}`}>
                CE
              </button>
              <button
                type="button"
                onClick={backspace}
                aria-label="Backspace"
                className={`${btnBase} ${getBtnBg('BS')}`}
              >
                <Delete className="h-6 w-6 stroke-[2.2]" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => chooseOperator('/')}
                aria-label="Divide"
                className={`${btnBase} ${getBtnBg('/', true)}`}
              >
                /
              </button>

              <button type="button" onClick={() => inputDigit('7')} className={`${btnBase} ${getBtnBg('7')}`}>
                7
              </button>
              <button type="button" onClick={() => inputDigit('8')} className={`${btnBase} ${getBtnBg('8')}`}>
                8
              </button>
              <button type="button" onClick={() => inputDigit('9')} className={`${btnBase} ${getBtnBg('9')}`}>
                9
              </button>
              <button
                type="button"
                onClick={() => chooseOperator('*')}
                aria-label="Multiply"
                className={`${btnBase} ${getBtnBg('*', calc.operator === '*')}`}
              >
                ×
              </button>

              <button type="button" onClick={() => inputDigit('4')} className={`${btnBase} ${getBtnBg('4')}`}>
                4
              </button>
              <button type="button" onClick={() => inputDigit('5')} className={`${btnBase} ${getBtnBg('5')}`}>
                5
              </button>
              <button type="button" onClick={() => inputDigit('6')} className={`${btnBase} ${getBtnBg('6')}`}>
                6
              </button>
              <button
                type="button"
                onClick={() => chooseOperator('-')}
                aria-label="Subtract"
                className={`${btnBase} ${getBtnBg('-', calc.operator === '-')}`}
              >
                −
              </button>

              <button type="button" onClick={() => inputDigit('1')} className={`${btnBase} ${getBtnBg('1')}`}>
                1
              </button>
              <button type="button" onClick={() => inputDigit('2')} className={`${btnBase} ${getBtnBg('2')}`}>
                2
              </button>
              <button type="button" onClick={() => inputDigit('3')} className={`${btnBase} ${getBtnBg('3')}`}>
                3
              </button>
              <button
                type="button"
                onClick={() => chooseOperator('+')}
                aria-label="Add"
                className={`${btnBase} ${getBtnBg('+', calc.operator === '+')}`}
              >
                +
              </button>

              <button
                type="button"
                onClick={toggleSign}
                aria-label="Toggle sign"
                className={`${btnBase} ${getBtnBg('+/-')}`}
              >
                +/−
              </button>
              <button type="button" onClick={() => inputDigit('0')} className={`${btnBase} ${getBtnBg('0')}`}>
                0
              </button>
              <button type="button" onClick={inputDecimal} className={`${btnBase} ${getBtnBg('.')}`}>
                .
              </button>
              <button
                type="button"
                onClick={evaluate}
                aria-label="Equals"
                className={`${btnBase} ${getBtnBg('=')}`}
              >
                =
              </button>
            </div>
          </div>
      </div>
    </div>
  );
}
