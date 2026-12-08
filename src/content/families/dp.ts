import { fmt, int, num, part, pick, r, step } from '../author';
import { defineFamily, drawUntil } from './family';

export const laplace = defineFamily<{ low: number; high: number; eps: number; t: number }>({
  id: 'laplace', name: 'Laplace mechanism for a bounded sum', topic: 'dpMech', refs: 'ch4:46-50,53;a2:1',
  make({ low, high, eps, t }) {
    const range = high - low;
    const scale = range / eps;
    return {
      prompt: r`Every record holds one value in $[${low},${high}]$. The query is SUM, answered with the Laplace mechanism at $\varepsilon=${eps}$.`,
      parts: [
        part('Find the sensitivity when neighbors differ by **adding or removing** one record.', num('addRemove', 'add/remove', high, 2)),
        part('Find the sensitivity when neighbors differ by **replacing** one record.', num('replace', 'replace-one', range, 2)),
        part('Use replace-one adjacency from here on. Find the Laplace scale.', num('scale', r`$\lambda$`, scale, 3)),
        part('Find the expected squared error of the answer.', num('variance', 'variance', 2 * scale * scale, 3)),
        part(r`Find the probability that the noise is larger than $${fmt(t * scale)}$ in absolute value.`, num('tail', 'probability', Math.exp(-t), 4, 0.01)),
      ],
      formula: r`$\lambda=S/\varepsilon,\qquad \mathrm{Var}=2\lambda^2,\qquad \Pr[|\eta|>x]=e^{-x/\lambda}$`,
      hint: 'Adding a record changes the sum by at most the largest absolute value. Replacing one changes it by at most the range.',
      steps: [
        step('Add/remove', r`One new record adds at most $\max(|${low}|,|${high}|)=${high}$.`),
        step('Replace-one', r`Changing a value from $${low}$ to $${high}$ moves the sum by $${high}-${low}=${range}$. The lecture uses this definition for SUM.`),
        step('Scale', r`$\lambda=${range}/${eps}=${fmt(scale)}$.`),
        step('Expected squared error', r`The noise has mean 0, so the error equals the variance: $2\cdot${fmt(scale)}^2=${fmt(2 * scale * scale, 8)}$.`),
        step('Tail probability', r`$${fmt(t * scale)}=${t}\lambda$, so the probability is $e^{-${t}}\approx${fmt(Math.exp(-t), 4)}$. You can enter it as e^(-${t}).`),
      ],
      mistakes: ['Not stating the adjacency definition. The two answers differ.', r`Using $\lambda^2$ for the variance. The Laplace variance is $2\lambda^2$.`],
      transfer: 'For COUNT, use sensitivity 1 under either definition. For a histogram, use 1 (add/remove) or 2 (replace-one).',
    };
  },
  random: rng => ({ low: rng.pick([5, 10, 20, 30]), high: rng.pick([60, 80, 100, 110]), eps: rng.pick([0.2, 0.5, 1, 2]), t: rng.pick([1, 2, 3, 4]) }),
});

