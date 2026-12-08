import { describe, expect, it } from 'vitest';
import type { Field, WrittenQuestion } from '../src/types';
import { assignments, findQuestion, mocks, slideSets } from '../src/content';
import { healthRows } from '../src/content/source/assignment1';
import { isFieldCorrect } from '../src/lib/grading';

function fieldOf(id: string, key: string): Field {
  const field = (findQuestion(id) as WrittenQuestion).parts.flatMap(p => p.fields).find(f => f.key === key);
  if (!field) throw new Error(`No field ${id}/${key}`);
  return field;
}

const accepts = (id: string, key: string, value: number | string) => expect(isFieldCorrect(fieldOf(id, key), String(value)), `${id}/${key}: ${value}`).toBe(true);
const rejects = (id: string, key: string, value: number | string) => expect(isFieldCorrect(fieldOf(id, key), String(value)), `${id}/${key}: ${value}`).toBe(false);

const power = (base: number, exponent: number, modulus: number) => {
  let result = 1;
  for (let i = 0; i < exponent; i++) result = (result * base) % modulus;
  return result;
};

const smallestClass = (rows: string[]) => Math.min(...rows.map(row => rows.filter(other => other === row).length));

// All compositions of n into groups of at least k, as costs with additions only
function cheapest(degrees: number[], k: number): number {
  if (degrees.length < k) return degrees.length ? Infinity : 0;
  const costs = [];
  for (let size = k; size <= degrees.length; size++) {
    const group = degrees.slice(0, size);
    costs.push(group.reduce((sum, d) => sum + group[0] - d, 0) + cheapest(degrees.slice(size), k));
  }
  return Math.min(...costs);
}

// Havel-Hakimi, so the check does not repeat the Erdős–Gallai test of the app
function isGraphic(degrees: number[]): boolean {
  const [first, ...rest] = [...degrees].sort((a, b) => b - a);
  if (first === 0) return true;
  if (first === undefined || first > rest.length) return false;
  const next = rest.map((d, i) => (i < first ? d - 1 : d));
  return next.every(d => d >= 0) && isGraphic(next);
}

it('marks every assignment and slide question as quoted, and only added choices in the mocks', () => {
  for (const exam of [...assignments, ...slideSets]) for (const q of exam.questions) expect(q.origin, q.id).toBe('verbatim');
  const origins = mocks.flatMap(m => m.questions).flatMap(q => (q.origin ? [q.origin] : []));
  expect(origins.length).toBeGreaterThanOrEqual(17);
  expect(new Set(origins)).toEqual(new Set(['choices']));
});

it('keeps the original points of the first two assignments', () => {
  const points = (id: string) => assignments.find(a => a.id === id)!.questions.map(q => q.points);
  expect(points('a1')).toEqual([6, 8, 6, 15, 10, 10, 10]);
  expect(points('a2')).toEqual([11, 8, 6, 2, 4, 2, 2, 4, 4, 7, 13, 6]);
});

describe('Assignment 1', () => {
  it('generalized tables', () => {
    const zips = ['02138', '02139', '02141', '02142'];
    const cut = (zip: string, level: number) => zip.slice(0, [5, 4, 3, 0][level]);
    for (const [race, zip] of [[1, 0], [1, 1], [0, 2], [0, 1]]) {
      const rows = ['Black', 'White'].flatMap(x => zips.map(z => `${race ? 'Person' : x}|${cut(z, zip)}`));
      accepts('a1-q1', `k${race}${zip}`, smallestClass(rows));
      accepts('a1-q2', `p${race}${zip}`, 1 - (race / 2 + zip / 3) / 2);
    }
  });

  it('2-minimal distortion by checking every level', () => {
    const depth = [2, 3, 1, 3];
    const generalize = ([race, birth, gender, zip]: string[], [a, b, c, d]: number[]) => {
      const [month, , year] = birth.split('/');
      return [a ? `level${a}` : race, [birth, `${month}/${year}`, year, '*'][b], c ? '*' : gender, zip.slice(0, [5, 4, 3, 0][d])].join('|');
    };
    const found: { levels: number[]; cost: number }[] = [];
    for (let a = 0; a <= 2; a++) for (let b = 0; b <= 3; b++) for (let c = 0; c <= 1; c++) for (let d = 0; d <= 3; d++) {
      const levels = [a, b, c, d];
      if (smallestClass(healthRows.map(row => generalize(row, levels))) >= 2) found.push({ levels, cost: levels.reduce((sum, l, i) => sum + l / depth[i], 0) / 4 });
    }
    found.sort((x, y) => x.cost - y.cost);
    expect(found[1].cost).toBeGreaterThan(found[0].cost);
    ['race', 'birth', 'gender', 'zip'].forEach((key, i) => accepts('a1-q3', key, found[0].levels[i]));
    accepts('a1-q3', 'distortion', found[0].cost);
    const minimal = found.filter(f => !found.some(g => g !== f && g.levels.every((l, i) => l <= f.levels[i])));
    expect(minimal.map(m => m.levels)).toEqual([[1, 2, 0, 1], [0, 3, 1, 0]]);
  });

  it('degree anonymization', () => {
    const degrees = [5, 4, 3, 3, 2, 1];
    accepts('a1-q4', 'cost2', cheapest(degrees, 2));
    accepts('a1-q4', 'cost3', cheapest(degrees, 3));
    expect([degrees, [5, 5, 3, 3, 2, 2], [5, 5, 5, 3, 3, 3]].map(isGraphic)).toEqual([true, true, true]);
    expect(isGraphic([4, 2, 2, 2, 1])).toBe(false);
  });
});

