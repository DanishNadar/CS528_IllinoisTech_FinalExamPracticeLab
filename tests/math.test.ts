import { describe, expect, it } from 'vitest';
import type { WrittenQuestion } from '../src/types';
import { bankQuestions, exams } from '../src/content';
import { families, variation } from '../src/content/families';

// Independent checks: every answer is recomputed here by brute force or simulation,
// without using the number-theory or family code that produced it
type Values = Record<string, any>;

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const naivePow = (base: number, exponent: number, modulus: number) => range(1, exponent).reduce(x => (x * base) % modulus, 1 % modulus);
const commonDivisor = (a: number, b: number) => Math.max(...range(1, Math.min(a, b)).filter(x => a % x === 0 && b % x === 0));
const countCoprime = (n: number) => range(1, n).filter(x => commonDivisor(x, n) === 1).length;
const searchInverse = (a: number, n: number) => range(1, n).find(x => (a * x) % n === 1);
const near = (actual: number, expected: number) => expect(Math.abs(actual - expected)).toBeLessThan(1e-9 * Math.max(1, Math.abs(expected)));
const total = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const choose2 = (n: number) => range(1, n).flatMap(a => range(a + 1, n)).length;

// Golden-section search, so minimizers are not checked with the same closed formula
function minimize(f: (x: number) => number, low = -1000, high = 1000): number {
  const ratio = (Math.sqrt(5) - 1) / 2;
  for (let i = 0; i < 200; i++) {
    const [a, b] = [high - ratio * (high - low), low + ratio * (high - low)];
    if (f(a) < f(b)) high = b; else low = a;
  }
  return (low + high) / 2;
}
const nearMinimum = (actual: number, f: (x: number) => number) => expect(Math.abs(actual - minimize(f))).toBeLessThan(1e-4);

function rsaCore(p: Values, v: Values) {
  const N = p.p * p.q;
  const phi = countCoprime(N);
  const d = searchInverse(p.e, phi)!;
  if ('N' in v) expect(v.N).toBe(N);
  if ('phi' in v) expect(v.phi).toBe(phi);
  if ('d' in v) expect(v.d).toBe(d);
  const C = naivePow(p.M, p.e, N);
  expect(naivePow(C, d, N)).toBe(p.M);
  return { N, phi, d, C };
}

const truth: Record<string, string> = { AND: '0001', OR: '0111', XOR: '0110', NAND: '1110', NOR: '1000', XNOR: '1001' };
const gate = (name: string, a: number, b: number) => Number(truth[name][2 * a + b]);
const pad = (x: number, n: number) => x.toString(2).padStart(n, '0');
const xorText = (a: string, b: string) => [...a].map((c, i) => (c === b[i] ? '0' : '1')).join('');
const andText = (a: string, b: string) => [...a].map((c, i) => (c === '1' && b[i] === '1' ? '1' : '0')).join('');
const row = (a: number, x: string, b: number, y: string, out: number, z: string) => `$E_{k^{${a}}_{${x}}}(E_{k^{${b}}_{${y}}}(k^{${out}}_{${z}}))$`;
const shift = (word: string, by: number) => [...word].map(c => String.fromCharCode(((c.charCodeAt(0) - 97 + by) % 26) + 97)).join('');

