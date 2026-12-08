import { expr, fmt, int, num, part, pick, r, self, signed, step } from '../author';
import { defineFamily, drawUntil } from './family';

type Point = [x: number, y: number];
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
// Renders a x^2 + b x + c with tidy signs
const quadratic = (a: number, b: number, c: number, v: string) => `${fmt(a, 10)}${v}^2 ${signed(b)}${v} ${signed(c)}`;

function regression(points: Point[]) {
  return { A: sum(points.map(([x]) => x * x)), B: -2 * sum(points.map(([x, y]) => x * y)), C: sum(points.map(([, y]) => y * y)) };
}

const pointTable = (points: Point[], xName: string, yName: string) =>
  `| Person | ${xName} | ${yName} |\n|---|---|---|\n${points.map(([x, y], i) => `| ${i + 1} | ${x} | ${y} |`).join('\n')}`;

function randomPoints(rng: { int(a: number, b: number): number }, count: number): Point[] {
  return Array.from({ length: count }, () => [rng.int(1, 5), rng.int(1, 9)] as Point);
}

export const linReg = defineFamily<{ points: Point[]; xName: string; yName: string }>({
  id: 'linReg', name: 'Linear regression as a polynomial objective', topic: 'dpml', refs: 'ch6:33-36,44-49',
  make({ points, xName, yName }) {
    const { A, B, C } = regression(points);
    const [x1, y1] = points[0];
    const best = -B / (2 * A);
    return {
      prompt: `Fit $y=kx$ (no intercept) by minimizing the sum of squared costs $\\sum_i(y_i-kx_i)^2$, where $x$ is ${xName} and $y$ is ${yName}.\n\n${pointTable(points, `$x$ (${xName})`, `$y$ (${yName})`)}`,
      parts: [
        part('Expand the cost of person 1 as $\\alpha k^2+\\beta k+\\gamma$.', int('a1', r`$\alpha$`, x1 * x1, 1), int('b1', r`$\beta$`, -2 * x1 * y1, 1), int('c1', r`$\gamma$`, y1 * y1, 1)),
        part('Sum over everyone to get the objective $Ak^2+Bk+C$.', int('A', '$A$', A, 2), int('B', '$B$', B, 2), int('C', '$C$', C, 2)),
        part('Differentiate the objective with respect to $k$. Enter an expression in $k$.', expr('derivative', "$f'(k)$", `${2 * A}*k-${-B}`, ['k'], 2)),
        part('Find the slope that minimizes the objective.', num('k', '$k^*$', best, 3)),
      ],
      formula: r`$(y-kx)^2=x^2k^2-2xy\,k+y^2,\qquad k^*=-\dfrac{B}{2A}=\dfrac{\sum x_iy_i}{\sum x_i^2}$`,
      hint: 'Expand one square, then add the matching coefficients across people.',
      steps: [
        step('One record', r`$(${y1}-${x1}k)^2=${quadratic(x1 * x1, -2 * x1 * y1, y1 * y1, 'k')}$`),
        step('Every record', `| Person | $x^2$ | $-2xy$ | $y^2$ |\n|---|---|---|---|\n${points.map(([x, y], i) => `| ${i + 1} | ${x * x} | ${-2 * x * y} | ${y * y} |`).join('\n')}\n| **Sum** | **${A}** | **${B}** | **${C}** |`),
        step('Objective', r`$$f(k)=${quadratic(A, B, C, 'k')}$$`),
        step('Minimize', r`$f'(k)=${2 * A}k ${signed(B)}=0$ gives $$k^*=\frac{${-B}}{${2 * A}}\approx${fmt(best)}$$ Since $A=${A}>0$, the parabola opens upward and this is the minimum.`),
      ],
      mistakes: ['Dropping the minus sign or the factor 2 in $-2xy$.', 'Using $C$ when finding $k^*$. The constant shifts the curve up or down but does not move the minimum.', r`Averaging the ratios $y_i/x_i$. That is not the least-squares slope.`],
      transfer: r`If one person is removed, subtract that person's three coefficients from $A$, $B$ and $C$. This is also how you see one person's influence on the objective.`,
    };
  },
  random(rng) {
    const points = drawUntil(rng, g => randomPoints(g, 3), p => new Set(p.map(String)).size === 3 && new Set(p.map(q => q[0])).size > 1);
    const [xName, yName] = rng.pick([['years of service', 'bonus'], ['hours', 'score'], ['age group', 'cost'], ['rooms', 'price']]);
    return { points, xName, yName };
  },
});