describe('Assignment 2', () => {
  it('local DP probabilities satisfy the budget', () => {
    accepts('a2-q7', 'keep', '4/103');
    accepts('a2-q7', 'change', '1/103');
    rejects('a2-q7', 'keep', '4/104');
    accepts('a2-q9', 'one', Math.exp(Math.log(4) / 2) / (Math.exp(Math.log(4) / 2) + 1));
    accepts('a2-q9', 'zero', '2/3');
    accepts('a2-q10', 'one', '1/2');
    accepts('a2-q10', 'zero', '4/5');
  });

  it('accepts the count estimate in every usual form', () => {
    accepts('a2-q8', 'estimate', '(3000-100000*(1-p)/99)/(p-(1-p)/99)');
    rejects('a2-q8', 'estimate', '3000/p');
    // With this many true holders, 3000 reports are expected
    const p = 0.6;
    const holders = (197000 + 100000 * p) / (100 * p - 1);
    expect(holders * p + ((100000 - holders) * (1 - p)) / 99).toBeCloseTo(3000, 6);
  });

  it('heavy hitter counts', () => {
    accepts('a2-q12', 'queries', 'k^g + g*2^(m/g)');
    rejects('a2-q12', 'size', 'g*k');
    accepts('a2-q15', 'queries', 'g*2^(m/g) + k^2 g(g-1)/2');
    accepts('a2-q15', 'reports', 'n/(g(g-1)/2)');
    expect(12 + 6 * 18).toBe(120);
    expect(2 ** 12 + 6 * 150 * 2 ** 18).toBe(235933696);
    expect(235933696).toBeLessThanOrEqual(2 ** 28);
  });
});

describe('slide questions', () => {
  it('RSA with HELLO', () => {
    [7, 4, 11, 11, 14].forEach((m, i) => {
      const signed = power(m, 53, 77);
      accepts('s7-conf', `c${i}`, power(m, 17, 77));
      accepts('s7-auth', `s${i}`, signed);
      accepts('s7-both', `b${i}`, power(signed, 37, 77));
      accepts('s8-hello', `m${i}`, power(power(m, 17, 77), 53, 77));
    });
    expect((17 * 53) % 60).toBe(1);
    accepts('s8-hello', 'd', 53);
    accepts('s8-hello', 'word', 'hello');
  });

  it('classical ciphers and the one-time pad', () => {
    const shift = (word: string, amount: (i: number) => number) => [...word].map((c, i) => String.fromCharCode(((c.charCodeAt(0) - 97 + amount(i) + 26) % 26) + 97)).join('');
    accepts('s7-caligula', 'plain', shift('dbmjhvmb', () => -1));
    accepts('s7-poly', 'cipher', shift('supercalifragilistic', i => [3, 1, 20][i % 3]));
    const pad = '10110101001011010101';
    accepts('s7-otp', 'cipher', [...'01101010100101010100'].map((bit, i) => (bit === pad[i] ? 0 : 1)).join(''));
    const option = (id: string) => { const q = findQuestion(id)!; return q.type === 'mc' ? q.choices.find(c => c.id === q.answer)!.text : ''; };
    expect(option('m2-m4')).toBe('`caligula`');
    expect(option('m4-m4')).toBe(`$${power(power(17, 7, 53), 5, 53)}$`);
  });

  it('number theory and Diffie–Hellman', () => {
    const coprimeCount = (n: number) => Array.from({ length: n - 1 }, (_, i) => i + 1).filter(x => ![...Array(x + 1).keys()].some(d => d > 1 && x % d === 0 && n % d === 0)).length;
    accepts('s8-phi', 'ten', coprimeCount(10));
    accepts('s8-phi', 'twentyOne', coprimeCount(21));
    accepts('s8-phi', 'euler', 5 ** 4 % 12);
    expect(100 * 4 + 36 * -11).toBe(4);
    accepts('s8-log', 'real', Math.log2(8589934592));
    for (const x of [6, 16]) { expect(power(2, x, 11)).toBe(9); accepts('s8-log', 'discrete', x); }
    accepts('s8-dh', 'A', power(17, 5, 53));
    accepts('s8-dh', 'B', power(17, 7, 53));
    accepts('s8-dh', 'shared', power(17, 35, 53));
  });

  it('regression and BMI', () => {
    const people = [[32, 95], [35, 135], [39, 107], [43, 130], [44, 170], [50, 90]];
    const cost = (k: number) => people.reduce((sum, [age, salary]) => sum + (salary - k * age) ** 2, 0);
    const [A, C] = [(cost(1) + cost(-1)) / 2 - cost(0), cost(0)];
    const B = (cost(1) - cost(-1)) / 2;
    accepts('s6-reg', 'A', A);
    accepts('s6-reg', 'B', B);
    accepts('s6-reg', 'C', C);
    const best = Number((fieldOf('s6-reg', 'k') as { answer: number }).answer);
    expect(Math.min(cost(best - 0.01), cost(best + 0.01))).toBeGreaterThan(cost(best));
    accepts('s6-frank', 'general', '(y-k*x)^2');
    accepts('s5-bmi', 'error1', '4*2*(4/eps)^2');
    accepts('s5-bmi', 'error2', '(2+2+4+4)/eps^2');
    accepts('s4-estimate', 'estimate', '(x+p-1)/(2p-1)');
    accepts('s2-pick', 'left', 0.56);
  });
});
