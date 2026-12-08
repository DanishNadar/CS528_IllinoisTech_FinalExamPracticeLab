import type { SourceRef } from '../types';
import { parseRefs } from './catalog';
import { r } from './author';

export interface Correction { title: string; refs: SourceRef[]; slide: string; verified: string; matters: boolean }

const item = (title: string, refs: string, slide: string, verified: string, matters = false): Correction =>
  ({ title, refs: parseRefs(refs), slide, verified, matters });

// Entries marked true change a number or a formula you may have to use
export const corrections: Correction[] = [
  item('Age/Salary regression constant', 'ch6:49-50', r`The summed objective ends in $+95599$, which is later rounded to 96.`, r`$95^2+135^2+107^2+130^2+170^2+90^2=92599$, or about 92.6 after rounding. The slope $59016/(2\cdot10055)\approx2.935$ does not change, because the constant does not affect the minimizer.`, true),
  item('Randomized response variance', 'ch4:42', r`The $\tfrac14$ in the coin-flip term appears inside the denominator.`, r`$$\mathrm{Var}(\hat\pi)=\frac{\pi(1-\pi)}{n}+\frac1n\left[\frac{1}{16(p-\frac12)^2}-\frac14\right]$$ At $p=1$ the second term must be 0, and this form gives 0.`, true),
  item('Exponential mechanism example', 'ch5:22', r`$2(\log4+3)/\varepsilon$ is given as $6.8/\varepsilon$.`, r`With the natural logarithm, $2(\ln4+3)\approx8.77$, so the bound is $\text{OPT}-8.77/\varepsilon$.`, true),
  item('Laplace as an exponential mechanism', 'ch5:23', 'The exponent is written without a minus sign.', r`The probability is proportional to $\exp(-\varepsilon|f(D)-O|/(2\Delta))$, so that outputs farther away are less likely.`),
  item('Noise in a group total', 'ch5:44', r`The total is written with noise $2\,\mathrm{Lap}(1/\varepsilon)$.`, r`It is the sum of two independent $\mathrm{Lap}(1/\varepsilon)$ draws, with variance $4/\varepsilon^2$. Doubling a single draw would give $8/\varepsilon^2$. The slide's total of $12/\varepsilon^2$ uses the correct $4/\varepsilon^2$.`, true),
  item('Sensitivity depends on the neighbors', 'ch4:19,53-54;a2:1', 'SUM has sensitivity $b-a$ and a histogram has sensitivity 2, while other slides describe neighbors by the presence or absence of a record.', r`Both values are for **replacing** a record. For adding or removing a record, SUM has $\max(|a|,|b|)$ and a histogram has 1. State the definition you use. Every sensitivity question in this app does.`, true),
  item('One-time pad example', 'ch7:20', '`buy` + `xqr` is shown as `zmq`.', "With the lecture's convention (a = 1), b + x = z, u + q = l and y + r = q, so the result is `zlq`."),
  item('HMAC inner pad', 'ch7:40', 'The inner pad is shown as `0x3c3c…`.', 'The standard uses `0x36` repeated for the inner pad and `0x5c` for the outer pad.'),
  item('Definition of congruence', 'ch8:14', r`$a\equiv b\pmod n$ is written as $a-b\mid n$.`, r`It should be $n\mid(a-b)$: $n$ divides the difference.`, true),
  item('RSA modulus', 'ch8:24', 'RSA is described as exponentiation modulo a prime.', r`RSA works modulo the **composite** $N=pq$. Diffie–Hellman is the one that uses a prime modulus.`, true),
  item('OT key assignment', 'ch9:39-40', r`One index is printed as $c-1$.`, r`The oblivious key is $pk_{1-c}$, as on PDF p. 39. For $c=0$ the index $c-1$ would be negative.`),
  item('OT receiver simulator', 'ch9:41', r`The simulator picks $b_c$ as a random bit.`, r`The simulator for the receiver gets the receiver's real output $b_c$ and should use it. Only the ciphertext for $b_{1-c}$ has to be faked.`, true),
  item('Monotonicity', 'ch2:53', 'Further generalization "does not increase privacy".', 'The property needed is that further generalization does not **reduce** privacy: the table stays $k$-anonymous or $l$-diverse.'),
  item('Degree anonymization recurrence', 'ch3:46;a1:2', r`$D_A(1,i)$ is written only with the split $k\le t\le i-k$.`, r`For $i<2k$ no split is possible, so the base case is $D_A(1,i)=C(1,i)$. For larger $i$, the one-group option $C(1,i)$ must also be allowed. With additions only, the target of a group is its largest degree.`, true),
];