export const linRegPerturb = defineFamily<{ A: number; B: number; C: number; noise: [number, number, number] }>({
  id: 'linRegPerturb', name: 'Objective perturbation for linear regression', topic: 'dpml', refs: 'ch6:43,50-62',
  make({ A, B, C, noise }) {
    const [n2, n1, n0] = noise;
    const [a, b, c] = [A + n2, B + n1, C + n0];
    const clean = -B / (2 * A);
    const noisy = -b / (2 * a);
    const effects = ['The noise scale grows, so utility drops and privacy is stronger', 'The noise scale shrinks, so utility improves', 'Nothing changes, because the minimizer is post-processing', 'Only the constant term needs more noise'];
    return {
      prompt: r`A private regression has the exact objective $f(k)=${quadratic(A, B, C, 'k')}$. The functional mechanism adds Laplace noise to its coefficients. One run draws noise $${n2}$ for the $k^2$ coefficient, $${n1}$ for the $k$ coefficient and $${n0}$ for the constant.`,
      parts: [
        part('Find the non-private minimizer.', num('clean', '$k^*$', clean, 3)),
        part('Write the coefficients of the noisy objective.', num('a', '$k^2$', a, 2), num('b', '$k$', b, 2), num('c', 'constant', c, 1)),
        part('Find the released minimizer.', num('noisy', r`$\bar k$`, noisy, 4)),
        part(r`The analyst lowers $\varepsilon$. What happens?`, pick('effect', 'Effect', effects, effects[0], 2)),
      ],
      formula: r`$\bar f(k)=(A+\eta_2)k^2+(B+\eta_1)k+(C+\eta_0),\qquad \bar k=-\dfrac{B+\eta_1}{2(A+\eta_2)}$`,
      hint: 'Add each noise value to its own coefficient, then minimize the new parabola.',
      steps: [
        step('Without noise', r`$k^*=\dfrac{${-B}}{2\cdot${A}}=${fmt(clean)}$.`),
        step('Perturb the coefficients', r`- $k^2$: $${A} ${signed(n2)}=${a}$
- $k$: $${B} ${signed(n1)}=${b}$
- constant: $${C} ${signed(n0)}=${c}$`),
        step('Minimize the noisy objective', r`$\bar f(k)=${quadratic(a, b, c, 'k')}$ with $${a}>0$, so $$\bar k=\frac{${-b}}{2\cdot${a}}\approx${fmt(noisy)}$$`),
        step('Privacy level', r`The Laplace scale is $\Delta/\varepsilon$. A smaller $\varepsilon$ means a larger scale, more distortion and stronger privacy.`),
      ],
      mistakes: ['Adding noise to $k^*$ itself. That is **output** perturbation.', 'Losing the sign of $B$ when adding noise.', 'Letting the constant noise change the minimizer.'],
      transfer: r`If the noisy $k^2$ coefficient is zero or negative, there is no minimum. Regularize first, then minimize.`,
    };
  },
  random(rng) {
    return drawUntil(rng, g => ({ A: g.int(5, 20), B: -2 * g.int(10, 40), C: g.int(40, 120), noise: [g.int(-4, 6), g.int(-9, 9), g.int(-9, 9)] as [number, number, number] }),
      q => q.noise.every(x => x !== 0) && q.B * q.B < 4 * q.A * q.C && q.A + q.noise[0] > 1 && Math.abs(q.B / q.A - (q.B + q.noise[1]) / (q.A + q.noise[0])) > 0.1);
  },
});

