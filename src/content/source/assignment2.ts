import type { Exam } from '../../types';
import { expr, int, num, part, quoted, r, say, self, step } from '../author';
import { proofs } from '../bank/worked';

// The bank has the same proofs with a longer rubric
function modelOf(id: string, key: string): string {
  const field = proofs.find(q => q.id === id)?.parts.flatMap(p => p.fields).find(f => f.key === key);
  if (field?.kind !== 'self') throw new Error(`No model answer ${id}/${key}`);
  return field.model;
}

const oracleContext = r`We want each user to report a value that has a domain of $d=100$ values, in a way that satisfy $\varepsilon$-local differential privacy for $\varepsilon=\ln4$.`;
const heavyContext = r`There are $n$ users, and each has a value written as a binary string of length $m$. The goal is an LDP protocol that finds the top-$k$ heavy hitters, the $k$ most frequent values, with a feasible number of frequency oracle queries.`;
const adultContext = r`The query is the average age of the records with age > 25 in the Adult dataset. The Laplace mechanism gives 1,000 noisy results on the original data and 1,000 on each of three neighbors. One neighbor removes a record with the oldest age, one removes a record with age 26, and one removes a record with the youngest age. The assignment asks for a program. Here, describe the method.`;

export const assignment2: Exam = {
  id: 'a2',
  kind: 'assignment',
  number: 'Assignment 2',
  title: 'Differential privacy and LDP',
  blurb: 'The questions from Assignment 2 with their original wording and points. From the programming problem, only parts that can be answered on paper are included.',
  minutes: 75,
  questions: [
    quoted('a2-q1', 'dpMech', 'a2:1;ch4:47,52-54', 'Given a dataset of salaries, and assume that all numbers are in the range (0,900K]. What is the sensitivity of each of the following queries?\n\nUse the convention of the slides: neighbors differ by **changing** one record.', 'Imagine the worst single change: one salary goes from almost 0 to 900K.', [
      part('The number of people with salary above 100K.', int('count', 'sensitivity', 1, 1)),
      part(r`The histogram of the number of people with salary in each of (0, 100K], (100K, 200K], $\cdots$, (800K, 900K].`, int('wide', 'sensitivity', 2, 2)),
      part(r`The histogram of the number of people with salary in each of (0, 10K], (10K, 20K], $\cdots$, (890K, 900K].`, int('narrow', 'sensitivity', 2, 2)),
      part('Sum of total salary.', num('sum', 'sensitivity in K', 900, 2)),
      part('The medium salary.', num('median', 'sensitivity in K', 900, 2)),
      part('The mode, i.e., the number which appears most often in the set.', num('mode', 'sensitivity in K', 900, 2)),
    ], {
      formula: r`$S(q)=\max_{D,D'}\|q(D)-q(D')\|_1$ over neighbors $D,D'$`,
      steps: [
        step('Count', 'One person changes the count by at most 1.'),
        step('Both histograms', 'A person who moves to another bin lowers one count by 1 and raises another by 1. The total change is 2, however many bins there are.'),
        step('Sum', 'One salary can move from almost 0 to 900K, so the bound is 900K.'),
        step('Median', 'Take an odd number of people. Half of the others earn almost 0 and half earn 900K. The middle person decides the median, so it can move by 900K.'),
        step('Mode', 'If a value near 0 and the value 900K are almost tied, one person decides which is more frequent. The mode can jump by 900K.'),
      ],
      mistakes: ['Using the number of bins as the sensitivity of a histogram.', 'Expecting the median to be stable. It often is on real data, but global sensitivity looks at the worst case.'],
      note: 'If neighbors differ by **adding or removing** a record, both histograms have sensitivity 1. The other answers stay the same. "Medium" in the assignment means the median.',
    }),
    quoted('a2-q2', 'dpMech', 'a2:1;ch4:40-42', r`Each of $n$ users reports the true yes/no answer with probability $p>\frac12$ and the flipped answer otherwise. $n_1$ users report "yes", and the slides give $\hat\pi=\dfrac{n_1/n-(1-p)}{2p-1}$.`, 'Start with the probability that one user reports "yes".', [
      part(r`Derive the expected error and variance of the best estimate $\hat\pi$ shown in the Slides`,
        self('mean', 'Expected error', `${modelOf('b-proof-rr', 'mean')}\n\nThe expected error is $E(\\hat\\pi)-\\pi=0$, so the estimate is unbiased.`, [[r`Finds $p_{yes}=\pi p+(1-\pi)(1-p)$`, 2], [r`Simplifies $E(\hat\pi)$ to $\pi$, so the expected error is 0`, 2]]),
        self('variance', 'Variance', modelOf('b-proof-rr', 'variance'), [[r`Uses the binomial variance $p_{yes}(1-p_{yes})/n$`, 2], [r`Divides by $(2p-1)^2$`, 2]])),
    ], { formula: r`$p_{yes}=\pi p+(1-\pi)(1-p)$ and $\mathrm{Var}(aX+b)=a^2\,\mathrm{Var}(X)$`, note: r`The variance on Chapter 4 PDF p. 42 has the $\frac14$ in the wrong place. The model answer uses the checked form.`, difficulty: 3 }),
    quoted('a2-q3', 'dpComp', 'a2:1;ch5:26,33-34', 'In the class, we have shown the proof of $\\varepsilon$-Differential Privacy for the Sequential Composition theorem.', 'For parallel composition, ask how many parts one record can be in. For post-processing, sum over the output of the first mechanism.', [
      part('Following that, prove for the Parallel Composition and Postprocessing theorems',
        self('parallel', 'Parallel composition', modelOf('b-proof-par', 'proof'), [['Says that the different record is in exactly one part', 1], ['Writes the joint probability as a product and cancels the unchanged parts', 1], [r`Bounds the rest by $e^{\max\varepsilon_i}$`, 1]]),
        self('post', 'Post-processing', modelOf('b-proof-post', 'proof'), [['Sums over the outputs of the first mechanism', 1], ['States that the second step does not depend on the database', 1], [r`Applies the $\varepsilon$-DP bound to each term`, 1]])),
    ], { formula: r`$\Pr[A(D)=O]\le e^{\varepsilon}\Pr[A(D')=O]$`, note: 'For parallel composition, neighbors differ by adding or removing one record. A changed record could move from one part to another.', difficulty: 3 }),
    quoted('a2-q7', 'ldp', 'a2:1', oracleContext, r`The true value gets weight $e^\varepsilon=4$, and each of the other 99 values gets weight 1.`, [
      part('When using generalized randomized response, what probability should one report the value without change? What probability should one report the value with a change? Please answer using a common fraction.',
        num('keep', 'Without change', 4 / 103, 1), num('change', 'Changed to one specific other value', 1 / 103, 1)),
    ], {
      formula: r`$p=\dfrac{e^\varepsilon}{e^\varepsilon+d-1},\qquad q=\dfrac{1}{e^\varepsilon+d-1}$`,
      steps: [step('Without change', r`$p=\frac{4}{4+99}=\frac4{103}$`), step('With a change', r`Each other value has $q=\frac1{103}$. All 99 of them together have $\frac{99}{103}$.`), step('Check', r`$\frac4{103}+\frac{99}{103}=1$ and $p/q=4=e^\varepsilon$.`)],
      mistakes: ['Using $d$ instead of $d-1$ in the denominator.'],
      note: '"With a change" can also mean any change at all, which has probability 99/103. Write both values in an exam.',
    }),
    quoted('a2-q8', 'ldp', 'a2:1', `${oracleContext} Let $n_v$ be the number of users who really have the value.`, 'Reports of a value come from users who have it and from users who switched to it.', [
      part('When using generalized randomized response, suppose each value is preserved with probability $p$. If a server collects 100,000 responses, among which 3,000 has a particular value. What is the expected number of responses on that value? What is the best estimate of the number of respondents who actually have that value by the server? Please answer with a formula involving $p$.',
        self('expected', 'Expected number of responses', r`A user with another value switches to this one with probability $q=\frac{1-p}{99}$. The expected number of responses is
$$E=n_v\,p+(100000-n_v)\cdot\frac{1-p}{99}.$$`, [[r`Finds $q=(1-p)/99$`, 1], ['Adds the reports from holders and from non-holders', 1]]),
        expr('estimate', 'Best estimate, using only $p$', '(197000+100000*p)/(100*p-1)', ['p'], 2)),
    ], {
      formula: r`$\hat n_v=\dfrac{c-nq}{p-q}$ with $q=\dfrac{1-p}{d-1}$`,
      steps: [
        step('Set the expectation equal to the count', r`$3000=n_vp+(100000-n_v)q$`),
        step('Solve', r`$\hat n_v=\dfrac{3000-100000q}{p-q}$`),
        step('Insert q', r`Multiply the top and bottom by 99: $\hat n_v=\dfrac{297000-100000(1-p)}{99p-(1-p)}=\dfrac{197000+100000p}{100p-1}$.`),
      ],
      mistakes: ['Answering 3,000. Some of those reports come from users who switched.', r`Using $1-p$ instead of $\frac{1-p}{99}$ for one specific value.`],
    }),
    quoted('a2-q9', 'ldp', 'a2:1', oracleContext, r`Changing a user's value changes two bits, so basic RAPPOR spends $\varepsilon/2$ on each.`, [
      part('When using unary encoding, each value is encoded using a 100-bit string with one bit being 1 and the other bits being 0. Every bit is randomly perturbed independently before being transmitted. When using the basic Rappor protocol, what is the probability that a 1-bit is not changed? What is the probability that a 0-bit is not changed?',
        num('one', '1-bit not changed', 2 / 3, 1), num('zero', '0-bit not changed', 2 / 3, 1)),
    ], { formula: r`$\dfrac{e^{\varepsilon/2}}{e^{\varepsilon/2}+1}$ for both bits`, steps: [step('Insert the budget', r`$e^{\varepsilon/2}=\sqrt4=2$, so the probability is $\frac{2}{2+1}=\frac23$ for both.`)], mistakes: [r`Using $e^\varepsilon$ instead of $e^{\varepsilon/2}$, which gives $\frac45$.`] }),
    quoted('a2-q10', 'ldp', 'a2:1', oracleContext, 'This protocol treats 1-bits and 0-bits differently, because there are many more 0-bits.', [
      part('When using the Optimized Unary Encoding protocol, what is the probability that a 1-bit is not changed? What is the probability that a 0-bit is not changed?',
        num('one', '1-bit not changed', 1 / 2, 1), num('zero', '0-bit not changed', 4 / 5, 1)),
    ], { formula: r`1-bit: $\dfrac12$. 0-bit: $\dfrac{e^\varepsilon}{e^\varepsilon+1}$.`, steps: [step('1-bit', r`Always $\frac12$.`), step('0-bit', r`$\frac{4}{4+1}=\frac45$`), step('Check', r`$\dfrac{\frac12\cdot\frac45}{\frac12\cdot\frac15}=4=e^\varepsilon$`)], mistakes: ['Swapping the two. The many 0-bits are kept more often, which lowers the noise.'] }),
    quoted('a2-q12', 'ldp', 'a2:1-2', r`${heavyContext}

**Straw man protocol.** A value is divided into $g$ equal-size segments, each of length $s=m/g$. Each user reports one random segment. The aggregator queries every length-$s$ string in each segment, and the frequent patterns form $C_1,\dots,C_g$. The candidate set is $C=C_1\times C_2\times\cdots\times C_g$. Finally, the aggregator queries the strings in $C$.

Assume that the $k$ most frequent patterns are kept in each segment. The assignment does not fix this number.`, r`A segment with $m/g$ bits has $2^{m/g}$ possible patterns.`, [
      part('What is the number of total frequency oracle queries using this protocol?', expr('queries', 'In terms of $g$, $m$ and $k$', 'g*2^(m/g)+k^g', ['g', 'm', 'k'], 2)),
      part('What is the size of the candidate set $C$ for top-$k$ hevay hitter discovery?', expr('size', 'In terms of $g$ and $k$', 'k^g', ['g', 'k'], 2)),
    ], {
      steps: [step('Segments', r`$g$ segments with $2^{m/g}$ patterns each: $g\cdot2^{m/g}$ queries.`), step('Candidates', r`One of $k$ patterns is chosen for each of $g$ segments: $|C|=k^g$.`), step('Total', r`$g\cdot2^{m/g}+k^g$, or in general $g\cdot2^{m/g}+\prod_i|C_i|$.`)],
      mistakes: ['Leaving out the final queries on $C$.', r`Writing $g\cdot k$ for the Cartesian product.`],
    }),
    quoted('a2-q15', 'ldp', 'a2:2', r`${heavyContext}

**Segment pair protocol.** Each user reports a pair of two randomly chosen segments out of $g$. The aggregator first finds the frequent patterns in each segment of $m/g$ bits. Then, for each pair $i,j$, it queries the values in $C_i\times C_j$. A value is a candidate only if every pair of its segments is frequent.

Assume again that $k$ patterns are kept per segment, and do not count a final check of the joined candidates.`, r`There are $\binom g2=\frac{g(g-1)}2$ pairs of segments.`, [
      part('What is the number of total frequency oracle queries using this protocol?', expr('queries', 'In terms of $g$, $m$ and $k$', 'g*2^(m/g)+g*(g-1)/2*k^2', ['g', 'm', 'k'], 2)),
      part('What is the expected number of user reports on each pair of segments?', expr('reports', 'In terms of $n$ and $g$', '2*n/(g*(g-1))', ['n', 'g'], 2)),
    ], {
      steps: [step('Single segments', r`$g\cdot2^{m/g}$ queries, as in the straw man protocol.`), step('Pairs', r`Each of the $\binom g2$ pairs needs $k\cdot k$ queries.`), step('Total', r`$g\cdot2^{m/g}+\binom g2k^2$`), step('Reports', r`$n$ users choose among $\binom g2$ pairs: $n/\binom g2=\dfrac{2n}{g(g-1)}$.`)],
      mistakes: ['Counting ordered pairs, which doubles the number.'],
    }),
    quoted('a2-q18', 'ldp', 'a2:2', r`**Prefix Extending protocol.** Assume you want to identify $k=150$ most frequent values using the Prefix Extending protocol. The input domain $D$ is 15 bytes (i.e., 120 bits), and you want to limit the total number of frequency oracle queries to no more than $2^{28}$.`, r`Extending $150$ prefixes by $t$ bits costs $150\cdot2^t$ queries.`, [
      say('How to design the Prefix Extending protocol?', 'Design', r`Split the users into groups, one per round. Round 1 finds the 150 most frequent 12-bit prefixes with $2^{12}$ queries. Each of the next six rounds extends the 150 kept prefixes by 18 bits and again keeps the best 150. The lengths are $12,30,48,66,84,102,120$. The total is
$$2^{12}+6\cdot150\cdot2^{18}=235{,}933{,}696$$
which is below $2^{28}=268{,}435{,}456$. Other designs are fine if the lengths reach 120 bits and the total stays within the limit. Fewer rounds are better, because each round then has more users.`, [['Keeps the top 150 prefixes and extends them round by round', 1], ['Chooses lengths that reach 120 bits', 1], [r`Shows that the total is at most $2^{28}$`, 1]]),
      say('Which frequency oracles can be used to achieve high accuracy?', 'Frequency oracles', r`Optimized Local Hashing (OLH) or Optimized Unary Encoding (OUE). Their variance is about $\dfrac{4e^\varepsilon}{n(e^\varepsilon-1)^2}$ and does not grow with the domain size. The domains here are very large, up to $2^{120}$ strings. OUE would need one bit per string, so **OLH** is the practical choice because its reports are short. Generalized randomized response is not suitable, since its variance grows with the domain.`, [['Names OLH or OUE', 2], ['Says that the variance does not depend on the domain size', 1], ['Prefers OLH for a large domain because of the short reports', 1]]),
    ], { mistakes: [r`Extending by 20 bits. That costs $150\cdot2^{20}\approx1.57\cdot10^8$ per round, so two rounds already pass $2^{28}$.`], difficulty: 3 }),
    quoted('a2-q22', 'dpMech', 'a2:2;ch4:19-22,47', adultContext, 'What does the definition of DP compare for each output?', [
      say('In each of the above 4 groups of 1,000 results, round each number to two decimal places, define a measure and utilize it to validate that each of the last 3 groups of results and the original results are 0.5-indistinguishable.', 'Measure and check', r`For each rounded value $o$, estimate $\hat P_D(o)$ as the number of results equal to $o$ divided by 1,000, and do the same for the neighbor $D'$. The measure is the largest log ratio:
$$\max_o\left|\ln\frac{\hat P_D(o)}{\hat P_{D'}(o)}\right|\le0.5$$
Check it for each of the three neighbors. Use only values, or merged bins, that have enough results in both groups. Rare values give unreliable ratios, and a zero count gives none. Small violations can come from sampling, so this check supports the claim but does not prove it. The proof is the noise scale $S/\varepsilon$.`, [['Estimates the output probabilities from the counts', 2], [r`Compares the ratio in both directions with $e^{0.5}$, or the log ratio with 0.5`, 3], ['Handles rare or empty values', 1]]),
      say(r`Define another measure and utilize it to justify that the distortion of the 4,000 results for $\varepsilon=1.0$ is less than that of $\varepsilon=0.5$.`, 'Distortion', r`Use the mean absolute error $\frac1{4000}\sum|\text{noisy}-\text{true}|$ or the mean squared error. For Laplace noise with scale $S/\varepsilon$, the expected absolute error is $S/\varepsilon$ and the expected squared error is $2S^2/\varepsilon^2$. Going from $\varepsilon=0.5$ to $\varepsilon=1.0$ should halve the absolute error and divide the squared error by 4.`, [['Defines an error measure against the true answer', 3], [r`Connects it to the scale $S/\varepsilon$`, 2], ['Says which result is expected for the two budgets', 2]]),
    ], { note: 'Removing the youngest record does not change the answer, because that person is not older than 25. With a fixed noise scale, both groups then have the same distribution.', difficulty: 3 }),
    quoted('a2-q25', 'dpMech', 'a2:2;ch5:15-20', 'The query is the most frequent "Education" value in the Adult dataset. The points for this question were chosen by this app.', 'Define a score for each possible output, then its sensitivity.', [
      say(r`Design an Exponential mechanism to ensure $\varepsilon$-differential privacy for the query.`, 'Mechanism', r`The outputs are the 16 education values. The score is $w(D,o)$ = number of records in $D$ with education $o$. Adding, removing or changing one record changes each score by at most 1, so $\Delta=1$. Return $o$ with probability
$$\Pr[o]=\frac{e^{\varepsilon w(D,o)/2}}{\sum_{o'}e^{\varepsilon w(D,o')/2}}.$$
When programming it, subtract the largest score from all scores first, so that the exponentials do not overflow. The probabilities stay the same.`, [['Lists the possible outputs', 1], ['Uses the count as the score', 2], [r`States $\Delta=1$`, 1], [r`Gives probabilities proportional to $e^{\varepsilon w/(2\Delta)}$`, 2]]),
    ], { mistakes: ['Returning the most frequent value itself. A deterministic answer is not private.', 'Forgetting the 2 in the exponent.'] }),
  ],
};