const checks: Record<string, (p: Values, v: Values) => void> = {
  rsaBreak(p, v) { rsaCore(p, v); expect([v.p, v.q].sort()).toEqual([p.p, p.q].sort()); expect(v.M).toBe(p.M); },
  rsaKeygen(p, v) { const { C, d } = rsaCore(p, v); expect([v.g, v.C, v.base, v.exponent]).toEqual([1, C, C, d]); },
  rsaFromPhi(p, v) { const { C } = rsaCore(p, v); expect([v.sum, v.C]).toEqual([p.p + p.q, C]); expect(v.p * v.q).toBe(p.p * p.q); },
  rsaMissingPrime(p, v) { rsaCore(p, v); expect([v.q, v.g, v.M]).toEqual([p.q, 1, p.M]); },
  rsaAudit(p, v) {
    const { N, phi, d } = rsaCore(p, v);
    const claimed = searchInverse(p.e, N)!;
    expect(v.check).toBe((p.e * claimed) % phi);
    expect(v.check).not.toBe(1);
    expect(v.valid).toMatch(/^No/);
    // The claimed exponent must fail for at least one message, otherwise the verdict would be wrong
    expect(range(1, N - 1).some(m => naivePow(naivePow(m, p.e, N), claimed, N) !== m)).toBe(true);
    expect(v.gcd).toBe(commonDivisor(p.badE, phi));
    expect(v.gcd).toBeGreaterThan(1);
    expect([v.d, v.M]).toEqual([d, p.M]);
  },
  rsaConfAuth(p, v) {
    const N = p.p * p.q;
    const phi = countCoprime(N);
    expect([v.dA, v.dB]).toEqual([searchInverse(p.eA, phi), searchInverse(p.eB, phi)]);
    expect(v.S).toBe(naivePow(p.M, v.dA, N));
    expect(v.C).toBe(naivePow(v.S, p.eB, N));
    expect(naivePow(naivePow(v.C, v.dB, N), p.eA, N)).toBe(p.M);
    expect([v.auth, v.conf]).toEqual(["Alice's private key", "Bob's public key"]);
  },
  rsaChooseE(p, v) {
    const { phi } = rsaCore(p, v);
    const candidates = [p.e, ...p.badE];
    for (const c of candidates) expect(v[`g${c}`]).toBe(commonDivisor(c, phi));
    expect(candidates.filter(c => commonDivisor(c, phi) === 1).map(String)).toEqual([v.e]);
    expect(v.M).toBe(p.M);
  },
  modularTools(p, v) {
    expect([v.gcd, v.inv]).toEqual([commonDivisor(p.a, p.n), searchInverse(p.a, p.n)]);
    expect([v.s2, v.s4, v.s8, v.result]).toEqual([2, 4, 8, p.exponent].map(k => naivePow(p.base, k, p.modulus)));
  },
  eulerPower(p, v) {
    const n = p.p * p.q;
    expect([v.g, v.phi, v.reduced]).toEqual([commonDivisor(p.a, n), countCoprime(n), p.E % countCoprime(n)]);
    expect([v.result, v.inv]).toEqual([naivePow(p.a, p.E, n), searchInverse(p.a, n)]);
  },
  dhShared(p, v) { expect([v.KA, v.KB, v.S]).toEqual([naivePow(p.g, p.a, p.p), naivePow(p.g, p.b, p.p), naivePow(p.g, p.a * p.b, p.p)]); },
  dhMissing(p, v) {
    expect(v.a).toBe(range(1, p.p).find(x => naivePow(p.g, x, p.p) === naivePow(p.g, p.a, p.p)));
    expect([v.KB, v.S]).toEqual([naivePow(p.g, p.b, p.p), naivePow(p.g, p.a * p.b, p.p)]);
  },
  dhKnows(p, v) { expect([v.KB, v.S, v.product]).toEqual([naivePow(p.g, p.b, p.p), naivePow(p.g, p.a * p.b, p.p), naivePow(p.g, p.a + p.b, p.p)]); },
  otpFeistel(p, v) {
    const [m1, m2, k] = [p.m1, p.m2, p.key].map(x => pad(x, 8));
    const [L, R, k1, k2] = [p.L, p.R, p.k1, p.k2].map(x => pad(x, 4));
    expect(v.c1).toBe(xorText(m1, k));
    expect(v.reuse).toBe(xorText(xorText(m1, k), xorText(m2, k)));
    const first = [xorText(andText(L, k1), R), L];
    const second = [xorText(andText(first[0], k2), first[1]), first[0]];
    expect([v.f1, v.r1, v.r2]).toEqual([andText(L, k1), first.join(''), second.join('')]);
  },
  shiftCiphers(p, v) {
    expect([v.shift, v.key, v.count]).toEqual([shift(p.word, p.shift), p.knownShift, 26 ** p.keyword.length]);
    expect(v.poly).toBe([...p.word].map((c, i) => shift(c, p.keyword.charCodeAt(i % p.keyword.length) - 96)).join(''));
  },
  hashCosts(p, v) { expect([v.collision, v.preimage, v.average, v.bits]).toEqual([p.k / 2, p.k, p.n - p.k, p.target * 2]); },
  otProtocol(p, v) { expect([v.real, v.fake, v.ct, v.value]).toEqual([`$pk_${p.c}$`, `$pk_${1 - p.c}$`, `$ct_${p.c}$`, [p.b0, p.b1][p.c]]); },
  garbledGate(p, v) {
    const out = gate(p.gate, p.a, p.b);
    expect([v.column, v.zeros, v.bit]).toEqual([truth[p.gate], [...truth[p.gate]].filter(c => c === '0').length, out]);
    expect([v.row, v.label]).toEqual([row(p.a, 'x', p.b, 'y', out, 'z'), `$k^{${out}}_{z}$`]);
  },
  garbledChain(p, v) {
    const w = gate(p.g1, p.a, p.b);
    const z = gate(p.g2, w, p.c);
    expect([v.w, v.z, v.row1, v.row2]).toEqual([w, z, row(p.a, 'a', p.b, 'b', w, 'w'), row(w, 'w', p.c, 'c', z, 'z')]);
    expect([v.rows, v.labels, v.ots]).toEqual([2 * 4, 5 * 2, 1]);
  },
  secureCompare(p, v) {
    const [high, low] = [p.X >> 1, p.X & 1];
    const [yHigh, yLow] = [p.Y >> 1, p.Y & 1];
    expect([v.high, v.equal, v.low, v.out]).toEqual([high > yHigh, high === yHigh, low > yLow, p.X > p.Y].map(Number));
    expect(v.count).toBe(range(0, 3).flatMap(x => range(0, 3).filter(y => x > y)).length);
  },
  compareMissing(p, v) {
    expect([v.first, v.second, v.tie]).toEqual([Number(p.X1 > p.Y1), Number(p.X2 > p.Y2), 0]);
    expect([v.rows, v.enc, v.ots]).toEqual([16, p.m * 4, p.bobBits]);
    expect(v.missing).toContain('neg');
  },
  garbledCost(p, v) { expect([v.enc, v.allOts, v.bobOts, v.copies]).toEqual([p.m * 4, p.aliceBits + p.bobBits, p.bobBits, p.m * 4 * p.copies]); },
  simulation(p, v) { near(v.match, 1 / 2 ** p.bits); expect([v.correct, v.secure]).toEqual(['Yes', 'No']); },
  linReg(p, v) {
    const cost = (k: number) => total(p.points.map(([x, y]: number[]) => (y - k * x) ** 2));
    for (const k of [-1, 0, 2.5]) near(v.A * k * k + v.B * k + v.C, cost(k));
    const [x, y] = p.points[0];
    for (const k of [-1, 0, 2.5]) near(v.a1 * k * k + v.b1 * k + v.c1, (y - k * x) ** 2);
    nearMinimum(v.k, cost);
  },
  linRegPerturb(p, v) {
    const [n2, n1, n0] = p.noise;
    nearMinimum(v.clean, k => p.A * k * k + p.B * k + p.C);
    nearMinimum(v.noisy, k => (p.A + n2) * k * k + (p.B + n1) * k + p.C + n0);
    expect([v.a, v.b, v.c]).toEqual([p.A + n2, p.B + n1, p.C + n0]);
  },
  fmSensitivity(p, v) {
    const grid = range(-10, 10).map(i => i / 10);
    const points = grid.flatMap(s => grid.map(t => [s * p.a, t * p.b]));
    const largest = (f: (x: number, y: number) => number) => Math.max(...points.map(([x, y]) => Math.abs(f(x, y))));
    near(v.x2, largest(x => x * x));
    near(v.xy, largest((x, y) => 2 * x * y));
    near(v.y2, largest((_, y) => y * y));
    near(v.delta, 2 * (v.x2 + v.xy + v.y2));
    near(v.scale * p.eps, v.delta);
    near(v.half * (p.eps / 2), v.delta);
  },
  logisticTaylor(p, v) {
    // Numerical derivatives of the exact cost at zero
    const cost = (z: number) => Math.log(1 + Math.exp(z)) - p.y * z;
    const h = 1e-3;
    expect(v.linear).toBeCloseTo((cost(h) - cost(-h)) / (2 * h), 5);
    expect(v.quad).toBeCloseTo((cost(h) - 2 * cost(0) + cost(-h)) / (h * h) / 2, 5);
    near(v.value, Math.log(2) + v.linear * p.z + v.quad * p.z ** 2);
    const objective = (w: number) => total(p.points.map(([x, y]: number[]) => Math.log(2) + (0.5 - y) * x * w + (x * w) ** 2 / 8));
    near(v.Q + v.L, objective(1) - objective(0));
    nearMinimum(v.w, objective);
  },
  unboundedReg(p, v) {
    const regularized = (lambda: number) => (w: number) => (lambda - p.a) * w * w + p.b * w + p.c;
    const bounded = (lambda: number) => Math.min(regularized(lambda)(1e6), regularized(lambda)(-1e6)) > 1e6;
    expect(v.exists).toMatch(/^No/);
    expect(v.lambda).toBe(range(0, 50).find(bounded));
    nearMinimum(v.w, regularized(p.lambda));
    expect(v.coefficient).toBe(p.lambda - p.a);
  },
  laplace(p, v) {
    expect([v.addRemove, v.replace]).toEqual([Math.max(p.low, p.high), p.high - p.low]);
    near(v.scale * p.eps, v.replace);
    near(v.variance, 2 * v.scale ** 2);
    near(Math.log(v.tail), -p.t);
  },
  rr(p, v) {
    near(Math.exp(v.eps), p.p / (1 - p.p));
    near(v.pi * p.p + (1 - v.pi) * (1 - p.p), p.yes / p.n);
    near(v.count, v.pi * p.n);
    near(v.variance, (p.truth * (1 - p.truth)) / p.n + (1 / (16 * (p.p - 0.5) ** 2) - 0.25) / p.n);
  },
  expMech(p, v) {
    const eps = 2 * Math.log(p.base);
    const weights = p.counts.map((c: number) => Math.exp((eps * c) / 2));
    const sorted = [...weights].sort((a, b) => b - a);
    near(v.ratio, sorted[0] / sorted[1]);
    near(v.top, sorted[0] / total(weights));
    near(v.last, sorted[3] / total(weights));
    expect(new Set(p.counts).size).toBe(4);
  },
  bmi(p, v) {
    const queries = p.groups * 2;
    const perQuery = p.eps / queries;
    near(v.scale1, 1 / perQuery);
    near(v.total1, total(range(1, queries).map(() => 2 / perQuery ** 2)));
    near(v.scale2, 1 / p.eps);
    near(v.total2, total(range(1, p.groups).map(() => 2 / p.eps ** 2 + (2 + 2) / p.eps ** 2)));
    near(v.ratio * v.total2, v.total1);
  },
  composition(p, v) {
    near(v.seq, p.e1 + p.e2 + p.e3);
    near(v.par, [p.e1, p.e2, p.e3].sort()[2]);
    near(v.mixed, Math.max(p.e1 + p.e2, p.e1 + p.e3));
    near(v.post, p.e1);
    near(v.stability, p.s * p.e2);
  },
  grr(p, v) {
    near(v.p + (p.d - 1) * v.q, 1);
    near(v.p / v.q, p.a);
    near(v.change, 1 - v.p);
    near(v.estimate * v.p + (p.n - v.estimate) * v.q, p.count);
    // Unary encodings: the worst-case likelihood ratio over the two differing bits must equal e^eps
    near((v.rappor / (1 - v.rappor)) ** 2, p.a);
    near((v.oue1 / (1 - v.oue0)) * (v.oue0 / (1 - v.oue1)), p.a);
  },
  heavyHitter(p, v) {
    const pairs = choose2(p.g);
    expect(v.s * p.g).toBe(p.m);
    expect([v.first, v.candidates, v.pairs]).toEqual([p.g * 2 ** v.s, p.k ** p.g, pairs]);
    expect(v.pairQueries).toBe(p.g * 2 ** v.s + pairs * p.k * p.k);
    near(v.reports * pairs, p.n);
  },
  kAnon(p, v) {
    const zips = ['02138', '02139', '02141', '02142'].slice(0, p.zipCount);
    const rows: string[][] = p.races.flatMap((race: string) => zips.map(zip => [race, zip]));
    const smallest = ([a, b]: number[]) => {
      const names = rows.map(([race, zip]) => `${a === 0 ? race : 'any'}/${b === 0 ? zip : b === 1 ? zip.slice(0, 4) : ''}`);
      return Math.min(...names.map(n => names.filter(x => x === n).length));
    };
    expect([v.k1, v.k2]).toEqual([smallest(p.first), smallest(p.second)]);
    const cells = ([a, b]: number[]) => 1 - total(rows.flatMap(() => [a / 2, b / 3])) / (rows.length * 2);
    near(v.prec1, cells(p.first));
    near(v.prec2, cells(p.second));
    expect(v.more).toBe(`GT[${cells(p.first) > cells(p.second) ? p.first : p.second}]`);
    const below = range(0, p.first[0]).flatMap(a => range(0, p.first[1]).map(b => [a, b])).filter(x => String(x) !== String(p.first));
    expect(v.minimal).toBe(smallest(p.first) >= 2 && below.every(x => smallest(x) < 2) ? 'Yes' : 'No');
  },
  degreeAnon(p, v) {
    const n = p.degrees.length;
    const top = p.degrees[0];
    let best = Infinity;
    let winners: string[] = [];
    // Tries every sequence of target degrees between d and the maximum
    const search = (i: number, built: number[]) => {
      if (i === n) {
        if (built.some(x => built.filter(y => y === x).length < p.k)) return;
        const cost = total(built) - total(p.degrees);
        const name = [...built].sort((a, b) => b - a).join(',');
        if (cost < best) { best = cost; winners = [name]; } else if (cost === best && !winners.includes(name)) winners.push(name);
        return;
      }
      for (let x = p.degrees[i]; x <= top; x++) search(i + 1, [...built, x]);
    };
    search(0, []);
    expect(v.cost).toBe(best);
    expect(winners).toEqual([v.sequence]);
    expect(v.group).toBe(total(p.degrees.slice(0, p.k).map((d: number) => top - d)));
    expect(v.ok).toBe(graphical(v.sequence.split(',').map(Number)) ? 'Yes' : 'No');
  },
};