export const bmi = defineFamily<{ groups: number; eps: number }>({
  id: 'bmi', name: 'Answering counts by sequential or parallel composition', topic: 'dpComp', refs: 'ch5:39-47',
  make({ groups: g, eps }) {
    const queries = 2 * g;
    const total1 = (16 * g ** 3) / eps ** 2;
    const total2 = (6 * g) / eps ** 2;
    return {
      prompt: r`A clinic database is split into $${g}$ ${g === 2 ? 'sexes' : 'disjoint age groups'}. For each group the analyst wants two counts: people with BMI $<25$, and all people in the group. That makes $${queries}$ queries in total. The whole release must satisfy $\varepsilon$-DP with $\varepsilon=${eps}$, where neighbors differ by adding or removing one person.

**Algorithm 1** answers all $${queries}$ queries directly and splits $\varepsilon$ evenly among them by sequential composition.

**Algorithm 2** adds noise to the disjoint counts "BMI $<25$" and "BMI $\ge25$" in every group, each with the full $\varepsilon$, and adds the two noisy counts to get the group total.`,
      parts: [
        part('Algorithm 1: find the Laplace scale per query.', num('scale1', 'scale', queries / eps, 2)),
        part(r`Algorithm 1: find the total expected squared error over all $${queries}$ answers.`, num('total1', 'total error', total1, 4)),
        part('Algorithm 2: find the Laplace scale per disjoint count.', num('scale2', 'scale', 1 / eps, 2)),
        part(r`Algorithm 2: find the total expected squared error over the same $${queries}$ answers.`, num('total2', 'total error', total2, 4)),
        part('How many times larger is the error of Algorithm 1?', num('ratio', 'ratio', total1 / total2, 2)),
      ],
      formula: r`$\mathrm{Var}(\mathrm{Lap}(\lambda))=2\lambda^2$; sequential budgets add, disjoint budgets take the maximum, and variances of independent noises add`,
      hint: 'In Algorithm 2, each group total contains two independent noise draws.',
      steps: [
        step('Algorithm 1 scale', r`Each query gets $\varepsilon/${queries}=${fmt(eps / queries)}$, so the scale is $1/(\varepsilon/${queries})=${fmt(queries / eps)}$.`),
        step('Algorithm 1 error', r`Each answer has variance $2\cdot${fmt(queries / eps)}^2=${fmt(2 * (queries / eps) ** 2, 8)}$. Over $${queries}$ answers the total is $${fmt(total1, 8)}$.`),
        step('Algorithm 2 scale', r`One person is in exactly one disjoint cell, so parallel composition lets every cell use the full $\varepsilon$. The scale is $1/${eps}=${fmt(1 / eps)}$.`),
        step('Algorithm 2 error', r`The BMI $<25$ count has variance $2/\varepsilon^2=${fmt(2 / eps ** 2)}$. The group total sums two independent noises and has variance $4/\varepsilon^2=${fmt(4 / eps ** 2)}$. Each group contributes $${fmt(6 / eps ** 2)}$, and $${g}$ groups give $${fmt(total2, 8)}$.`),
        step('Compare', r`$${fmt(total1, 8)}/${fmt(total2, 8)}\approx${fmt(total1 / total2)}$. The privacy guarantee is the same, but the better design has much less error.`),
      ],
      mistakes: ['Splitting the budget in Algorithm 2 even though the cells are disjoint.', r`Writing the group total's noise as $2\cdot\mathrm{Lap}(1/\varepsilon)$ with variance $8/\varepsilon^2$. It is a **sum of two independent** draws with variance $4/\varepsilon^2$.`, 'Charging extra budget for adding the noisy counts. That is post-processing.'],
      transfer: r`With two groups, as in the lecture, the totals are $128/\varepsilon^2$ and $12/\varepsilon^2$.`,
    };
  },
  random: rng => ({ groups: rng.int(2, 5), eps: rng.pick([0.5, 1, 2, 0.1]) }),
});

