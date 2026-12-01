(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.ScientificCalculator = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const ANGLE_MODES = new Set(['DEG', 'RAD', 'GRAD']);

  const CONSTANTS = {
    pi: Math.PI,
    e: Math.E,
  };

  function toRadians(value, angleMode) {
    switch (angleMode) {
      case 'DEG':
        return (value * Math.PI) / 180;
      case 'GRAD':
        return (value * Math.PI) / 200;
      case 'RAD':
      default:
        return value;
    }
  }

  function fromRadians(rad, angleMode) {
    switch (angleMode) {
      case 'DEG':
        return (rad * 180) / Math.PI;
      case 'GRAD':
        return (rad * 200) / Math.PI;
      case 'RAD':
      default:
        return rad;
    }
  }

  function normalizeDegrees(deg) {
    const mod = ((deg % 360) + 360) % 360;
    return mod;
  }

  function trigSin(x, angleMode) {
    if (angleMode === 'DEG') {
      const d = normalizeDegrees(x);
      if (d === 0 || d === 180) return 0;
      if (d === 90) return 1;
      if (d === 270) return -1;
    } else if (angleMode === 'GRAD') {
      const g = ((x % 400) + 400) % 400;
      if (g === 0 || g === 200) return 0;
      if (g === 100) return 1;
      if (g === 300) return -1;
    }
    const res = Math.sin(toRadians(x, angleMode));
    return Math.abs(res) < 1e-15 ? 0 : res;
  }

  function trigCos(x, angleMode) {
    if (angleMode === 'DEG') {
      const d = normalizeDegrees(x);
      if (d === 90 || d === 270) return 0;
      if (d === 0) return 1;
      if (d === 180) return -1;
    } else if (angleMode === 'GRAD') {
      const g = ((x % 400) + 400) % 400;
      if (g === 100 || g === 300) return 0;
      if (g === 0) return 1;
      if (g === 200) return -1;
    }
    const res = Math.cos(toRadians(x, angleMode));
    return Math.abs(res) < 1e-15 ? 0 : res;
  }

  function trigTan(x, angleMode) {
    if (angleMode === 'DEG') {
      const d = normalizeDegrees(x);
      if (d === 90 || d === 270) {
        throw new Error('Domain error: tan is undefined at this angle');
      }
      if (d === 0 || d === 180) return 0;
      if (d === 45 || d === 225) return 1;
      if (d === 135 || d === 315) return -1;
    } else if (angleMode === 'GRAD') {
      const g = ((x % 400) + 400) % 400;
      if (g === 100 || g === 300) {
        throw new Error('Domain error: tan is undefined at this angle');
      }
      if (g === 0 || g === 200) return 0;
      if (g === 50 || g === 250) return 1;
      if (g === 150 || g === 350) return -1;
    }
    const rad = toRadians(x, angleMode);
    if (Math.abs(Math.cos(rad)) < 1e-15) {
      throw new Error('Domain error: tan is undefined at this angle');
    }
    const res = Math.tan(rad);
    return Math.abs(res) < 1e-15 ? 0 : res;
  }

  function factorial(n) {
    if (!Number.isInteger(n) || n < 0) {
      throw new Error('Domain error: factorial requires a non-negative integer');
    }
    if (n > 170) {
      throw new Error('Math error: result out of range');
    }
    let result = 1;
    for (let i = 2; i <= n; i += 1) {
      result *= i;
    }
    return result;
  }

  function nPr(n, r) {
    if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n) {
      throw new Error('Domain error: nPr requires integers with 0 <= r <= n');
    }
    if (n > 170) {
      throw new Error('Math error: result out of range');
    }
    let res = 1;
    for (let i = 0; i < r; i += 1) {
      res *= n - i;
    }
    if (!Number.isFinite(res)) {
      throw new Error('Math error: result out of range');
    }
    return res;
  }

  function nCr(n, r) {
    if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n) {
      throw new Error('Domain error: nCr requires integers with 0 <= r <= n');
    }
    const k = Math.min(r, n - r);
    let res = 1;
    for (let i = 1; i <= k; i += 1) {
      res = (res * (n - k + i)) / i;
    }
    if (!Number.isFinite(res)) {
      throw new Error('Math error: result out of range');
    }
    return Math.round(res);
  }

  function nthRoot(n, x) {
    if (n === 0) {
      throw new Error('Domain error: root degree cannot be zero');
    }
    if (x < 0) {
      if (Number.isInteger(n) && Math.abs(n % 2) === 1) {
        return -Math.pow(-x, 1 / n);
      }
      throw new Error('Domain error: even root of negative number');
    }
    if (x === 0 && n < 0) {
      throw new Error('Math error: division by zero');
    }
    return Math.pow(x, 1 / n);
  }

  function buildFunctions(angleMode) {
    return {
      sin: { minArgs: 1, maxArgs: 1, fn: (x) => trigSin(x, angleMode) },
      cos: { minArgs: 1, maxArgs: 1, fn: (x) => trigCos(x, angleMode) },
      tan: { minArgs: 1, maxArgs: 1, fn: (x) => trigTan(x, angleMode) },
      asin: {
        minArgs: 1,
        maxArgs: 1,
        fn: (x) => {
          if (x < -1 || x > 1) throw new Error('Domain error: asin input must be in [-1, 1]');
          return fromRadians(Math.asin(x), angleMode);
        },
      },
      acos: {
        minArgs: 1,
        maxArgs: 1,
        fn: (x) => {
          if (x < -1 || x > 1) throw new Error('Domain error: acos input must be in [-1, 1]');
          return fromRadians(Math.acos(x), angleMode);
        },
      },
      atan: {
        minArgs: 1,
        maxArgs: 1,
        fn: (x) => fromRadians(Math.atan(x), angleMode),
      },
      sinh: { minArgs: 1, maxArgs: 1, fn: (x) => Math.sinh(x) },
      cosh: { minArgs: 1, maxArgs: 1, fn: (x) => Math.cosh(x) },
      tanh: { minArgs: 1, maxArgs: 1, fn: (x) => Math.tanh(x) },
      asinh: { minArgs: 1, maxArgs: 1, fn: (x) => Math.asinh(x) },
      acosh: {
        minArgs: 1,
        maxArgs: 1,
        fn: (x) => {
          if (x < 1) throw new Error('Domain error: acosh input must be >= 1');
          return Math.acosh(x);
        },
      },
      atanh: {
        minArgs: 1,
        maxArgs: 1,
        fn: (x) => {
          if (x <= -1 || x >= 1) throw new Error('Domain error: atanh input must be in (-1, 1)');
          return Math.atanh(x);
        },
      },
      ln: {
        minArgs: 1,
        maxArgs: 1,
        fn: (x) => {
          if (x <= 0) throw new Error('Domain error: ln input must be > 0');
          return Math.log(x);
        },
      },
      log: {
        minArgs: 1,
        maxArgs: 2,
        fn: (x, base) => {
          if (base === undefined) {
            if (x <= 0) throw new Error('Domain error: log input must be > 0');
            return Math.log10(x);
          }
          if (x <= 0 || base <= 0 || base === 1) {
            throw new Error('Domain error: invalid logarithm base or argument');
          }
          return Math.log(x) / Math.log(base);
        },
      },
      log2: {
        minArgs: 1,
        maxArgs: 1,
        fn: (x) => {
          if (x <= 0) throw new Error('Domain error: log2 input must be > 0');
          return Math.log2(x);
        },
      },
      exp: { minArgs: 1, maxArgs: 1, fn: (x) => Math.exp(x) },
      pow10: { minArgs: 1, maxArgs: 1, fn: (x) => Math.pow(10, x) },
      sqrt: {
        minArgs: 1,
        maxArgs: 1,
        fn: (x) => {
          if (x < 0) throw new Error('Domain error: sqrt input must be >= 0');
          return Math.sqrt(x);
        },
      },
      cbrt: { minArgs: 1, maxArgs: 1, fn: (x) => Math.cbrt(x) },
      root: { minArgs: 2, maxArgs: 2, fn: (n, x) => nthRoot(n, x) },
      abs: { minArgs: 1, maxArgs: 1, fn: (x) => Math.abs(x) },
      floor: { minArgs: 1, maxArgs: 1, fn: (x) => Math.floor(x) },
      ceil: { minArgs: 1, maxArgs: 1, fn: (x) => Math.ceil(x) },
      round: { minArgs: 1, maxArgs: 1, fn: (x) => Math.round(x) },
      nCr: { minArgs: 2, maxArgs: 2, fn: (n, r) => nCr(n, r) },
      nPr: { minArgs: 2, maxArgs: 2, fn: (n, r) => nPr(n, r) },
      rand: { minArgs: 0, maxArgs: 0, fn: () => Math.random() },
    };
  }

  function normalizeInput(input) {
    return input
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/−/g, '-')
      .replace(/π/g, 'pi')
      .replace(/∛/g, 'cbrt')
      .replace(/√/g, 'sqrt');
  }

  function tokenize(rawInput, functions) {
    const input = normalizeInput(rawInput);
    const tokens = [];
    let i = 0;

    while (i < input.length) {
      const ch = input[i];

      if (/\s/.test(ch)) {
        i += 1;
        continue;
      }

      if (/[0-9.]/.test(ch)) {
        let numStr = '';
        let hasDot = false;
        while (i < input.length && (/[0-9]/.test(input[i]) || (!hasDot && input[i] === '.'))) {
          if (input[i] === '.') hasDot = true;
          numStr += input[i];
          i += 1;
        }
        if (numStr === '.') {
          throw new Error('Syntax error: stray decimal point');
        }
        if (i < input.length && (input[i] === 'e' || input[i] === 'E')) {
          const nextChar = input[i + 1];
          const afterSign = input[i + 2];
          const hasExpDigits =
            (nextChar && /[0-9]/.test(nextChar)) ||
            ((nextChar === '+' || nextChar === '-') && afterSign && /[0-9]/.test(afterSign));
          if (hasExpDigits) {
            numStr += input[i];
            i += 1;
            if (input[i] === '+' || input[i] === '-') {
              numStr += input[i];
              i += 1;
            }
            while (i < input.length && /[0-9]/.test(input[i])) {
              numStr += input[i];
              i += 1;
            }
          }
        }
        const value = Number(numStr);
        if (!Number.isFinite(value)) {
          throw new Error('Syntax error: invalid number');
        }
        tokens.push({ type: 'NUMBER', value });
        continue;
      }

      if (/[a-zA-Z_]/.test(ch)) {
        let ident = '';
        while (i < input.length && /[a-zA-Z0-9_]/.test(input[i])) {
          ident += input[i];
          i += 1;
        }
        const lower = ident.toLowerCase();
        if (lower === 'mod') {
          tokens.push({ type: 'OP', value: 'mod' });
        } else if (lower === 'pi' || lower === 'e' || lower === 'ans') {
          tokens.push({ type: 'CONST', value: lower });
        } else if (Object.prototype.hasOwnProperty.call(functions, ident)) {
          tokens.push({ type: 'FUNC', value: ident });
        } else if (Object.prototype.hasOwnProperty.call(functions, lower)) {
          tokens.push({ type: 'FUNC', value: lower });
        } else {
          throw new Error(`Syntax error: unknown identifier "${ident}"`);
        }
        continue;
      }

      if ('+-*/^'.includes(ch)) {
        tokens.push({ type: 'OP', value: ch });
        i += 1;
        continue;
      }

      if (ch === '!' || ch === '%') {
        tokens.push({ type: 'POSTFIX', value: ch });
        i += 1;
        continue;
      }

      if (ch === '(') {
        tokens.push({ type: 'LPAREN', value: '(' });
        i += 1;
        continue;
      }

      if (ch === ')') {
        tokens.push({ type: 'RPAREN', value: ')' });
        i += 1;
        continue;
      }

      if (ch === ',') {
        tokens.push({ type: 'COMMA', value: ',' });
        i += 1;
        continue;
      }

      throw new Error(`Syntax error: unexpected character "${ch}"`);
    }

    return insertImplicitMultiplication(tokens);
  }

  function insertImplicitMultiplication(tokens) {
    const result = [];
    const endsValue = (tok) =>
      tok.type === 'NUMBER' ||
      tok.type === 'CONST' ||
      tok.type === 'RPAREN' ||
      tok.type === 'POSTFIX';
    const startsValue = (tok) =>
      tok.type === 'NUMBER' ||
      tok.type === 'CONST' ||
      tok.type === 'FUNC' ||
      tok.type === 'LPAREN';

    for (let i = 0; i < tokens.length; i += 1) {
      const current = tokens[i];
      if (result.length > 0 && endsValue(result[result.length - 1]) && startsValue(current)) {
        result.push({ type: 'OP', value: '*' });
      }
      result.push(current);
    }
    return result;
  }

  function evaluate(expression, options = {}) {
    if (typeof expression !== 'string' || expression.trim() === '') {
      throw new Error('Syntax error: empty expression');
    }

    const angleMode = options.angleMode || 'DEG';
    if (!ANGLE_MODES.has(angleMode)) {
      throw new Error(`Invalid angle mode: ${angleMode}`);
    }

    const ans = typeof options.ans === 'number' && Number.isFinite(options.ans) ? options.ans : 0;
    const functions = buildFunctions(angleMode);
    const tokens = tokenize(expression, functions);
    let pos = 0;

    function peek() {
      return tokens[pos];
    }

    function consume() {
      const tok = tokens[pos];
      pos += 1;
      return tok;
    }

    function parseExpr() {
      let left = parseTerm();
      while (peek() && peek().type === 'OP' && (peek().value === '+' || peek().value === '-')) {
        const op = consume().value;
        const right = parseTerm();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    }

    function parseTerm() {
      let left = parseUnary();
      while (
        peek() &&
        peek().type === 'OP' &&
        (peek().value === '*' || peek().value === '/' || peek().value === 'mod')
      ) {
        const op = consume().value;
        const right = parseUnary();
        if (op === '*') {
          left *= right;
        } else if (op === '/') {
          if (right === 0) throw new Error('Math error: division by zero');
          left /= right;
        } else {
          if (right === 0) throw new Error('Math error: division by zero');
          left %= right;
        }
      }
      return left;
    }

    function parseUnary() {
      if (peek() && peek().type === 'OP' && (peek().value === '+' || peek().value === '-')) {
        const op = consume().value;
        const val = parseUnary();
        return op === '-' ? -val : val;
      }
      return parsePower();
    }

    function parsePower() {
      const base = parsePostfix();
      if (peek() && peek().type === 'OP' && peek().value === '^') {
        consume();
        const exponent = parseUnary();
        if (base === 0 && exponent < 0) {
          throw new Error('Math error: division by zero');
        }
        if (base < 0 && !Number.isInteger(exponent)) {
          throw new Error('Domain error: negative base with non-integer exponent');
        }
        return Math.pow(base, exponent);
      }
      return base;
    }

    function parsePostfix() {
      let value = parsePrimary();
      while (peek() && peek().type === 'POSTFIX') {
        const op = consume().value;
        if (op === '!') {
          value = factorial(value);
        } else if (op === '%') {
          value /= 100;
        }
      }
      return value;
    }

    function parsePrimary() {
      const tok = peek();
      if (!tok) {
        throw new Error('Syntax error: unexpected end of expression');
      }

      if (tok.type === 'NUMBER') {
        consume();
        return tok.value;
      }

      if (tok.type === 'CONST') {
        consume();
        if (tok.value === 'ans') return ans;
        return CONSTANTS[tok.value];
      }

      if (tok.type === 'FUNC') {
        const funcName = consume().value;
        const spec = functions[funcName];
        if (!peek() || peek().type !== 'LPAREN') {
          throw new Error(`Syntax error: expected "(" after ${funcName}`);
        }
        consume();
        const args = [];
        if (peek() && peek().type !== 'RPAREN') {
          args.push(parseExpr());
          while (peek() && peek().type === 'COMMA') {
            consume();
            args.push(parseExpr());
          }
        }
        if (!peek() || peek().type !== 'RPAREN') {
          throw new Error(`Syntax error: expected ")" after ${funcName} arguments`);
        }
        consume();
        if (args.length < spec.minArgs || args.length > spec.maxArgs) {
          throw new Error(
            `Syntax error: ${funcName} expects ${
              spec.minArgs === spec.maxArgs
                ? spec.minArgs
                : `${spec.minArgs} to ${spec.maxArgs}`
            } argument(s)`
          );
        }
        return spec.fn(...args);
      }

      if (tok.type === 'LPAREN') {
        consume();
        if (peek() && peek().type === 'RPAREN') {
          throw new Error('Syntax error: empty parentheses');
        }
        const val = parseExpr();
        if (!peek() || peek().type !== 'RPAREN') {
          throw new Error('Syntax error: missing closing parenthesis');
        }
        consume();
        return val;
      }

      throw new Error(`Syntax error: unexpected token "${tok.value}"`);
    }

    const rawResult = parseExpr();
    if (pos < tokens.length) {
      throw new Error(`Syntax error: unexpected token "${tokens[pos].value}"`);
    }
    if (!Number.isFinite(rawResult)) {
      throw new Error('Math error: result out of range');
    }

    const cleaned = cleanFloatingPoint(rawResult);
    return cleaned;
  }

  function cleanFloatingPoint(num) {
    if (Object.is(num, -0) || num === 0) return 0;
    const rounded = Number(num.toPrecision(12));
    return Object.is(rounded, -0) ? 0 : rounded;
  }

  function formatNumber(num) {
    if (!Number.isFinite(num)) return 'Error';
    const cleaned = cleanFloatingPoint(num);
    const abs = Math.abs(cleaned);
    if (abs !== 0 && (abs >= 1e12 || abs < 1e-7)) {
      return cleaned.toExponential(8).replace(/\.?0+e/, 'e');
    }
    return String(cleaned);
  }

  return {
    evaluate,
    formatNumber,
    cleanFloatingPoint,
    tokenize,
  };
}));