// Havel–Hakimi, a different test from the Erdős–Gallai condition used in the app
function graphical(degrees: number[]): boolean {
  const rest = [...degrees].sort((a, b) => b - a);
  while (rest.length && rest[0] > 0) {
    const d = rest.shift()!;
    if (d > rest.length) return false;
    for (let i = 0; i < d; i++) if (--rest[i] < 0) return false;
    rest.sort((a, b) => b - a);
  }
  return true;
}

function verify(question: WrittenQuestion) {
  const values = Object.fromEntries(question.parts.flatMap(p => p.fields).map(f => [f.key, 'answer' in f ? f.answer : null]));
  checks[question.family!](question.params as Values, values);
}

describe('independent recomputation', () => {
  it('has a check for every family', () => {
    expect(Object.keys(checks).sort()).toEqual(families.map(f => f.id).sort());
  });
  it.each(families.map(f => [f.id]))('%s is right for 60 random variations', id => {
    for (let seed = 1; seed <= 60; seed++) verify(variation(id, seed * 104729));
  });
  const fixed = [...exams.flatMap(e => e.questions), ...bankQuestions].filter((q): q is WrittenQuestion => q.type === 'written' && !!q.family);
  it.each(fixed.map(q => [q.id, q] as const))('%s is right with its fixed numbers', (_, question) => verify(question));
});