export const rr = defineFamily<{ p: number; n: number; yes: number; truth: number }>({
  id: 'rr', name: 'Randomized response', topic: 'dpMech', refs: 'ch4:33-43;a2:1',
  make({ p, n, yes, truth }) {
    const estimate = (yes / n - (1 - p)) / (2 * p - 1);
    const pYes = truth * p + (1 - truth) * (1 - p);
    const variance = (pYes * (1 - pYes)) / (n * (2 * p - 1) ** 2);
    const bias = [r`$E(\hat\pi)=\pi$, so it is unbiased`, r`$E(\hat\pi)=p\,\pi$`, r`$E(\hat\pi)=\pi+(1-p)$`, r`$E(\hat\pi)=\tfrac12$`];
    return {
      prompt: r`Each of $n=${n}$ users reports the true yes/no answer with probability $p=${p}$ and the flipped answer otherwise. The surveyor receives $${yes}$ "yes" reports.`,
      parts: [
        part(r`Find the $\varepsilon$ of this mechanism.`, num('eps', r`$\varepsilon$`, Math.log(p / (1 - p)), 3)),
        part('Find the best estimate of the true fraction of "yes".', num('pi', r`$\hat\pi$`, estimate, 4)),
        part('Estimate how many users truly have the answer "yes".', num('count', 'users', estimate * n, 2)),
        part(r`If the true fraction is $\pi=${truth}$, find the variance of $\hat\pi$.`, num('variance', r`$\mathrm{Var}(\hat\pi)$`, variance, 3, 0.02)),
        part('What is the expected value of the estimator?', pick('bias', 'Expectation', bias, bias[0], 2)),
      ],
      formula: r`$e^\varepsilon=\dfrac{p}{1-p},\quad \hat\pi=\dfrac{n_1/n-(1-p)}{2p-1},\quad \mathrm{Var}(\hat\pi)=\dfrac{p_{yes}(1-p_{yes})}{n(2p-1)^2},\quad p_{yes}=\pi p+(1-\pi)(1-p)$`,
      hint: 'Write the chance that a user reports "yes", then solve for the true fraction.',
      steps: [
        step('Privacy', r`The worst-case ratio for one report is $\dfrac{${p}}{${fmt(1 - p)}}$, so $\varepsilon=\ln(${fmt(p / (1 - p))})\approx${fmt(Math.log(p / (1 - p)))}$.`),
        step('Estimate', r`$$\hat\pi=\frac{${yes}/${n}-${fmt(1 - p)}}{2(${p})-1}=\frac{${fmt(yes / n - 1 + p)}}{${fmt(2 * p - 1)}}\approx${fmt(estimate)}$$`),
        step('Number of users', r`$${n}\cdot${fmt(estimate)}\approx${fmt(estimate * n)}$.`),
        step('Variance', r`$p_{yes}=${truth}\cdot${p}+${fmt(1 - truth)}\cdot${fmt(1 - p)}=${fmt(pYes)}$. Then $$\mathrm{Var}(\hat\pi)=\frac{${fmt(pYes)}\cdot${fmt(1 - pYes)}}{${n}\cdot${fmt(2 * p - 1)}^2}\approx${fmt(variance, 4)}$$`),
        step('Expectation', r`$E(n_1/n)=p_{yes}$, and substituting gives $E(\hat\pi)=\dfrac{\pi p+(1-\pi)(1-p)-(1-p)}{2p-1}=\pi$.`),
      ],
      mistakes: ['Reporting $n_1/n$ as the answer. It includes flipped responses.', r`Writing $\varepsilon=p/(1-p)$ without the logarithm.`],
      transfer: r`Given $\varepsilon$ instead of $p$, use $p=\dfrac{e^\varepsilon}{1+e^\varepsilon}$.`,
      note: r`The variance is the same as sampling variance plus coin-flip variance: $\dfrac{\pi(1-\pi)}{n}+\dfrac1n\left[\dfrac{1}{16(p-\frac12)^2}-\dfrac14\right]$. The slide on PDF p. 42 places the $\frac14$ differently. This is the checked form.`,
    };
  },
  random(rng) {
    return drawUntil(rng, g => {
      const p = g.pick([0.6, 0.7, 0.75, 0.8, 0.9]);
      const n = g.pick([100, 200, 500, 1000]);
      return { p, n, yes: Math.round(n * (g.int(20, 80) / 100)), truth: g.pick([0.1, 0.2, 0.25, 0.3, 0.4]) };
    }, ({ p, n, yes }) => {
      const estimate = (yes / n - (1 - p)) / (2 * p - 1);
      return estimate > 0.05 && estimate < 0.95;
    });
  },
});

