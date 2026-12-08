import { describe, expect, it } from 'vitest';
import type { Field, WrittenQuestion } from '../src/types';
import { expr, int, num, part, self, text, written } from '../src/content/author';
import { findQuestion } from '../src/content';
import { evaluate } from '../src/lib/expression';
import { gradeQuestion, inputProblem, isFieldCorrect } from '../src/lib/grading';
import { gcd, modInv, modPow } from '../src/lib/numberTheory';

const accepts = (field: Field, inputs: string[]) => inputs.forEach(i => expect(isFieldCorrect(field, i), i).toBe(true));
const rejects = (field: Field, inputs: string[]) => inputs.forEach(i => expect(isFieldCorrect(field, i), i).toBe(false));

describe('typed answers', () => {
  it('accepts equivalent decimals, fractions and percentages', () => {
    accepts(num('x', 'x', 0.06, 1), ['0.06', '.06', '6/100', '3/50', '6%', ' 0.060 ', 'x = 0.06', '6e-2', '(2+4)/100']);
    rejects(num('x', 'x', 0.06, 1), ['0.6', '6', '0.061', '-0.06', '', 'abc', '0.06 0.06']);
  });
  it('accepts exact expressions for irrational answers', () => {
    accepts(num('eps', 'eps', Math.log(4), 1), ['ln 4', 'ln(4)', 'log(4)', '2ln2', '2*ln(2)', '1.386', '1.39']);
    rejects(num('eps', 'eps', Math.log(4), 1), ['4', '0.602', '1.3']);
    accepts(num('t', 't', Math.exp(-3), 1, 0.01), ['e^-3', 'e^(-3)', 'exp(-3)', '0.0498', '0.05']);
  });
  it('keeps integers exact and accepts residues only where allowed', () => {
    accepts(int('M', 'M', 9, 1), ['9', 'M = 9', '9 (mod 39)', '9.0', '18/2', '+9']);
    rejects(int('M', 'M', 9, 1), ['48', '-30', '9.001', '3^5', '3*3']);
    accepts(int('d', 'd', 5, 1, 24), ['5', '29', '-19', '53', 'd = 5 mod 24']);
    rejects(int('d', 'd', 5, 1, 24), ['4', '8', '24']);
    accepts(int('n', 'n', 17576, 1), ['17576', '17,576']);
  });
  it('compares symbolic answers by value', () => {
    const field = expr('f', "f'(k)", '42*k+(-74)', ['k'], 2);
    accepts(field, ['42k - 74', '2(21k-37)', '-74+42*k', '2*21*k − 74']);
    rejects(field, ['42k', '42k + 74', '21k - 37', 'x', '']);
  });
  it('ignores spacing and separators in text answers', () => {
    accepts(text('s', 's', '4,4,3,3', 1), ['4,4,3,3', '4, 4, 3, 3', '(4,4,3,3)', '4 4 3 3']);
    accepts(text('w', 'w', 'vvj', 1), ['VVJ', ' vvj ']);
    rejects(text('s', 's', '4,4,3,3', 1), ['4,3,4,3', '4,4,3']);
  });
  it('explains unreadable input without grading it', () => {
    expect(inputProblem(int('M', 'M', 9, 1), '3^2')).toMatch(/evaluated integer/);
    expect(inputProblem(num('x', 'x', 1, 1), 'hello')).toMatch(/number or fraction/);
    expect(inputProblem(num('x', 'x', 1, 1), '7')).toBeNull();
  });
  it('never executes input as code', () => {
    for (const input of ['alert(1)', 'process.exit()', 'constructor', '(()=>1)()', '1;2', '[1][0].x', '__proto__', 'toString']) expect(evaluate(input)).toBeNull();
    expect(evaluate('-2^2')).toBe(-4);
    expect(evaluate('2^3^2')).toBe(512);
    expect(evaluate('1/0')).toBeNull();
  });
});

describe('partial credit', () => {
  const rsa = findQuestion('a3-w1') as WrittenQuestion;
  const score = (fields: Record<string, string>) => gradeQuestion(rsa, { fields }).autoEarned;
  it('accepts the primes in either order but not twice', () => {
    expect(score({ p: '3', q: '13' })).toBe(2);
    expect(score({ p: '13', q: '3' })).toBe(2);
    expect(score({ p: '3', q: '3' })).toBe(1);
    expect(score({ p: '1', q: '39' })).toBe(0);
  });
  it('awards each value separately', () => {
    expect(score({ phi: '24' })).toBe(1);
    expect(score({ p: '3', q: '13', phi: '38', d: '5', M: '10' })).toBe(4);
    expect(score({ p: '3', q: '13', phi: '24', d: '29', M: '9' })).toBe(6.5);
  });
  it('keeps self-assessed points apart and pending until they are scored', () => {
    const question = written('demo', 'rsa', 'ch8:1', {
      prompt: '', steps: [], hint: '', formula: '', mistakes: [], transfer: '',
      parts: [part('', int('a', 'a', 1, 2), self('b', 'b', 'model', [['one', 1], ['two', 2]]))],
    });
    const pending = gradeQuestion(question, { fields: { a: '1', b: 'some text' } });
    expect(pending).toMatchObject({ autoEarned: 2, autoMax: 2, selfEarned: 0, selfMax: 3, selfPending: 3 });
    const scored = gradeQuestion(question, { fields: { a: '1', b: 'some text' }, selfChecks: { b: [false, true] } });
    expect(scored).toMatchObject({ autoEarned: 2, selfEarned: 2, selfPending: 0 });
    expect(gradeQuestion(question, { fields: { b: ' ' }, selfChecks: { b: [true, true] } }).selfEarned).toBe(0);
  });
});

describe('number theory', () => {
  it('agrees with direct calculation', () => {
    for (let a = 1; a < 60; a++) {
      for (let n = 2; n < 60; n++) {
        const inverse = Array.from({ length: n }, (_, x) => x).find(x => (a * x) % n === 1 % n && n > 1) ?? null;
        expect(modInv(a, n)).toBe(gcd(a, n) === 1 ? inverse : null);
        expect(modPow(a, 13, n)).toBe(Number(BigInt(a) ** 13n % BigInt(n)));
      }
    }
  });
});