describe('values quoted in the course materials', () => {
  const answerOf = (id: string, key: string) => {
    const question = [...exams.flatMap(e => e.questions), ...bankQuestions].find(q => q.id === id) as WrittenQuestion;
    const field = question.parts.flatMap(p => p.fields).find(f => f.key === key)!;
    return 'answer' in field ? field.answer : null;
  };
  it.each([
    ['a3-w1', 'phi', 24], ['a3-w1', 'd', 5], ['a3-w1', 'M', 9],
    ['b-lec-rsa', 'phi', 60], ['b-lec-rsa', 'd', 53], ['b-lec-rsa', 'C', 28],
    ['b-lec-both', 'S', 9], ['b-lec-both', 'C', 37], ['b-lec-both', 'dB', 13],
    ['b-lec-dh', 'KA', 40], ['b-lec-dh', 'KB', 6], ['b-lec-dh', 'S', 38],
    ['b-lec-reg', 'A', 10055], ['b-lec-reg', 'B', -59016], ['b-lec-reg', 'C', 92599],
    ['b-lec-noisy', 'noisy', 2], ['b-lec-sens', 'delta', 8],
    ['b-lec-bmi', 'total1', 128], ['b-lec-bmi', 'total2', 12],
  ])('%s %s = %d', (id, key, expected) => expect(answerOf(id, key)).toBe(expected));
  it('matches the Assignment 2 fractions', () => {
    near(answerOf('b-lec-grr', 'p') as number, 4 / 103);
    near(answerOf('b-lec-grr', 'q') as number, 1 / 103);
    near(answerOf('b-lec-grr', 'change') as number, 99 / 103);
    near(answerOf('b-lec-grr', 'estimate') as number, 209000 / 3);
  });
});