export const expMech = defineFamily<{ names: string[]; counts: number[]; base: number }>({
  id: 'expMech', name: 'Exponential mechanism', topic: 'dpMech', refs: 'ch5:13-20',
  make({ names, counts, base }) {
    const weights = counts.map(c => base ** (c - Math.min(...counts)));
    const total = weights.reduce((a, b) => a + b, 0);
    const top = counts.indexOf(Math.max(...counts));
    const last = counts.indexOf(Math.min(...counts));
    const second = counts.indexOf([...counts].sort((a, b) => b - a)[1]);
    const effects = ['The choice becomes closer to uniform', 'The top choice becomes certain', 'The probabilities do not change', 'The last choice becomes the most likely'];
    return {
      prompt: r`A private query asks for the most common category. The score of a category is its count, and neighbors differ by adding or removing one person. The exponential mechanism is run with $\varepsilon=2\ln ${base}$.

| Category | Count |
|---|---|
${names.map((name, i) => `| ${name} | ${counts[i]} |`).join('\n')}`,
      parts: [
        part('Find the sensitivity of the score.', int('delta', r`$\Delta$`, 1, 1)),
        part(`How many times more likely is ${names[top]} than ${names[second]}?`, num('ratio', 'ratio', base ** (counts[top] - counts[second]), 4)),
        part(`Find the probability of returning ${names[top]}.`, num('top', 'probability', weights[top] / total, 4)),
        part(`Find the probability of returning ${names[last]}.`, num('last', 'probability', weights[last] / total, 3)),
        part(r`What happens as $\varepsilon$ decreases toward 0?`, pick('effect', 'Effect', effects, effects[0], 2)),
      ],
      formula: r`$\Pr[O]\propto\exp\!\left(\dfrac{\varepsilon\,w(D,O)}{2\Delta}\right)$`,
      hint: r`With $\varepsilon=2\ln${base}$ and $\Delta=1$, the weight simplifies to $${base}^{\text{count}}$.`,
      steps: [
        step('Sensitivity', 'One person changes any category count by at most 1.'),
        step('Weights', r`$\exp(\varepsilon w/2)=\exp(w\ln${base})=${base}^{w}$. Divide every weight by the smallest, $${base}^{${Math.min(...counts)}}$:

| Category | Relative weight |
|---|---|
${names.map((name, i) => `| ${name} | $${base}^{${counts[i] - Math.min(...counts)}}=${weights[i]}$ |`).join('\n')}

The sum is $${total}$.`),
        step('Ratio', r`$${base}^{${counts[top]}-${counts[second]}}=${base ** (counts[top] - counts[second])}$. Only the score **difference** matters.`),
        step('Probabilities', r`${names[top]}: $${weights[top]}/${total}\approx${fmt(weights[top] / total, 4)}$. ${names[last]}: $${weights[last]}/${total}\approx${fmt(weights[last] / total, 4)}$.`),
        step('Privacy level', r`At $\varepsilon=0$ all weights equal 1, so every output is equally likely.`),
      ],
      mistakes: ['Dropping the 2 in the exponent.', 'Forgetting to normalize the weights.', 'Assuming the top category always wins.'],
      transfer: r`For the score $w=\#(O)-\max\#$ from the lecture, every score shifts by the same amount, so the probabilities for this dataset do not change. The sensitivity used for the noise must be checked for the score you define.`,
    };
  },
  random(rng) {
    const names = rng.pick([['Bachelors', 'Masters', 'HS-grad', 'Doctorate'], ['Red', 'Blue', 'Green', 'Gold'], ['Bus', 'Train', 'Car', 'Bike']]);
    const low = rng.int(2, 8);
    const offsets = drawUntil(rng, g => [0, g.int(1, 2), g.int(2, 3), g.int(3, 5)], o => new Set(o).size === 4);
    return { names, counts: rng.shuffle(offsets.map(o => o + low)), base: rng.pick([2, 3]) };
  },
});

export const composition = defineFamily<{ e1: number; e2: number; e3: number; s: number }>({
  id: 'composition', name: 'Composition theorems', topic: 'dpComp', refs: 'ch5:26,33-37',
  make({ e1, e2, e3, s }) {
    return {
      prompt: r`Mechanisms $M_1,M_2,M_3$ satisfy $\varepsilon$-DP with $\varepsilon_1=${e1}$, $\varepsilon_2=${e2}$ and $\varepsilon_3=${e3}$. Neighbors differ by adding or removing one record. Give the $\varepsilon$ guaranteed by the composition theorems in each case.`,
      parts: [
        part('All three run on the same database $D$.', num('seq', r`$\varepsilon$`, e1 + e2 + e3, 3)),
        part('They run on three disjoint parts of $D$, one each.', num('par', r`$\varepsilon$`, Math.max(e1, e2, e3), 3)),
        part('$M_1$ runs on all of $D$. $M_2$ and $M_3$ then run on two disjoint halves of $D$.', num('mixed', r`$\varepsilon$`, e1 + Math.max(e2, e3), 4)),
        part('Only the output of $M_1$ is released, after it is rounded and clipped.', num('post', r`$\varepsilon$`, e1, 2)),
        part(r`Only $M_2$ runs, on a transformed table $V(D)$. Changing one row of $D$ changes at most $${s}$ rows of $V(D)$.`, num('stability', r`$\varepsilon$`, s * e2, 2)),
      ],
      formula: r`Sequential $\sum\varepsilon_i$; parallel $\max\varepsilon_i$; post-processing $\varepsilon$; stability $s\cdot\varepsilon$`,
      hint: 'For each case, ask how many mechanisms one person can affect.',
      steps: [
        step('Sequential', r`One person affects all three: $${e1}+${e2}+${e3}=${fmt(e1 + e2 + e3)}$.`),
        step('Parallel', r`One person is in a single part: $\max(${e1},${e2},${e3})=${Math.max(e1, e2, e3)}$.`),
        step('Mixed', r`One person affects $M_1$ and one of the other two: $${e1}+\max(${e2},${e3})=${fmt(e1 + Math.max(e2, e3))}$.`),
        step('Post-processing', r`Rounding and clipping do not look at $D$ again, so $\varepsilon=${e1}$.`),
        step('Stability', r`$${s}\cdot${e2}=${fmt(s * e2)}$.`),
      ],
      mistakes: ['Adding the budgets of mechanisms that run on disjoint data.', 'Taking the maximum when the mechanisms share data.'],
      transfer: 'Draw the data flow. Add along any path that the same person can take, then take the maximum over people.',
    };
  },
  random: rng => drawUntil(rng, g => ({ e1: g.int(1, 9) / 10, e2: g.int(1, 9) / 10, e3: g.int(1, 9) / 10, s: g.int(2, 6) }), q => new Set([q.e1, q.e2, q.e3]).size === 3),
});

