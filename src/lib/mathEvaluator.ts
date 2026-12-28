export type AngleMode = 'DEG' | 'RAD';

type Token =
  | { type: 'number'; value: number }
  | { type: 'ident'; value: string }
  | { type: 'op'; value: '+' | '-' | '*' | '/' | '^' | '!' | '%' }
  | { type: 'lparen' }
  | { type: 'rparen' };

const CONSTANTS: Record<string, number> = {
  pi: Math.PI,
  e: Math.E,
};

const FUNCTIONS = new Set([
  'sin',
  'cos',
  'tan',
  'asin',
  'acos',
  'atan',
  'log',
  'ln',
  'sqrt',
  'abs',
  'exp',
  'tenpow',
]);

function normalizeExpression(raw: string): string {
  return raw
    .replace(/\s+/g, '')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/π/g, 'pi')
    .replace(/√\(/g, 'sqrt(')
    .replace(/√/g, 'sqrt')
    .replace(/sin⁻¹\(/g, 'asin(')
    .replace(/cos⁻¹\(/g, 'acos(')
    .replace(/tan⁻¹\(/g, 'atan(');
}

function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;

  while (i < input.length) {
    const ch = input[i];

    if (ch === '(') {
      tokens.push({ type: 'lparen' });
      i += 1;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'rparen' });
      i += 1;
      continue;
    }
    if (ch === '+' || ch === '-' || ch === '*' || ch === '/' || ch === '^' || ch === '!' || ch === '%') {
      tokens.push({ type: 'op', value: ch });
      i += 1;
      continue;
    }
    if ((ch >= '0' && ch <= '9') || ch === '.') {
      let numStr = '';
      let dotCount = 0;
      while (i < input.length && ((input[i] >= '0' && input[i] <= '9') || input[i] === '.')) {
        if (input[i] === '.') dotCount += 1;
        if (dotCount > 1) throw new Error('Syntax Error');
        numStr += input[i];
        i += 1;
      }
      // Scientific notation e.g. 1.5E-4 (only uppercase E)
      if (i < input.length && input[i] === 'E') {
        let expStr = 'E';
        i += 1;
        if (i < input.length && (input[i] === '+' || input[i] === '-')) {
          expStr += input[i];
          i += 1;
        }
        let hasExpDigit = false;
        while (i < input.length && input[i] >= '0' && input[i] <= '9') {
          hasExpDigit = true;
          expStr += input[i];
          i += 1;
        }
        if (!hasExpDigit) throw new Error('Syntax Error');
        numStr += expStr;
      }
      const value = Number(numStr);
      if (!Number.isFinite(value)) throw new Error('Math Error');
      tokens.push({ type: 'number', value });
      continue;
    }
    if ((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z')) {
      let ident = '';
      while (
        i < input.length &&
        ((input[i] >= 'a' && input[i] <= 'z') || (input[i] >= 'A' && input[i] <= 'Z'))
      ) {
        ident += input[i];
        i += 1;
      }
      tokens.push({ type: 'ident', value: ident.toLowerCase() });
      continue;
    }

    throw new Error('Syntax Error');
  }

  return insertImplicitMultiplication(tokens);
}

function isValueEnd(tok: Token): boolean {
  if (tok.type === 'number' || tok.type === 'rparen') return true;
  if (tok.type === 'op' && (tok.value === '!' || tok.value === '%')) return true;
  if (tok.type === 'ident' && !FUNCTIONS.has(tok.value)) return true;
  return false;
}

function isValueStart(tok: Token): boolean {
  return tok.type === 'number' || tok.type === 'lparen' || tok.type === 'ident';
}

function insertImplicitMultiplication(rawTokens: Token[]): Token[] {
  const out: Token[] = [];
  for (let i = 0; i < rawTokens.length; i += 1) {
    const curr = rawTokens[i];
    if (out.length > 0 && isValueEnd(out[out.length - 1]) && isValueStart(curr)) {
      out.push({ type: 'op', value: '*' });
    }
    out.push(curr);
  }
  return out;
}

function factorial(n: number): number {
  if (!Number.isFinite(n) || n < 0 || Math.abs(n - Math.round(n)) > 1e-10) {
    throw new Error('Math Error');
  }
  const k = Math.round(n);
  if (k > 170) throw new Error('Math Error');
  let res = 1;
  for (let i = 2; i <= k; i += 1) {
    res *= i;
  }
  return res;
}

function applyFunction(name: string, arg: number, angleMode: AngleMode): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const fromRad = (rad: number) => (rad * 180) / Math.PI;

  switch (name) {
    case 'sin': {
      const r = angleMode === 'DEG' ? toRad(arg) : arg;
      const v = Math.sin(r);
      return Math.abs(v) < 1e-12 ? 0 : v;
    }
    case 'cos': {
      const r = angleMode === 'DEG' ? toRad(arg) : arg;
      const v = Math.cos(r);
      return Math.abs(v) < 1e-12 ? 0 : v;
    }
    case 'tan': {
      const r = angleMode === 'DEG' ? toRad(arg) : arg;
      const c = Math.cos(r);
      if (Math.abs(c) < 1e-12) throw new Error('Math Error');
      const v = Math.tan(r);
      return Math.abs(v) < 1e-12 ? 0 : v;
    }
    case 'asin': {
      if (arg < -1 || arg > 1) throw new Error('Math Error');
      const v = Math.asin(arg);
      return angleMode === 'DEG' ? fromRad(v) : v;
    }
    case 'acos': {
      if (arg < -1 || arg > 1) throw new Error('Math Error');
      const v = Math.acos(arg);
      return angleMode === 'DEG' ? fromRad(v) : v;
    }
    case 'atan': {
      const v = Math.atan(arg);
      return angleMode === 'DEG' ? fromRad(v) : v;
    }
    case 'log':
      if (arg <= 0) throw new Error('Math Error');
      return Math.log10(arg);
    case 'ln':
      if (arg <= 0) throw new Error('Math Error');
      return Math.log(arg);
    case 'sqrt':
      if (arg < 0) throw new Error('Math Error');
      return Math.sqrt(arg);
    case 'abs':
      return Math.abs(arg);
    case 'exp':
      return Math.exp(arg);
    case 'tenpow':
      return Math.pow(10, arg);
    default:
      throw new Error('Syntax Error');
  }
}