export const fmSensitivity = defineFamily<{ a: number; b: number; eps: number }>({
  id: 'fmSensitivity', name: 'Sensitivity of regression coefficients', topic: 'dpml', refs: 'ch6:52-61',
  make({ a, b, eps }) {
    const perRecord = a * a + 2 * a * b + b * b;
    const delta = 2 * perRecord;
    return {
      prompt: r`For one-feature regression, each record contributes $(x^2,\ -2xy,\ y^2)$ to the objective's coefficients. The data satisfy $|x|\le${a}$ and $|y|\le${b}$. Neighboring databases differ by **replacing one record**, and the mechanism uses the lecture's bound $\Delta=2\,[\max|x^2|+\max|2xy|+\max|y^2|]$.`,
      parts: [
        part('Bound each coefficient of a single record in absolute value.', num('x2', r`$\max|x^2|$`, a * a, 2), num('xy', r`$\max|2xy|$`, 2 * a * b, 2), num('y2', r`$\max|y^2|$`, b * b, 2)),
        part('Compute the sensitivity bound.', num('delta', r`$\Delta$`, delta, 3)),
        part(r`Find the Laplace scale for $\varepsilon=${eps}$.`, num('scale', 'scale', delta / eps, 3)),
        part(r`Find the scale after $\varepsilon$ is cut in half.`, num('half', 'new scale', (2 * delta) / eps, 2)),
      ],
      formula: r`$\Delta=2\left[\max|x^2|+\max|2xy|+\max|y^2|\right]$, $\text{scale}=\Delta/\varepsilon$`,
      hint: 'Replacing a record removes one contribution and adds another, which is where the factor 2 comes from.',
      steps: [
        step('Single-record bounds', r`- $\max|x^2|=${a}^2=${fmt(a * a)}$
- $\max|2xy|=2\cdot${a}\cdot${b}=${fmt(2 * a * b)}$
- $\max|y^2|=${b}^2=${fmt(b * b)}$`),
        step('Sensitivity', r`$$\Delta=2(${fmt(a * a)}+${fmt(2 * a * b)}+${fmt(b * b)})=${fmt(delta)}$$`),
        step('Noise scale', r`$\Delta/\varepsilon=${fmt(delta)}/${eps}=${fmt(delta / eps)}$.`),
        step(r`Halve $\varepsilon$`, r`$\varepsilon=${eps / 2}$ gives scale $${fmt((2 * delta) / eps)}$, which is twice as large.`),
      ],
      mistakes: ['Keeping the minus sign in $-2xy$. Sensitivity uses absolute values.', 'Forgetting the factor 2 for replace-one neighbors.', r`Using the raw data range when the data were rescaled to $[-1,1]$.`],
      transfer: r`With both attributes rescaled to $[-1,1]$ the bound is $2(1+2+1)=8$, as in the lecture. Under add/remove adjacency the per-record bound is not doubled.`,
      note: r`$\Delta$ is the lecture's safe upper bound. The exact $L_1$ sensitivity can be smaller because the three coefficients cannot all move by their maximum in opposite directions. A larger bound still gives valid privacy.`,
    };
  },
  random: rng => drawUntil(rng, g => ({ a: g.pick([1, 2, 3, 4, 0.5]), b: g.pick([1, 2, 3, 5, 0.5]), eps: g.pick([0.2, 0.4, 0.5, 1, 2]) }), q => q.a !== 1 || q.b !== 1 || q.eps !== 1),
});

export const logisticTaylor = defineFamily<{ z: number; y: 0 | 1; points: [number, 0 | 1][] }>({
  id: 'logisticTaylor', name: 'Truncated Taylor objective for logistic regression', topic: 'dpml', refs: 'ch6:64-69',
  make({ z, y, points }) {
    const linear = 0.5 - y;
    const value = Math.LN2 + linear * z + (z * z) / 8;
    const Q = sum(points.map(([x]) => x * x)) / 8;
    const L = sum(points.map(([x, label]) => (0.5 - label) * x));
    const best = -L / (2 * Q);
    return {
      prompt: r`The logistic cost of one record is $\log(1+e^{z})-yz$ with $z=x\omega$ and $y\in\{0,1\}$. Use the lecture's second-order Taylor expansion around $z=0$ (natural log).

${`| Record | $x$ | $y$ |\n|---|---|---|\n${points.map(([x, label], i) => `| ${i + 1} | ${x} | ${label} |`).join('\n')}`}`,
      parts: [
        part(r`For a record with $y=${y}$, give the coefficient of $z$.`, num('linear', 'coefficient of $z$', linear, 2)),
        part('Give the coefficient of $z^2$.', num('quad', 'coefficient of $z^2$', 1 / 8, 2)),
        part(r`Approximate the cost at $z=${z}$, $y=${y}$.`, num('value', 'approximate cost', value, 3)),
        part(r`For the data in the table, write the truncated objective as $Q\omega^2+L\omega+\text{const}$.`, num('Q', '$Q$', Q, 2), num('L', '$L$', L, 2)),
        part('Find the minimizer of the truncated objective.', num('w', r`$\omega^*$`, best, 3)),
      ],
      formula: r`$\log(1+e^z)-yz\ \approx\ \ln 2+\left(\tfrac12-y\right)z+\tfrac18z^2$`,
      hint: r`The label appears only in the linear term.`,
      steps: [
        step('Taylor coefficients', r`For $g(z)=\log(1+e^z)$: $g(0)=\ln2$, $g'(0)=\tfrac12$, $g''(0)=\tfrac14$. The second-order term is $\tfrac{1/4}{2!}z^2=\tfrac18z^2$. Subtracting $yz$ gives the linear coefficient $\tfrac12-${y}=${linear}$.`),
        step('Evaluate', r`$\ln2+(${linear})(${z})+\tfrac18(${z})^2=0.6931 ${signed(Number((linear * z).toFixed(4)))} ${signed(Number(((z * z) / 8).toFixed(4)))}\approx${fmt(value)}$. The exact cost is $${fmt(Math.log(1 + Math.exp(z)) - y * z)}$.`),
        step('Dataset coefficients', r`$$Q=\tfrac18\sum x_i^2=\tfrac18\cdot${sum(points.map(([x]) => x * x))}=${fmt(Q)}$$ $$L=\sum\left(\tfrac12-y_i\right)x_i=${points.map(([x, label]) => `(${0.5 - label})(${x})`).join('+')}=${fmt(L)}$$`),
        step('Minimize', r`$\omega^*=-\dfrac{L}{2Q}=-\dfrac{${fmt(L)}}{${fmt(2 * Q)}}\approx${fmt(best)}$.`),
      ],
      mistakes: [r`Using $\tfrac14$ for the quadratic coefficient. Divide the second derivative by $2!$.`, 'Attaching $y$ to the quadratic term.', 'Using log base 10 or base 2 instead of the natural log.'],
      transfer: 'To make this private, add Laplace noise to the coefficients of the truncated polynomial and minimize the result.',
    };
  },
  random(rng) {
    return drawUntil(rng, g => ({
      z: g.pick([-2, -1, -0.5, 0.5, 1, 2]), y: g.int(0, 1) as 0 | 1,
      points: Array.from({ length: 3 }, () => [g.pick([-2, -1, 1, 2, 3, 4]), g.int(0, 1)] as [number, 0 | 1]),
    }), q => Math.abs(sum(q.points.map(([x, label]) => (0.5 - label) * x))) >= 0.5 && new Set(q.points.map(p => p[1])).size === 2);
  },
});

