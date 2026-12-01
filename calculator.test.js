'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { evaluate, formatNumber } = require('./calculator.js');

test('basic arithmetic and operator precedence', () => {
  assert.equal(evaluate('2 + 3 * 4'), 14);
  assert.equal(evaluate('(2 + 3) * 4'), 20);
  assert.equal(evaluate('10 - 3 - 2'), 5);
  assert.equal(evaluate('18 ÷ 3 × 2'), 12);
  assert.equal(evaluate('17 mod 5'), 2);
  assert.equal(evaluate('0.1 + 0.2'), 0.3);
});

test('exponents, unary signs, and right-associativity', () => {
  assert.equal(evaluate('2^3^2'), 512);
  assert.equal(evaluate('-2^2'), -4);
  assert.equal(evaluate('(-2)^2'), 4);
  assert.equal(evaluate('2^-3'), 0.125);
  assert.equal(evaluate('1.5e3 + 500'), 2000);
  assert.equal(evaluate('2e-2'), 0.02);
});

test('implicit multiplication and constants', () => {
  assert.equal(evaluate('2(3 + 4)'), 14);
  assert.equal(evaluate('(2)(3)'), 6);
  assert.ok(Math.abs(evaluate('2π') - 2 * Math.PI) < 1e-10);
  assert.ok(Math.abs(evaluate('2e') - 2 * Math.E) < 1e-10);
  assert.equal(evaluate('2sin(30)', { angleMode: 'DEG' }), 1);
  assert.equal(evaluate('3Ans', { ans: 7 }), 21);
});

test('postfix factorial and percent', () => {
  assert.equal(evaluate('0!'), 1);
  assert.equal(evaluate('5!'), 120);
  assert.equal(evaluate('50%'), 0.5);
  assert.equal(evaluate('200 * 15%'), 30);
  assert.equal(evaluate('3!^2'), 36);
});

test('trigonometry across DEG, RAD, and GRAD', () => {
  assert.equal(evaluate('sin(0)', { angleMode: 'DEG' }), 0);
  assert.equal(evaluate('sin(30)', { angleMode: 'DEG' }), 0.5);
  assert.equal(evaluate('sin(180)', { angleMode: 'DEG' }), 0);
  assert.equal(evaluate('cos(90)', { angleMode: 'DEG' }), 0);
  assert.equal(evaluate('tan(45)', { angleMode: 'DEG' }), 1);

  assert.equal(evaluate('sin(pi / 2)', { angleMode: 'RAD' }), 1);
  assert.equal(evaluate('cos(pi)', { angleMode: 'RAD' }), -1);

  assert.equal(evaluate('sin(100)', { angleMode: 'GRAD' }), 1);
  assert.equal(evaluate('cos(100)', { angleMode: 'GRAD' }), 0);
  assert.equal(evaluate('tan(50)', { angleMode: 'GRAD' }), 1);

  assert.equal(evaluate('asin(0.5)', { angleMode: 'DEG' }), 30);
  assert.equal(evaluate('acos(0)', { angleMode: 'DEG' }), 90);
  assert.equal(evaluate('atan(1)', { angleMode: 'DEG' }), 45);
});

test('hyperbolic, logarithmic, root, and combinatoric functions', () => {
  assert.equal(evaluate('sinh(0)'), 0);
  assert.equal(evaluate('cosh(0)'), 1);
  assert.equal(evaluate('asinh(sinh(1.2))'), 1.2);
  assert.equal(evaluate('ln(e)'), 1);
  assert.equal(evaluate('log(1000)'), 3);
  assert.equal(evaluate('log(8, 2)'), 3);
  assert.equal(evaluate('log2(64)'), 6);
  assert.equal(evaluate('sqrt(144)'), 12);
  assert.equal(evaluate('√(81)'), 9);
  assert.equal(evaluate('cbrt(-27)'), -3);
  assert.equal(evaluate('root(4, 16)'), 2);
  assert.equal(evaluate('root(3, -8)'), -2);
  assert.equal(evaluate('nCr(10, 3)'), 120);
  assert.equal(evaluate('nPr(5, 2)'), 20);
});

test('domain and syntax errors', () => {
  assert.throws(() => evaluate('1 / 0'), /division by zero/i);
  assert.throws(() => evaluate('5 mod 0'), /division by zero/i);
  assert.throws(() => evaluate('tan(90)', { angleMode: 'DEG' }), /Domain error/i);
  assert.throws(() => evaluate('sqrt(-1)'), /Domain error/i);
  assert.throws(() => evaluate('ln(0)'), /Domain error/i);
  assert.throws(() => evaluate('asin(1.5)'), /Domain error/i);
  assert.throws(() => evaluate('(-1)!'), /Domain error/i);
  assert.throws(() => evaluate('1.5!'), /Domain error/i);
  assert.throws(() => evaluate('2 + * 3'), /Syntax error/i);
  assert.throws(() => evaluate('(2 + 3'), /Syntax error/i);
  assert.throws(() => evaluate('unknown(5)'), /Syntax error/i);
});

test('number formatting', () => {
  assert.equal(formatNumber(0), '0');
  assert.equal(formatNumber(-0), '0');
  assert.equal(formatNumber(0.1 + 0.2), '0.3');
  assert.equal(formatNumber(1e15), '1e+15');
  assert.equal(formatNumber(2.5e-9), '2.5e-9');
});