export function formatCalcNumber(value: number): string {
  if (!Number.isFinite(value)) return 'Math Error';
  const cleaned = Math.abs(value) < 1e-12 ? 0 : value;
  const abs = Math.abs(cleaned);
  if (abs !== 0 && (abs >= 1e12 || abs < 1e-9)) {
    return cleaned.toExponential(6).replace(/\.?0+e/, 'e');
  }
  const rounded = Number(cleaned.toPrecision(12));
  return String(rounded);
}

export function evaluateExpression(
  expression: string,
  angleMode: AngleMode,
  lastAnswer: number
): number {
  const normalized = normalizeExpression(expression);
  if (!normalized) throw new Error('Empty');

  // Auto-close unmatched opening parentheses like standard scientific calculators
  let balance = 0;
  for (const ch of normalized) {
    if (ch === '(') balance += 1;
    else if (ch === ')') balance -= 1;
  }
  if (balance < 0) throw new Error('Syntax Error');
  const closed = normalized + ')'.repeat(balance);

  const tokens = tokenize(closed);
  let pos = 0;

  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  function parseAddSub(): number {
    let left = parseMulDiv();
    while (pos < tokens.length) {
      const tok = peek();
      if (tok.type === 'op' && (tok.value === '+' || tok.value === '-')) {
        consume();
        const right = parseMulDiv();
        left = tok.value === '+' ? left + right : left - right;
      } else {
        break;
      }
    }
    return left;
  }

  function parseMulDiv(): number {
    let left = parseUnary();
    while (pos < tokens.length) {
      const tok = peek();
      if (tok.type === 'op' && (tok.value === '*' || tok.value === '/')) {
        consume();
        const right = parseUnary();
        if (tok.value === '/') {
          if (Math.abs(right) === 0) throw new Error('Math Error');
          left = left / right;
        } else {
          left = left * right;
        }
      } else {
        break;
      }
    }
    return left;
  }

  function parseUnary(): number {
    const tok = peek();
    if (tok && tok.type === 'op' && (tok.value === '+' || tok.value === '-')) {
      consume();
      const val = parseUnary();
      return tok.value === '-' ? -val : val;
    }
    return parsePower();
  }

  function parsePower(): number {
    const base = parsePostfix();
    const tok = peek();
    if (tok && tok.type === 'op' && tok.value === '^') {
      consume();
      const exponent = parseUnary();
      const res = Math.pow(base, exponent);
      if (!Number.isFinite(res)) throw new Error('Math Error');
      return res;
    }
    return base;
  }

  function parsePostfix(): number {
    let val = parsePrimary();
    while (pos < tokens.length) {
      const tok = peek();
      if (tok.type === 'op' && tok.value === '!') {
        consume();
        val = factorial(val);
      } else if (tok.type === 'op' && tok.value === '%') {
        consume();
        val = val / 100;
      } else {
        break;
      }
    }
    return val;
  }

  function parsePrimary(): number {
    const tok = peek();
    if (!tok) throw new Error('Syntax Error');

    if (tok.type === 'number') {
      consume();
      return tok.value;
    }

    if (tok.type === 'lparen') {
      consume();
      const val = parseAddSub();
      const close = consume();
      if (!close || close.type !== 'rparen') throw new Error('Syntax Error');
      return val;
    }

    if (tok.type === 'ident') {
      consume();
      if (tok.value === 'ans') {
        return lastAnswer;
      }
      if (tok.value in CONSTANTS) {
        return CONSTANTS[tok.value];
      }
      if (FUNCTIONS.has(tok.value)) {
        const arg = parseUnary();
        return applyFunction(tok.value, arg, angleMode);
      }
      throw new Error('Syntax Error');
    }

    throw new Error('Syntax Error');
  }

  const result = parseAddSub();
  if (pos !== tokens.length || !Number.isFinite(result)) {
    throw new Error('Math Error');
  }
  return Math.abs(result) < 1e-12 ? 0 : result;
}
