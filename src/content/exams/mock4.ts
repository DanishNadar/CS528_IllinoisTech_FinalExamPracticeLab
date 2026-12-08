import type { Exam } from '../../types';
import { mc, r, tf } from '../author';
import { fromFamily } from '../families';
import { eulerPower } from '../families/crypto';
import { grr } from '../families/dp';
import { linRegPerturb, logisticTaylor } from '../families/dpml';
import { rsaMissingPrime } from '../families/rsa';

// The question is quoted from the materials, and the answer choices were added
const quoted = { origin: 'choices' } as const;

export const mock4: Exam = {
  id: 'mock4',
  kind: 'mock',
  number: 'Mock Final 4',
  title: 'Mathematical Applications',
  blurb: 'Calculation practice: modular arithmetic, RSA with missing values, noisy regression, Taylor expansion and local DP.',
  minutes: 120,
  questions: [
    tf('m4-t1', 'rsa', 'ch7:49;ch8:26', r`If $ed\equiv1\pmod{\phi(N)}$, then $ed\equiv1\pmod N$ must also hold.`, false, r`The two moduli are different. For $N=77$, $e=17$ and $d=53$, $ed=901$. That is $1$ modulo $60$, but $54$ modulo $77$.`, 'Test it with the lecture key $N=77$, $e=17$, $d=53$.', r`If $ed\equiv1\pmod{\phi(N)}$, then $ed$ is usually **not** congruent to $1$ modulo $N$.`),
    tf('m4-t2', 'rsa', 'ch7:49;ch8:26', 'For $p=7$ and $q=11$, the value $e=9$ is a valid RSA public exponent.', false, r`$\phi(77)=60$ and $\gcd(9,60)=3$, so $9$ has no inverse modulo $60$.`, r`Compute $\gcd(9,\phi(N))$.`, 'For $p=7$ and $q=11$, the value $e=9$ is **not** valid, but $e=17$ is.'),
    tf('m4-t3', 'numberTheory', 'ch8:14', r`$-7\bmod3=2$.`, true, r`$-7=3\cdot(-3)+2$, and the remainder must lie between $0$ and $2$.`, 'Add multiples of 3 until the result is not negative.'),
    tf('m4-t4', 'dh', 'ch8:16-17', r`The powers of $2$ modulo $11$ increase with the exponent, so a discrete logarithm can be found with a high-low search.`, false, r`The powers are $2,4,8,5,10,9,7,3,6,1$. They are not monotonic, so "too high" and "too low" give no information.`, r`Write down $2^1$ to $2^5$ modulo $11$.`, r`The powers of $2$ modulo $11$ **do not** increase with the exponent, so a high-low search fails.`),
    tf('m4-t5', 'numberTheory', 'ch8:12-13', r`If $\gcd(a,m)=1$ and $\gcd(b,m)=1$, then $\gcd(ab,m)=1$.`, true, 'A prime that divides both $ab$ and $m$ would have to divide $a$ or $b$, which contradicts the assumption.', 'Could $ab$ contain a prime factor that neither $a$ nor $b$ has?'),
    tf('m4-t6', 'rsa', 'ch8:25-26', 'For $N=33$, the pair $e=3$, $d=7$ is a valid RSA key pair.', true, r`$\phi(33)=2\cdot10=20$ and $3\cdot7=21\equiv1\pmod{20}$.`, r`Compute $\phi(33)$, then $ed$.`),
    tf('m4-t7', 'garbled', 'ch9:52', "In the lecture's cost model, garbling a circuit with $25$ two-input gates takes $100$ encryptions.", true, r`Each gate has four rows, so $4\cdot25=100$.`, 'How many rows does one gate have?'),
    tf('m4-t8', 'dpml', 'ch6:45-54', r`In the expansion of $(\text{Salary}-k\cdot\text{Age})^2$, the coefficient of $k$ is $-2\cdot\text{Age}\cdot\text{Salary}$.`, true, r`$(S-kA)^2=A^2k^2-2AS\,k+S^2$.`, 'Expand the square.'),
    tf('m4-t9', 'dpml', 'ch6:49-50,60', 'Adding noise only to the constant term of a quadratic objective changes the location of its minimum.', false, r`The minimum is at $-B/(2A)$, which does not depend on the constant. The curve only moves up or down.`, 'Which coefficients appear in the formula for the minimizer?', 'Adding noise only to the constant term **does not change** the location of the minimum.'),
    tf('m4-t10', 'dpml', 'ch6:70-72', 'Noise on the quadratic coefficient of an objective can leave it with no minimum.', true, 'If the noisy coefficient is negative, the parabola opens downward and has no lower bound.', 'What happens when the noisy quadratic coefficient is negative?'),
    tf('m4-t11', 'dpMech', 'ch4:46-50', r`Doubling $\varepsilon$ cuts both the scale and the variance of the Laplace noise in half.`, false, r`The scale $S/\varepsilon$ is halved, but the variance $2S^2/\varepsilon^2$ is divided by 4.`, r`How does the variance depend on the scale?`, r`Doubling $\varepsilon$ halves the scale and cuts the variance to **one quarter**.`),
    tf('m4-t12', 'dpMech', 'ch4:54', 'A histogram has $L_1$ sensitivity 1 when neighbors differ by adding or removing a record, and 2 when they differ by changing a record.', true, 'Adding a record changes one bin by 1. Changing a record lowers one bin by 1 and raises another by 1.', 'How many bins change in each case?'),

    mc('m4-m1', 'numberTheory', 'ch8:14,25', r`Compute $3^{50}\bmod7$.`, r`$\phi(7)=6$, so reduce the exponent modulo 6.`, [
      ['$2$', r`Correct. $50\bmod6=2$, and $3^2=9\equiv2\pmod7$.`],
      ['$3$', r`This reduces the exponent modulo $7$: $50\bmod7=1$. Exponents are reduced modulo $\phi(7)=6$.`],
      ['$1$', r`This would need $50$ to be a multiple of $6$.`],
      ['$6$', r`This is $3\cdot2$, a product rather than a power.`],
    ]),
    mc('m4-m2', 'rsa', 'ch8:25-26', r`An RSA key has $N=91$ and $\phi(N)=72$. What is $p+q$?`, r`Expand $(p-1)(q-1)$.`, [
      ['$20$', r`Correct. $p+q=N-\phi(N)+1=91-72+1=20$, and the primes are 7 and 13.`],
      ['$19$', r`This is $N-\phi(N)$. The $+1$ is missing.`],
      ['$18$', r`This subtracts 1 instead of adding it.`],
      ['$21$', r`This adds 2 instead of 1.`],
    ]),
    mc('m4-m3', 'rsa', 'ch8:26-29', 'A toy RSA key is $(e,N)=(5,21)$. Decrypt $C=10$.', r`Factor 21, find $\phi(N)$, then $d$.`, [
      ['$19$', r`Correct. $\phi(21)=12$ and $d=5$. Then $10^2\equiv16$, $10^4\equiv4$ and $10^5\equiv40\equiv19\pmod{21}$.`],
      ['$8$', r`This is $10\cdot5\bmod21$, a product instead of a power.`],
      ['$4$', r`This is $10^4\bmod21$. One more factor of 10 is needed.`],
      ['$10$', 'This is the ciphertext itself.'],
    ]),
    mc('m4-m4', 'dh', 'ch8:21-22', 'Assume $p = 53$ and $g = 17$, $k_A = 5$, $k_B = 7$. What is the Shared key?', r`It equals $g^{k_Ak_B}\bmod p$.`, [
      ['$38$', r`Correct. $K_B=17^7\equiv6$, and $6^5=7776\equiv38\pmod{53}$.`],
      ['$28$', r`This is $40\cdot6=240\equiv28$. Multiplying the public keys adds the exponents.`],
      ['$6$', r`This is Bob's public key $K_B=17^7\bmod53$.`],
      ['$40$', r`This is Alice's public key $K_A=17^5\bmod53$.`],
    ], quoted),
    mc('m4-m5', 'rsa', 'ch7:49;ch8:25-26', r`For $\phi(N)=48$, which value is a valid public exponent?`, r`$48=2^4\cdot3$.`, [
      ['$35$', r`Correct. $35=5\cdot7$ shares no factor with $48$.`],
      ['$9$', r`$\gcd(9,48)=3$.`],
      ['$14$', r`$\gcd(14,48)=2$.`],
      ['$33$', r`$\gcd(33,48)=3$.`],
    ]),
    mc('m4-m6', 'garbled', 'ch9:53', r`The two-bit comparison circuit for $X>Y$ is evaluated with $X=10$ and $Y=01$ (binary). Which term makes the output 1?`, 'Compare the high bits first.', [
      [r`$x_1\wedge\neg y_1$`, r`Correct. $x_1=1$ and $y_1=0$, so the high bits already decide.`],
      [r`$\neg(x_1\oplus y_1)$`, r`The high bits differ, so this is $\neg1=0$.`],
      [r`$x_0\wedge\neg y_0$`, r`$x_0=0$, so this is 0.`],
      [r`$\neg(x_1\oplus y_1)\wedge(x_0\wedge\neg y_0)$`, 'Both factors are 0 for this input.'],
    ]),
    mc('m4-m7', 'dpml', 'ch6:44-49', r`Which $k$ minimizes $5k^2-30k+50$?`, 'Set the derivative to zero.', [
      ['$3$', r`Correct. $10k-30=0$.`],
      ['$6$', r`This is $30/5$. The 2 in $-B/(2A)$ is missing.`],
      ['$-3$', r`The sign is wrong: $-(-30)/10=+3$.`],
      ['$1.67$', r`This is $50/30$. The constant does not affect the minimizer.`],
    ]),
    mc('m4-m8', 'dpml', 'ch6:65-68', r`In the truncated logistic cost $\ln2+(\tfrac12-y)z+\tfrac18z^2$, what is the coefficient of $z$ for a record with $y=1$?`, r`Substitute $y=1$.`, [
      [r`$-\tfrac12$`, r`Correct. $\tfrac12-1=-\tfrac12$.`],
      [r`$\tfrac12$`, 'This is the coefficient for $y=0$.'],
      [r`$\tfrac18$`, 'This is the coefficient of $z^2$.'],
      ['$-1$', r`This forgets the $\tfrac12$ that comes from the Taylor expansion.`],
    ]),
    mc('m4-m9', 'dpml', 'ch6:51-54', r`In the Age and Salary regression, Frank has Age 50 and Salary 90, and the cost of a person is $(\text{Salary}-k\cdot\text{Age})^2$. How does Frank contribute to the sum of costs?`, r`Expand $(90-50k)^2$.`, [
      ['$2500k^2-9000k+8100$', r`Correct. $50^2=2500$, $-2\cdot50\cdot90=-9000$ and $90^2=8100$. The slide shows these numbers in thousands.`],
      ['$2500k^2-4500k+8100$', r`The factor 2 is missing in the middle term.`],
      ['$2500k^2+9000k+8100$', 'The sign of the middle term is wrong.'],
      ['$8100k^2-9000k+2500$', r`Age and Salary are swapped. $k$ is multiplied by Age.`],
    ], quoted),
    mc('m4-m10', 'dpComp', 'ch5:26', r`Four mechanisms with $\varepsilon=0.1,\ 0.2,\ 0.3,\ 0.4$ run on the same database. What total $\varepsilon$ does sequential composition give?`, 'One person affects all four results.', [
      ['$1.0$', 'Correct. Budgets add when the mechanisms use the same data.'],
      ['$0.4$', 'The maximum applies to disjoint data (parallel composition).'],
      ['$0.1$', 'The minimum is never the guarantee.'],
      ['$0.0024$', 'This is the product. Budgets add because the probability ratios multiply.'],
    ]),

    fromFamily('m4-w1', rsaMissingPrime, { p: 7, q: 17, e: 11, M: 3 }),
    fromFamily('m4-w2', eulerPower, { p: 3, q: 11, a: 5, E: 123 }, 'inv'),
    fromFamily('m4-w3', linRegPerturb, { A: 10, B: -40, C: 55, noise: [-2, 4, 5] }, 'effect'),
    fromFamily('m4-w4', logisticTaylor, { z: 1, y: 1, points: [[1, 0], [2, 1], [3, 1]] }),
    fromFamily('m4-w5', grr, { d: 10, a: 4, n: 1000, count: 160 }),
  ],
};