export const unboundedReg = defineFamily<{ a: number; b: number; c: number; lambda: number }>({
  id: 'unboundedReg', name: 'Unbounded noisy objective and regularization', topic: 'dpml', refs: 'ch6:70-77',
  make({ a, b, c, lambda }) {
    const smallest = a + 1;
    const coefficient = lambda - a;
    const best = -b / (2 * coefficient);
    const bounded = ['No, it decreases without limit', 'Yes, at the vertex of the parabola', 'Yes, at $\\omega=0$', 'It depends on the constant term'];
    return {
      prompt: r`After noise is added, a private objective becomes $\bar f(\omega)=${quadratic(-a, b, c, r`\omega`)}$. The analyst then adds a regularization term $\lambda\omega^2$, where $\lambda$ is a fixed constant chosen without looking at the private data.`,
      parts: [
        part(r`Does $\bar f$ have a minimum before regularization?`, pick('exists', 'Minimum', bounded, bounded[0], 3)),
        part(r`What is the smallest **integer** $\lambda$ that gives a unique minimum?`, int('lambda', r`$\lambda$`, smallest, 3)),
        part(r`With $\lambda=${lambda}$, what is the coefficient of $\omega^2$?`, num('coefficient', r`coefficient of $\omega^2$`, coefficient, 2)),
        part(r`With $\lambda=${lambda}$, find the minimizer.`, num('w', r`$\omega^*$`, best, 4)),
        part('Explain why this fix does not use extra privacy budget.', self('why', 'Explanation', r`The regularizer is applied to the noisy objective, which is already differentially private, and $\lambda$ does not depend on the private data. Any such computation is post-processing, so the same $\varepsilon$ still holds.`, [['Names post-processing (it works only on the private noisy output)', 1], [r`Says that the data are not accessed again, or that $\lambda$ is independent of the data`, 1]])),
      ],
      formula: r`$a\omega^2+b\omega+c$ has a unique minimum only when $a>0$, at $\omega^*=-\dfrac{b}{2a}$`,
      hint: 'Check the sign of the quadratic coefficient first.',
      steps: [
        step('Before regularization', r`The coefficient $-${a}$ is negative, so the parabola opens downward and $\bar f\to-\infty$. The vertex is a **maximum**.`),
        step('Smallest integer', r`We need $\lambda-${a}>0$, so $\lambda>${a}$ and the smallest integer is $${smallest}$. With $\lambda=${a}$ the objective is linear and still has no minimum.`),
        step('Regularized objective', r`$$${quadratic(coefficient, b, c, r`\omega`)}$$`),
        step('Minimize', r`$\omega^*=-\dfrac{${b}}{2\cdot${coefficient}}=${fmt(best)}$.`),
        step('Privacy', r`Only the already-private noisy coefficients are used, so this is post-processing.`),
      ],
      mistakes: [r`Using $-b/(2a)$ without checking the sign of $a$. With $a<0$ it finds the maximum.`, r`Choosing $\lambda=${a}$, which leaves a linear objective.`],
      transfer: 'In several dimensions the condition becomes: the quadratic matrix must be positive definite. Adding $\\lambda I$ raises every eigenvalue by $\\lambda$.',
      note: r`Regularization lowers the chance of an unbounded objective. A fixed $\lambda$ may still be too small for some noise draws. The lecture names spectral trimming as the method that always fixes the problem.`,
    };
  },
  random(rng) {
    const a = rng.int(1, 5);
    return { a, b: rng.pick([-12, -10, -8, -6, -4, 4, 6, 8, 10, 12]), c: rng.int(1, 9), lambda: a + rng.pick([2, 3, 4, 5]) };
  },
});
