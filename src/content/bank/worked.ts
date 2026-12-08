import type { WrittenQuestion } from '../../types';
import { part, r, self, step, written } from '../author';
import { fromFamily } from '../families';
import { dhShared } from '../families/crypto';
import { bmi, grr } from '../families/dp';
import { fmSensitivity, linReg, linRegPerturb } from '../families/dpml';
import { garbledGate, simulation } from '../families/mpc';
import { rsaConfAuth, rsaKeygen } from '../families/rsa';

// Adds a source remark to a lecture example while keeping the family's own note
const withNote = (question: WrittenQuestion, note: string): WrittenQuestion =>
  ({ ...question, origin: 'numbers', note: question.note ? `${note}\n\n${question.note}` : note });

// Lecture and assignment examples with their original numbers
export const lectureExamples: WrittenQuestion[] = [
  withNote(fromFamily('b-lec-rsa', rsaKeygen, { p: 7, q: 11, e: 17, M: 7 }), 'This is the lecture example (Chapter 7 PDF p. 50 and Chapter 8 PDF p. 30). $M=7$ is the letter H of HELLO.'),
  withNote(fromFamily('b-lec-both', rsaConfAuth, { p: 7, q: 11, eA: 17, eB: 37, M: 4 }), 'This is the lecture example on Chapter 7 PDF p. 54, for the letter E of HELLO.'),
  withNote(fromFamily('b-lec-dh', dhShared, { p: 53, g: 17, a: 5, b: 7 }), 'This is the lecture example on Chapter 7 PDF p. 46 and Chapter 8 PDF p. 21–22.'),
  withNote(fromFamily('b-lec-and', garbledGate, { gate: 'AND', a: 0, b: 1 }), "This is the lecture example on Chapter 9 PDF p. 45–50, with Alice's bit 0 and Bob's bit 1."),
  withNote(fromFamily('b-lec-sim', simulation, { bits: 1 }), 'This is the lecture example on Chapter 9 PDF p. 31–34.'),
  withNote(fromFamily('b-lec-reg', linReg, { points: [[32, 95], [35, 135], [39, 107], [43, 130], [44, 170], [50, 90]], xName: 'Age', yName: 'Salary in K' }), 'This is the Age/Salary example from Chapter 6. The slide on PDF p. 49 shows the constant 95599. Adding the six squares gives **92599**. The slope is not affected.'),
  withNote(fromFamily('b-lec-noisy', linRegPerturb, { A: 10, B: -59, C: 96, noise: [2, 11, -7] }), 'These are the rounded coefficients (in thousands) and the noise from Chapter 6 PDF p. 60. With the corrected constant the slide would start from about 92.6 instead of 96. The minimizer stays the same.'),
  withNote(fromFamily('b-lec-sens', fmSensitivity, { a: 1, b: 1, eps: 1 }), r`This is the normalized case on Chapter 6 PDF p. 56–59, with both attributes in $[-1,1]$.`),
  withNote(fromFamily('b-lec-bmi', bmi, { groups: 2, eps: 1 }), r`This is the lecture example on Chapter 5 PDF p. 39–47. With $\varepsilon=1$ the totals are the constants in $128/\varepsilon^2$ and $12/\varepsilon^2$.`),
  withNote(fromFamily('b-lec-grr', grr, { d: 100, a: 4, n: 100000, count: 3000 }), r`These are the numbers of Assignment 2, Problem 2 Task 1. The assignment asks for a formula with $p$: $\hat n_v=\dfrac{3000-100000q}{p-q}$ with $q=\dfrac{1-p}{99}$. This problem then uses the $p$ for $\varepsilon=\ln4$. With $p=4/103$, the estimate is $69666.67$.`),
];