export const grr = defineFamily<{ d: number; a: number; n: number; count: number }>({
  id: 'grr', name: 'Frequency oracles for local DP', topic: 'ldp', refs: 'a2:1',
  make({ d, a, n, count }) {
    const bottom = a + d - 1;
    const [p, q] = [a / bottom, 1 / bottom];
    const estimate = (count - n * q) / (p - q);
    const root = Math.sqrt(a);
    return {
      prompt: r`Each user holds one of $d=${d}$ values and reports it with $\varepsilon$-local DP for $\varepsilon=\ln ${a}$.`,
      parts: [
        part('Generalized randomized response (GRR): probability of reporting the true value.', num('p', '$p$', p, 2)),
        part('GRR: probability of reporting one **specific** other value.', num('q', '$q$', q, 2)),
        part('GRR: **total** probability that the report differs from the true value.', num('change', '$1-p$', 1 - p, 2)),
        part(r`GRR: the server gets $${n}$ reports, and $${count}$ of them name value $v$. Find the unbiased estimate of how many users hold $v$.`, num('estimate', 'users', estimate, 4)),
        part('Basic RAPPOR (symmetric unary encoding): probability that a bit is not changed.', num('rappor', 'probability', root / (root + 1), 2)),
        part('Optimized unary encoding (OUE): probability that each kind of bit is not changed.', num('oue1', '1-bit', 0.5, 1), num('oue0', '0-bit', a / (a + 1), 1)),
      ],
      formula: r`$p=\dfrac{e^\varepsilon}{e^\varepsilon+d-1},\quad q=\dfrac{1}{e^\varepsilon+d-1},\quad \hat n_v=\dfrac{C_v-nq}{p-q}$. RAPPOR keeps a bit with $\dfrac{e^{\varepsilon/2}}{e^{\varepsilon/2}+1}$. OUE keeps a 1 with $\tfrac12$ and a 0 with $\dfrac{e^\varepsilon}{e^\varepsilon+1}$`,
      hint: r`The $d$ report probabilities must add to 1, and $p/q=e^\varepsilon=${a}$.`,
      steps: [
        step('GRR probabilities', r`$p=\dfrac{${a}}{${a}+${d}-1}=\dfrac{${a}}{${bottom}}$ and $q=\dfrac{1}{${bottom}}$.`),
        step('Total change probability', r`There are $${d - 1}$ other values, so $1-p=\dfrac{${d - 1}}{${bottom}}\approx${fmt(1 - p)}$. This is not the same as $q$.`),
        step('Estimate', r`$E[C_v]=n_vp+(n-n_v)q$. Solve for $n_v$: $$\hat n_v=\frac{${count}-${n}/${bottom}}{(${a}-1)/${bottom}}=\frac{${count}\cdot${bottom}-${n}}{${a - 1}}\approx${fmt(estimate, 7)}$$`),
        step('RAPPOR', r`Changing the value changes two bits, so each bit gets $\varepsilon/2$: $\dfrac{\sqrt{${a}}}{\sqrt{${a}}+1}\approx${fmt(root / (root + 1))}$.`),
        step('OUE', r`A 1-bit is kept with probability $\tfrac12$ and a 0-bit with $\dfrac{${a}}{${a + 1}}\approx${fmt(a / (a + 1))}$.`),
      ],
      mistakes: [r`Confusing one specific wrong value ($q$) with any wrong value ($(d-1)q$).`, r`Using $\varepsilon$ instead of $\varepsilon/2$ in basic RAPPOR.`],
      transfer: r`Any frequency oracle uses the same correction, $\hat n_v=(C_v-nq)/(p-q)$, with its own $p$ and $q$.`,
      note: 'These protocols come from Assignment 2. The supplied lecture slides mention local DP but do not derive them.',
    };
  },
  random(rng) {
    return drawUntil(rng, g => ({ d: g.pick([5, 10, 20, 50, 100]), a: g.pick([4, 9]), n: g.pick([1000, 10000, 100000]), count: g.int(2, 60) }), q => {
      const bottom = q.a + q.d - 1;
      const share = ((q.count / 100) * bottom - 1) / (q.a - 1);
      return share > 0.05 && share < 0.9;
    }) as { d: number; a: number; n: number; count: number };
  },
});

