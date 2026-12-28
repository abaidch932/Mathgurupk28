import { useCallback, useEffect, useMemo, useState } from 'react';
import { Calculator, Check, Copy, Delete, X } from 'lucide-react';
import { AngleMode, evaluateExpression, formatCalcNumber } from '../lib/mathEvaluator';

interface ScientificCalculatorModalProps {
  open: boolean;
  onClose: () => void;
}

export function ScientificCalculatorModal({ open, onClose }: ScientificCalculatorModalProps) {
  const [expression, setExpression] = useState('');
  const [displayResult, setDisplayResult] = useState('0');
  const [lastAnswer, setLastAnswer] = useState(0);
  const [justEvaluated, setJustEvaluated] = useState(false);
  const [angleMode, setAngleMode] = useState<AngleMode>('DEG');
  const [secondMode, setSecondMode] = useState(false);
  const [errorText, setErrorText] = useState('');
  const [copied, setCopied] = useState(false);

  const livePreview = useMemo(() => {
    if (!expression || justEvaluated) return '';
    try {
      const value = evaluateExpression(expression, angleMode, lastAnswer);
      const formatted = formatCalcNumber(value);
      return formatted === 'Math Error' ? '' : formatted;
    } catch {
      return '';
    }
  }, [expression, angleMode, lastAnswer, justEvaluated]);

  const appendToken = useCallback(
    (token: string, continuesResult = false) => {
      setErrorText('');
      setCopied(false);
      setExpression((prev) => {
        if (justEvaluated) {
          setJustEvaluated(false);
          if (continuesResult) {
            return `${displayResult === '0' && token === '^(' ? '0' : displayResult}${token}`;
          }
          return token;
        }
        return `${prev}${token}`;
      });
    },
    [justEvaluated, displayResult]
  );

  const handleClear = useCallback(() => {
    setExpression('');
    setDisplayResult('0');
    setJustEvaluated(false);
    setErrorText('');
    setCopied(false);
  }, []);

  const handleDelete = useCallback(() => {
    setErrorText('');
    setCopied(false);
    if (justEvaluated) {
      setExpression('');
      setDisplayResult('0');
      setJustEvaluated(false);
      return;
    }
    setExpression((prev) => {
      const multiSuffixes = ['sin⁻¹(', 'cos⁻¹(', 'tan⁻¹(', 'sin(', 'cos(', 'tan(', 'log(', 'ln(', '√(', '10^(', 'e^(', 'Ans'];
      for (const suffix of multiSuffixes) {
        if (prev.endsWith(suffix)) {
          return prev.slice(0, -suffix.length);
        }
      }
      return prev.slice(0, -1);
    });
  }, [justEvaluated]);

  const handleToggleSign = useCallback(() => {
    setErrorText('');
    if (justEvaluated) {
      const next = displayResult.startsWith('-') ? displayResult.slice(1) : displayResult === '0' ? '0' : `-${displayResult}`;
      setDisplayResult(next);
      setExpression(next === '0' ? '' : next);
      setJustEvaluated(false);
      return;
    }
    setExpression((prev) => {
      if (!prev) return '-';
      if (prev.startsWith('(-') && prev.endsWith(')')) return prev.slice(2, -1);
      if (prev.startsWith('-')) return prev.slice(1);
      return `-${prev}`;
    });
  }, [justEvaluated, displayResult]);

  const handleEquals = useCallback(() => {
    const target = expression.trim();
    if (!target) return;
    setCopied(false);
    try {
      const result = evaluateExpression(target, angleMode, lastAnswer);
      const formatted = formatCalcNumber(result);
      if (formatted === 'Math Error') {
        setErrorText('Math Error');
        setDisplayResult('Math Error');
        setJustEvaluated(true);
        return;
      }
      setLastAnswer(result);
      setDisplayResult(formatted);
      setErrorText('');
      setJustEvaluated(true);
    } catch (err) {
      const msg = err instanceof Error && err.message === 'Syntax Error' ? 'Syntax Error' : 'Math Error';
      setErrorText(msg);
      setDisplayResult(msg);
      setJustEvaluated(true);
    }
  }, [expression, angleMode, lastAnswer]);

  const handleCopy = async () => {
    const value = errorText ? '' : justEvaluated ? displayResult : livePreview || expression || displayResult;
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        handleEquals();
        return;
      }
      if (e.key === 'Backspace') {
        e.preventDefault();
        handleDelete();
        return;
      }
      if (e.key === 'c' && (e.metaKey || e.ctrlKey)) {
        return;
      }
      if (e.key === 'Delete') {
        handleClear();
        return;
      }
      if (/^[0-9.]$/.test(e.key)) {
        appendToken(e.key);
      } else if (e.key === '+') {
        appendToken('+', true);
      } else if (e.key === '-') {
        appendToken('−', true);
      } else if (e.key === '*') {
        appendToken('×', true);
      } else if (e.key === '/') {
        e.preventDefault();
        appendToken('÷', true);
      } else if (e.key === '^') {
        appendToken('^', true);
      } else if (e.key === '(' || e.key === ')' || e.key === '%' || e.key === '!') {
        appendToken(e.key, e.key === '%' || e.key === '!');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose, handleEquals, handleDelete, handleClear, appendToken]);

  if (!open) return null;

  const sciBtn =
    'h-11 rounded-xl bg-brand-purple-soft text-brand-navy text-xs sm:text-[13px] font-semibold hover:bg-brand-purple-light active:scale-[0.97] transition-all cursor-pointer select-none flex items-center justify-center';
  const numBtn =
    'h-12 sm:h-[52px] rounded-2xl bg-brand-gray text-brand-navy text-base sm:text-lg font-semibold hover:bg-[#e7e5ee] active:scale-[0.97] transition-all cursor-pointer select-none flex items-center justify-center tabular-nums';
  const opBtn =
    'h-12 sm:h-[52px] rounded-2xl bg-brand-purple-light text-brand-purple-dark text-lg sm:text-xl font-bold hover:bg-[#ddd3ff] active:scale-[0.97] transition-all cursor-pointer select-none flex items-center justify-center';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-brand-navy/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="scientific-calc-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-[390px] bg-white rounded-t-[28px] sm:rounded-[28px] shadow-2xl border border-brand-purple-light overflow-hidden max-h-[94dvh] flex flex-col">
        {/* Top Bar */}
        <div className="px-4 py-3 bg-brand-navy text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-xl bg-brand-purple flex items-center justify-center shrink-0">
              <Calculator className="w-4 h-4 text-white" />
            </span>
            <div className="min-w-0">
              <h2 id="scientific-calc-title" className="text-sm font-bold leading-tight truncate">
                Scientific Calculator
              </h2>
              <p className="text-[11px] text-white/65 leading-tight">Easy Mathematics Solutions</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setAngleMode((m) => (m === 'DEG' ? 'RAD' : 'DEG'))}
              className="px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-bold tracking-wide transition-colors cursor-pointer"
              aria-label={`Angle mode ${angleMode}, click to toggle`}
            >
              {angleMode}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close calculator"
              className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Display Screen */}
        <div className="px-4 pt-3.5 pb-3 bg-gradient-to-b from-brand-purple-soft/80 to-white border-b border-brand-gray shrink-0">
          <div className="rounded-2xl bg-brand-navy text-white px-4 py-3 min-h-[104px] flex flex-col justify-between shadow-inner">
            <div className="flex items-center justify-between gap-2 text-[11px] text-white/55">
              <span>{angleMode} · {secondMode ? '2nd ON' : 'STD'}</span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 hover:text-white transition-colors cursor-pointer"
                aria-label="Copy result"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <div className="text-right mt-1 space-y-1 overflow-x-auto">
              <p
                className={`text-sm sm:text-base min-h-[22px] tracking-wide tabular-nums whitespace-nowrap ${
                  justEvaluated ? 'text-white/65' : 'text-white/95'
                }`}
              >
                {expression || '0'}
              </p>
              <p
                className={`font-bold tabular-nums leading-tight whitespace-nowrap ${
                  errorText
                    ? 'text-xl text-rose-300'
                    : justEvaluated
                    ? 'text-3xl text-white'
                    : 'text-xl text-brand-purple-light/90 min-h-[30px]'
                }`}
                aria-live="polite"
              >
                {errorText
                  ? errorText
                  : justEvaluated
                  ? displayResult
                  : livePreview
                  ? `= ${livePreview}`
                  : ''}
              </p>
            </div>
          </div>
        </div>

        {/* Keypad — Mobile Standard 5-column Scientific + 4-column Standard */}
        <div className="p-3.5 sm:p-4 space-y-2 overflow-y-auto">
          {/* Scientific Row 1 */}
          <div className="grid grid-cols-5 gap-1.5">
            <button
              type="button"
              onClick={() => setSecondMode((s) => !s)}
              className={`h-11 rounded-xl text-xs font-bold transition-all cursor-pointer select-none ${
                secondMode
                  ? 'bg-brand-purple text-white shadow-sm'
                  : 'bg-brand-navy/10 text-brand-navy hover:bg-brand-navy/15'
              }`}
            >
              2nd
            </button>
            <button
              type="button"
              onClick={() => appendToken(secondMode ? 'sin⁻¹(' : 'sin(')}
              className={sciBtn}
            >
              {secondMode ? 'sin⁻¹' : 'sin'}
            </button>
            <button
              type="button"
              onClick={() => appendToken(secondMode ? 'cos⁻¹(' : 'cos(')}
              className={sciBtn}
            >
              {secondMode ? 'cos⁻¹' : 'cos'}
            </button>
            <button
              type="button"
              onClick={() => appendToken(secondMode ? 'tan⁻¹(' : 'tan(')}
              className={sciBtn}
            >
              {secondMode ? 'tan⁻¹' : 'tan'}
            </button>
            <button type="button" onClick={() => appendToken('π')} className={sciBtn}>
              π
            </button>
          </div>

          {/* Scientific Row 2 */}
          <div className="grid grid-cols-5 gap-1.5">
            <button
              type="button"
              onClick={() => appendToken(secondMode ? '10^(' : 'log(')}
              className={sciBtn}
            >
              {secondMode ? '10ˣ' : 'log'}
            </button>
            <button
              type="button"
              onClick={() => appendToken(secondMode ? 'e^(' : 'ln(')}
              className={sciBtn}
            >
              {secondMode ? 'eˣ' : 'ln'}
            </button>
            <button
              type="button"
              onClick={() => appendToken(secondMode ? '^3' : '^2', true)}
              className={sciBtn}
            >
              {secondMode ? 'x³' : 'x²'}
            </button>
            <button type="button" onClick={() => appendToken('√(')} className={sciBtn}>
              √x
            </button>
            <button type="button" onClick={() => appendToken('^', true)} className={sciBtn}>
              xʸ
            </button>
          </div>

          {/* Scientific Row 3 */}
          <div className="grid grid-cols-5 gap-1.5">
            <button type="button" onClick={() => appendToken('(')} className={sciBtn}>
              (
            </button>
            <button type="button" onClick={() => appendToken(')')} className={sciBtn}>
              )
            </button>
            <button type="button" onClick={() => appendToken('!', true)} className={sciBtn}>
              n!
            </button>
            <button type="button" onClick={() => appendToken('e')} className={sciBtn}>
              e
            </button>
            <button type="button" onClick={() => appendToken('Ans')} className={sciBtn}>
              Ans
            </button>
          </div>

          {/* Main Standard Keypad (4 columns, large mobile-friendly targets) */}
          <div className="grid grid-cols-4 gap-2 pt-1">
            <button
              type="button"
              onClick={handleClear}
              className="h-12 sm:h-[52px] rounded-2xl bg-rose-50 text-rose-600 text-sm sm:text-base font-bold hover:bg-rose-100 active:scale-[0.97] transition-all cursor-pointer"
            >
              AC
            </button>
            <button
              type="button"
              onClick={handleDelete}
              aria-label="Delete last character"
              className="h-12 sm:h-[52px] rounded-2xl bg-brand-gray text-brand-navy hover:bg-[#e7e5ee] active:scale-[0.97] transition-all cursor-pointer flex items-center justify-center"
            >
              <Delete className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => appendToken('%', true)}
              className={opBtn}
            >
              %
            </button>
            <button
              type="button"
              onClick={() => appendToken('÷', true)}
              className={opBtn}
            >
              ÷
            </button>

            <button type="button" onClick={() => appendToken('7')} className={numBtn}>7</button>
            <button type="button" onClick={() => appendToken('8')} className={numBtn}>8</button>
            <button type="button" onClick={() => appendToken('9')} className={numBtn}>9</button>
            <button type="button" onClick={() => appendToken('×', true)} className={opBtn}>×</button>

            <button type="button" onClick={() => appendToken('4')} className={numBtn}>4</button>
            <button type="button" onClick={() => appendToken('5')} className={numBtn}>5</button>
            <button type="button" onClick={() => appendToken('6')} className={numBtn}>6</button>
            <button type="button" onClick={() => appendToken('−', true)} className={opBtn}>−</button>

            <button type="button" onClick={() => appendToken('1')} className={numBtn}>1</button>
            <button type="button" onClick={() => appendToken('2')} className={numBtn}>2</button>
            <button type="button" onClick={() => appendToken('3')} className={numBtn}>3</button>
            <button type="button" onClick={() => appendToken('+', true)} className={opBtn}>+</button>

            <button type="button" onClick={handleToggleSign} className={numBtn}>±</button>
            <button type="button" onClick={() => appendToken('0')} className={numBtn}>0</button>
            <button type="button" onClick={() => appendToken('.')} className={numBtn}>.</button>
            <button
              type="button"
              onClick={handleEquals}
              className="h-12 sm:h-[52px] rounded-2xl bg-brand-purple text-white text-xl font-bold shadow-md shadow-brand-purple/25 hover:bg-brand-purple-dark active:scale-[0.97] transition-all cursor-pointer"
            >
              =
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