// Proof questions follow Assignment 2 and the RSA proof slides; the student scores them against a rubric
export const proofs: WrittenQuestion[] = [
  written('b-proof-rsa', 'rsa', 'ch8:25-28', {
    prompt: r`Prove that RSA decryption recovers the message: if $C=M^e\bmod N$ and $ed\equiv1\pmod{\phi(N)}$, then $C^d\equiv M\pmod N$. You may assume $\gcd(M,N)=1$.`,
    parts: [part('Write the proof.', self('proof', 'Proof', r`Since $ed\equiv1\pmod{\phi(N)}$, there is an integer $k$ with $ed=k\phi(N)+1$. Then
$$C^d\equiv(M^e)^d=M^{ed}=M^{k\phi(N)+1}=\left(M^{\phi(N)}\right)^k\cdot M\pmod N.$$
Because $\gcd(M,N)=1$, Euler's theorem gives $M^{\phi(N)}\equiv1\pmod N$. Therefore $C^d\equiv1^k\cdot M=M\pmod N$.`, [[r`Writes $ed=k\phi(N)+1$`, 2], [r`Rewrites $C^d$ as $M^{ed}$ and splits the exponent`, 3], [r`Uses Euler's theorem and states the condition $\gcd(M,N)=1$`, 3], ['Reaches the conclusion $C^d\\equiv M$', 2]]))],
    formula: r`$ed=k\phi(N)+1$ and $M^{\phi(N)}\equiv1\pmod N$ when $\gcd(M,N)=1$`,
    hint: r`Turn the congruence $ed\equiv1$ into an equation with an integer $k$.`,
    steps: [
      step('Turn the congruence into an equation', r`$ed=k\phi(N)+1$ for some integer $k$.`),
      step('Substitute', r`$C^d\equiv M^{ed}=(M^{\phi(N)})^kM\pmod N$.`),
      step("Apply Euler's theorem", r`$M^{\phi(N)}\equiv1\pmod N$, so $C^d\equiv M\pmod N$.`),
      step('The other case', r`If $\gcd(M,N)=p$, then $M\equiv0\pmod p$, and $M^{ed}\equiv M$ holds modulo $p$. It also holds modulo $q$ by Euler's theorem. The Chinese Remainder Theorem combines the two.`),
    ],
    mistakes: [r`Using Euler's theorem without the condition $\gcd(M,N)=1$.`, r`Replacing $ed$ by 1. The exponent equals 1 only modulo $\phi(N)$.`],
    transfer: r`The same argument shows that signing and checking works: $(M^d)^e\equiv M\pmod N$.`,
  }),
  written('b-proof-par', 'dpComp', 'a2:1;ch5:33', {
    prompt: r`Prove the parallel composition theorem. $M_1,\dots,M_k$ use independent randomness and run on disjoint parts $D_1,\dots,D_k$ of a database, and each $M_i$ satisfies $\varepsilon_i$-DP. Show that releasing all outputs satisfies $\max_i\varepsilon_i$-DP. Neighbors differ by adding or removing one record.`,
    parts: [part('Write the proof.', self('proof', 'Proof', r`Let $D$ and $D'$ be neighbors. The record that differs belongs to exactly one part, say part $j$. So $D_i=D'_i$ for every $i\ne j$, and $D_j,D'_j$ are neighbors. For any outputs $(o_1,\dots,o_k)$,
$$\frac{\Pr[M(D)=(o_1,\dots,o_k)]}{\Pr[M(D')=(o_1,\dots,o_k)]}=\prod_{i=1}^k\frac{\Pr[M_i(D_i)=o_i]}{\Pr[M_i(D'_i)=o_i]}=\frac{\Pr[M_j(D_j)=o_j]}{\Pr[M_j(D'_j)=o_j]}\le e^{\varepsilon_j}\le e^{\max_i\varepsilon_i}.$$`, [['Says that the different record is in exactly one part', 3], ['Writes the joint probability as a product, using independence', 3], ['Cancels the factors of the unchanged parts', 2], [r`Bounds the remaining factor by $e^{\max\varepsilon_i}$`, 2]]))],
    formula: r`$\Pr[A(D)=O]\le e^{\varepsilon}\Pr[A(D')=O]$ for all neighbors $D,D'$ and all $O$`,
    hint: 'In how many parts can two neighboring databases differ?',
    steps: [
      step('Locate the difference', 'One record is in one part only, part $j$. All other parts are identical.'),
      step('Factor the probability', 'The mechanisms use independent randomness, so the joint probability is a product.'),
      step('Cancel', r`Every factor with $i\ne j$ has ratio 1.`),
      step('Bound', r`The factor $j$ is at most $e^{\varepsilon_j}\le e^{\max_i\varepsilon_i}$.`),
    ],
    mistakes: ['Multiplying all the bounds. That proves only the weaker sequential result.', 'Not using that the parts are disjoint.'],
    transfer: r`If the parts could overlap so that one record is in at most $m$ of them, the $m$ largest budgets would add.`,
  }),
  written('b-proof-post', 'dpComp', 'a2:1;ch5:34', {
    prompt: r`Prove the post-processing theorem. If $M$ satisfies $\varepsilon$-DP and $A$ is any function (possibly randomized) that does not use $D$, then $A(M(D))$ satisfies $\varepsilon$-DP. You may assume that $M$ has a discrete output set.`,
    parts: [part('Write the proof.', self('proof', 'Proof', r`Let $D,D'$ be neighbors and $o$ any output of $A$. Sum over the outputs $t$ of $M$:
$$\Pr[A(M(D))=o]=\sum_t\Pr[M(D)=t]\cdot\Pr[A(t)=o].$$
$A$ does not use $D$, so $\Pr[A(t)=o]$ is the same for $D$ and $D'$. Since $M$ is $\varepsilon$-DP,
$$\sum_t\Pr[M(D)=t]\Pr[A(t)=o]\le\sum_te^\varepsilon\Pr[M(D')=t]\Pr[A(t)=o]=e^\varepsilon\Pr[A(M(D'))=o].$$`, [['Sums over the intermediate outputs of $M$', 3], [r`States that $\Pr[A(t)=o]$ does not depend on the database`, 3], [r`Applies the $\varepsilon$-DP bound to each term`, 2], ['Collects the sum and concludes', 2]]))],
    formula: r`$\Pr[A(M(D))=o]=\sum_t\Pr[M(D)=t]\,\Pr[A(t)=o]$`,
    hint: 'Condition on the output of $M$.',
    steps: [
      step('Split by the intermediate output', r`Use the law of total probability over $t=M(D)$.`),
      step('Use independence from the data', r`$\Pr[A(t)=o]$ depends only on $t$.`),
      step('Apply the guarantee of M', r`Each term grows by at most $e^\varepsilon$, so the whole sum does too.`),
    ],
    mistakes: ['Assuming that $A$ is invertible. It may map many outputs to one.', 'Letting $A$ read the database again. Then the theorem does not apply.'],
    transfer: 'For continuous outputs, replace the sum by an integral.',
  }),
  written('b-proof-rr', 'dpMech', 'a2:1;ch4:40-42', {
    prompt: r`In randomized response, each of $n$ users reports the true yes/no answer with probability $p>\tfrac12$ and the flipped answer otherwise. $n_1$ users report "yes", and $\hat\pi=\dfrac{n_1/n-(1-p)}{2p-1}$. Treat the users as independent random draws from a population with a true fraction $\pi$.`,
    parts: [
      part(r`Show that $E(\hat\pi)=\pi$.`, self('mean', 'Expectation', r`A user reports "yes" with probability $p_{yes}=\pi p+(1-\pi)(1-p)$, so $E(n_1/n)=p_{yes}$. Then
$$E(\hat\pi)=\frac{\pi p+(1-\pi)(1-p)-(1-p)}{2p-1}=\frac{\pi(2p-1)}{2p-1}=\pi.$$`, [[r`Finds $p_{yes}=\pi p+(1-\pi)(1-p)$`, 2], [r`Uses $E(n_1/n)=p_{yes}$`, 1], [r`Simplifies to $\pi$`, 2]])),
      part(r`Derive $\mathrm{Var}(\hat\pi)$.`, self('variance', 'Variance', r`$n_1$ is binomial, so $\mathrm{Var}(n_1/n)=p_{yes}(1-p_{yes})/n$. Subtracting a constant does not change the variance, and dividing by $2p-1$ divides it by $(2p-1)^2$:
$$\mathrm{Var}(\hat\pi)=\frac{p_{yes}(1-p_{yes})}{n(2p-1)^2}=\frac{\pi(1-\pi)}{n}+\frac{p(1-p)}{n(2p-1)^2}.$$
The second term equals $\dfrac1n\left[\dfrac{1}{16(p-\frac12)^2}-\dfrac14\right]$.`, [[r`Uses the binomial variance $p_{yes}(1-p_{yes})/n$`, 2], [r`Divides by $(2p-1)^2$`, 2], ['Separates the sampling part from the coin-flip part, or states the combined form', 1]])),
    ],
    formula: r`$p_{yes}=\pi p+(1-\pi)(1-p)$ and $\mathrm{Var}(aX+b)=a^2\,\mathrm{Var}(X)$`,
    hint: 'Start with the probability that one user reports "yes".',
    steps: [
      step('Probability of a "yes" report', r`$p_{yes}=\pi p+(1-\pi)(1-p)$.`),
      step('Expectation', r`Substitute $E(n_1/n)=p_{yes}$ into $\hat\pi$. The terms $(1-p)$ cancel, and $\pi(2p-1)/(2p-1)=\pi$ remains.`),
      step('Variance', r`$\mathrm{Var}(\hat\pi)=\dfrac{p_{yes}(1-p_{yes})}{n(2p-1)^2}$.`),
      step('Split it', r`$p_{yes}(1-p_{yes})=(2p-1)^2\pi(1-\pi)+p(1-p)$. Dividing by $n(2p-1)^2$ gives the sampling variance plus the variance from the coin flips.`),
    ],
    mistakes: ['Forgetting to square $2p-1$ in the variance.', 'Copying the coin-flip term from the slide. The $\\tfrac14$ should be subtracted outside the fraction.'],
    transfer: 'The same steps work for GRR, with $q$ in place of $1-p$ and $p-q$ in place of $2p-1$.',
    note: 'The slide on Chapter 4 PDF p. 42 places the $\\frac14$ inside the denominator. The form here can be checked at $p=1$: the coin-flip term becomes $\\frac14-\\frac14=0$, as it should.',
  }),
];