export const heavyHitter = defineFamily<{ m: number; g: number; k: number; n: number }>({
  id: 'heavyHitter', name: 'Heavy-hitter protocols', topic: 'ldp', refs: 'a2:1-2',
  make({ m, g, k, n }) {
    const s = m / g;
    const pairs = (g * (g - 1)) / 2;
    const first = g * 2 ** s;
    return {
      prompt: r`Users hold $${m}$-bit values. To find the top-$k$ values with $k=${k}$, each value is cut into $g=${g}$ equal segments. Assume the aggregator keeps exactly $k$ frequent patterns per segment.`,
      parts: [
        part('How long is one segment?', int('s', 'bits', s, 1)),
        part('Straw man protocol: how many oracle queries cover every pattern of every segment?', int('first', 'queries', first, 3)),
        part(r`Straw man protocol: how large is the candidate set $C_1\times\cdots\times C_g$?`, int('candidates', 'candidates', k ** g, 3)),
        part('Segment pair protocol: how many different pairs of segments are there?', int('pairs', 'pairs', pairs, 2)),
        part('Segment pair protocol: how many queries are made for all single segments plus all pairs?', int('pairQueries', 'queries', first + pairs * k * k, 3)),
        part(r`With $${n}$ users each reporting one random pair, how many reports does each pair get on average?`, num('reports', 'reports', n / pairs, 2)),
      ],
      formula: r`$s=m/g$; first phase $g2^s$; candidates $k^g$; pair phase $\binom g2k^2$; reports per pair $n/\binom g2$`,
      hint: r`A segment of $s$ bits has $2^s$ patterns.`,
      steps: [
        step('Segments', r`$s=${m}/${g}=${s}$ bits.`),
        step('First phase', r`$g\cdot2^s=${g}\cdot${2 ** s}=${first}$ queries.`),
        step('Candidates', r`Choosing one of $${k}$ patterns for each of $${g}$ segments gives $${k}^{${g}}=${k ** g}$. The straw man then queries these as well, for a total of $${first + k ** g}$.`),
        step('Pairs', r`$\binom{${g}}{2}=${pairs}$.`),
        step('Segment pair queries', r`Each pair needs $k^2=${k * k}$ queries: $${first}+${pairs}\cdot${k * k}=${first + pairs * k * k}$.`),
        step('Reports per pair', r`$${n}/${pairs}\approx${fmt(n / pairs, 6)}$.`),
      ],
      mistakes: [r`Using $2^m$ queries. Avoiding that is the purpose of the segments.`, r`Writing $k\cdot g$ for the candidate set. A Cartesian product multiplies, giving $k^g$.`],
      transfer: 'To choose $g$, compare the growth of $2^{m/g}$ with the growth of the candidate set.',
      note: 'These protocols come from Assignment 2. This question counts the single-segment and pair queries and leaves out any final check of the joined candidates.',
    };
  },
  random(rng) {
    const [m, g] = rng.pick([[12, 3], [16, 4], [15, 3], [20, 4], [18, 3], [24, 4], [20, 5]] as const);
    return { m, g, k: rng.int(3, 10), n: rng.pick([3000, 6000, 12000, 30000, 60000]) };
  },
});
