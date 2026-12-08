import type { Exam } from '../../types';
import { expr, int, num, part, pick, quoted, r, say, self, step } from '../author';

const yesNo = ['Yes', 'No'];

export const chapters2and3: Exam = {
  id: 'ch23',
  kind: 'slides',
  number: 'Chapters 2 and 3',
  title: 'Data and graph anonymization',
  blurb: 'Questions asked on the slides about k-anonymity, choosing a generalization, attacks on anonymized networks and realizable degree sequences.',
  minutes: 35,
  questions: [
    quoted('s2-link', 'anon', 'ch2:17', 'In a $k$-anonymous table, each record is indistinguishable from at least $k-1$ other records. These records form an equivalence class.', 'How many records could belong to the person?', [
      part('What is the probability/confidence of ensuring a correct linking?', expr('max', 'Upper bound, in terms of $k$', '1/k', ['k'], 1)),
    ], { steps: [step('One class', r`The attacker finds the right class but cannot tell its records apart. The class has at least $k$ records, so the confidence is at most $1/k$.`)], mistakes: ['Applying this to the sensitive value. If all records in the class have the same disease, the attacker learns it with certainty.'] }),
    quoted('s2-pick', 'anon', 'ch2:23-25', `The original table has ZIP codes 13053 and 13067, ages 28, 29, 36 and 37, and four nationalities. Two 2-minimal generalizations are shown on the slide:

- **Left table:** ZIP at level 0 of 3, Age at level 2 of 3 (\`< 40\`), Nationality at level 2 of 2 (\`*\`)
- **Right table:** ZIP at level 2 of 3 (\`130**\`), Age at level 1 of 3 (\`< 30\`, \`3*\`), Nationality at level 1 of 2 (American, Asian)`, 'First avoid unnecessary generalization. Then compare the average level.', [
      say('There are many $k$-anonymizations. Which to pick?', 'Solution 1', 'The ones that do not generalize the data more than needed. A **$k$-minimal generalization** is a $k$-anonymization that is not a generalization of another $k$-anonymization.', [['Names or defines the $k$-minimal generalization', 1]]),
      part('There are many $k$-minimal generalizations. Which to pick?',
        num('left', 'Distortion of the left table', 5 / 9, 1, 0.01), num('right', 'Distortion of the right table', 0.5, 1),
        pick('better', 'Table to pick', ['Left table', 'Right table'], 'Right table', 1)),
    ], {
      formula: r`$D=\dfrac{1}{\text{number of attributes}}\sum_i\dfrac{\text{current level}_i}{\text{maximum level}_i}$`,
      steps: [step('Left', r`$\frac13\left(\frac03+\frac23+\frac22\right)=\frac59\approx0.56$`), step('Right', r`$\frac13\left(\frac23+\frac13+\frac12\right)=0.5$`), step('Choose', 'Solution 2 is the $k$-minimal distortion: the $k$-minimal generalization with the least distortion. That is the right table.')],
    }),
    quoted('s3-publish', 'anon', 'ch3:5-6', 'A social network is a graph of people and their relationships.', 'Think about analyses that need the whole graph, and then about three kinds of disclosure.', [
      say('Why publish social networks?', 'Uses', 'Statisticians want to analyze properties of the network. Examples are the degree distribution, motifs, community structure and centrality, how information or epidemics spread, robustness and connectivity, and homophily.', [['Says that the data is useful for analysis', 1], ['Gives two examples', 1]]),
      say('What should be protected? (or privacy breaches) on graph data', 'Privacy breaches', '- **Identity disclosure:** finding out which node is Alice\n- **Link disclosure:** finding out that Alice and Bob are connected\n- **Content disclosure:** finding out attribute data of a node, for example that Alice is HIV positive', [['Identity disclosure', 1], ['Link disclosure', 1], ['Content disclosure', 1]]),
    ]),
    quoted('s3-passive', 'anon', 'ch3:13-19', `An email network is published without names. The edges are Alice–Bob, Alice–Cathy, Alice–Ed, Bob–Cathy, Bob–Ed, Bob–Fred, Cathy–Diane, Cathy–Fred, Cathy–Grace and Diane–Grace.

Cathy finds her own node, because it is the only one with degree 5. Alice finds hers, because it is the only one with degree 3. Now consider that Alice and Cathy share their knowledge about the anonymized network.`, 'Who is connected to both of them? Who is the last contact of Alice?', [
      say('What can they learn about the other individuals?', 'What they learn', 'Only Bob has exchanged emails with both of them, so his node is identified. Alice has contacts only with Bob, Cathy and Ed, so her remaining neighbor is Ed. The published graph has an edge between these two nodes, so Alice and Cathy learn that Bob and Ed are connected.', [['Identifies Bob as the common neighbor', 1], ['Identifies Ed as the remaining neighbor of Alice', 1], ['Learns that Bob and Ed are connected', 1]]),
    ]),
    quoted('s3-active', 'anon', 'ch3:26-29', r`In an active attack, the attacker creates $k$ fake users $X=\{x_1,\dots,x_k\}$ before the graph is published. Each $x_i$ is linked to a real target $w_i$. The edges $(x_i,x_{i+1})$ form a path, and all other edges inside $X$ are added with probability 0.5. After publication, the attacker looks for $X$ in the anonymized graph.`, 'What must be true about the subgraph of fake users so that the attacker can find it and tell its nodes apart?', [
      say('Why does it work?', 'Why the attack works', 'Three facts hold with high probability:\n\n- No other set of nodes $S$ has a subgraph $G[S]$ isomorphic to $G[X]$, so there is no confusion with real users.\n- $G[X]$ can be found efficiently, because the path allows a search that stops early on wrong nodes.\n- $G[X]$ has no non-trivial automorphism, so the attacker knows which node is which $x_i$.\n\nThe links from $x_i$ then identify the targets $w_i$, and the edges between targets can be read off.', [['The fake subgraph is unique', 1], ['It can be found efficiently', 1], ['It has no non-trivial automorphism', 1]]),
    ]),
    quoted('s3-means', 'anon', 'ch3:33', 'Before a graph is anonymized, the privacy goal and the attacker must be defined.', 'List goals first, then background knowledge.', [
      say('What do you want to protect ?', 'Goals', 'Protection against node re-identification, edge disclosure, or disclosure of private attributes.', [['Names two of: nodes, edges, private attributes', 1]]),
      say('What can attacker use to break anonymity?', 'Background knowledge', 'Attributes, the degree of a node, the degrees of its neighbors, the subgraph of neighboring nodes, or structural knowledge beyond the neighbors.', [['Names the degree', 1], ['Names one more kind of knowledge', 1]]),
    ]),
    quoted('s3-degree', 'anon', 'ch3:40-41', 'Assume that adversary A knows that B has 327 connections in a social network. The graph is released without names. If only one node has degree 327, A can identify B.', 'Use the idea of $k$-anonymity, with the degree as the quasi-identifier.', [
      say('How to protect?', 'Protection', 'Use $k$-degree anonymity: change the graph, for example by adding edges, until every node has the same degree as at least $k-1$ other nodes. Then at least $k$ nodes share the degree of B, and A cannot tell which one is B.', [['Names $k$-degree anonymity', 1], ['Says that every degree is shared by at least $k$ nodes', 1]]),
    ]),
    quoted('s3-real', 'anon', 'ch3:48-49', 'A degree sequence $d$ is realizable if there exists a simple undirected graph with nodes having degree sequence $d$. Not all vectors of integers are realizable degree sequences.', 'Each edge adds 2 to the sum of the degrees.', [
      part('E.g., $d = \\{4,2,2,2,1\\}$ ?', int('sum', 'Sum of the degrees', 11, 1), pick('ok', 'Realizable', yesNo, 'No', 1)),
      say('How can we decide?', 'Test', r`Use the Erdős–Gallai theorem. Sort the degrees in descending order. The sequence is realizable if and only if the sum is even and, for every $1\le l\le n-1$,
$$\sum_{i=1}^{l}d(i)\le l(l-1)+\sum_{i=l+1}^{n}\min\{l,d(i)\}.$$`, [['The sum must be even', 1], ['States the Erdős–Gallai inequality', 2]]),
      say("If the degree sequence $d'$ is NOT realizable?", 'What to do then', 'Convert it into a sequence that is realizable and still $k$-anonymous. For example, change some degrees a little, anonymize again and repeat the test.', [['Changes it into a realizable, $k$-anonymous sequence', 1]]),
    ]),
  ],
};

export const chapters4and5: Exam = {
  id: 'ch45',
  kind: 'slides',
  number: 'Chapters 4 and 5',
  title: 'Differential privacy',
  blurb: 'Questions asked on the slides: intersection attacks, the parts of the DP definition, randomized response, sensitivity, the exponential mechanism and the BMI problem.',
  minutes: 60,
  questions: [
    quoted('s4-intersect', 'anon', 'ch4:11', `Two hospitals publish 4-anonymous and 6-anonymous tables. These are the classes that match a 28-year-old with ZIP 13012:

| Hospital | ZIP | Age | Conditions in the class |
|---|---|---|---|
| 1 | \`130**\` | < 30 | AIDS, Heart Disease, Viral Infection, Viral Infection |
| 2 | \`130**\` | < 35 | AIDS, Tuberculosis, Flu, Tuberculosis, Cancer, Cancer |

Alice is 28 and zip=13012, and visited both hospitals.`, 'Which condition appears in both classes?', [
      part('What info can you infer?', pick('condition', "Alice's condition", ['AIDS', 'Heart Disease', 'Tuberculosis', 'Viral Infection'], 'AIDS', 1),
        self('why', 'Reason', 'Alice is in both classes, and AIDS is the only condition in both. This is an intersection attack: each table is $k$-anonymous alone, but the two releases together reveal her condition.', [['Intersects the two classes', 1], ['Says that several releases together can break anonymity', 1]])),
    ], { note: 'This assumes that Alice visited both hospitals for the same condition.' }),
    quoted('s4-audit', 'dpMech', 'ch4:12-13', 'A database of PhD students answers queries and refuses those that ask for one person directly. Xi is female and a 1st year PhD student. All other 1st year PhD students are male. The query "Max sensitive value of males?" gets the answer 2. The query "Max sensitive value of 1st year PhD students?" gets the answer 3.', 'Can one of the male students have the value 3?', [
      part("Q1: Xi's sensitive value?", int('xi', 'value', 3, 2)),
      say('How to address this issue?', 'Solution', 'Checking every new query against the whole history is too hard: the general problem is NP-hard. Use a definition that limits what any answer can reveal, whatever else the attacker knows. That is differential privacy: answers are randomized, and the privacy loss of several queries adds up in a controlled way.', [['Says that checking all past queries is infeasible', 1], ['Names differential privacy or randomized answers', 1]]),
    ], { steps: [step('Combine the answers', 'Some 1st year student has the value 3. No male has more than 2, so it is the only woman among them, Xi.')] }),
    quoted('s4-def', 'dpMech', 'ch4:19-22', r`An algorithm $A$ satisfies $\varepsilon$-differential privacy if, for every pair of inputs $D_1,D_2$ that differ in one row and for every output $O$, $\Pr[A(D_1)=O]\le e^\varepsilon\Pr[A(D_2)=O]$.`, 'Each condition answers one possible attack.', [
      say('Why differ in one row?', 'One row', 'It simulates the presence or absence of a single record. The output is then almost equally likely with or without any one person.', [['Presence or absence of one person', 1]]),
      say('Why all pairs of datasets?', 'All pairs', "The guarantee holds no matter what the other records are. The adversary may even know all the other records.", [['Holds whatever the other records are', 1], ['Adversary may know all other records', 1]]),
      say('Why all outputs?', 'All outputs', 'The adversary should not be able to distinguish whether the input was $D_1$ or $D_2$, no matter what the output is. If one output were possible only for $D_1$, seeing it would reveal the input.', [['No output may give the input away', 1]]),
    ]),
    quoted('s4-survey', 'dpMech', 'ch4:33-35', '$n$ users were asked a sensitive (disease) "yes/no" question. The surveyor wants to compute the fraction $\\pi$ who answer "yes". Users don\'t trust the surveyor.', 'The users can change their answers before sending them.', [
      say('What should the users do?', 'Method', r`Each user flips a coin that shows heads with probability $p>\frac12$. On heads, the user reports the true answer. On tails, the user reports the opposite. The surveyor can never be sure about one person, but can still estimate $\pi$ from all reports. This satisfies $\varepsilon$-DP with $\varepsilon=\ln\frac{p}{1-p}$.`, [['Randomize the answer before sending it', 1], ['Describes the coin: truth with probability $p$, otherwise flipped', 1], ['Says that the fraction can still be estimated', 1]]),
    ]),
    quoted('s4-estimate', 'dpMech', 'ch4:40-42', r`In randomized response, users tell the truth with probability $p$ and flip their answer otherwise. $n_1$ out of $n$ users answered "yes". $\pi$ is the true fraction of users answering "yes". Write $x$ for $n_1/n$.`, r`A report is "yes" with probability $\pi p+(1-\pi)(1-p)$.`, [
      part(r`What is the best estimate for $\pi$ ?`, expr('estimate', r`$\hat\pi$ in terms of $x$ and $p$`, '(x-(1-p))/(2*p-1)', ['x', 'p'], 2)),
      part(r`$E(\hat\pi) =$`, pick('mean', 'value', [r`$\pi$`, '$x$', r`$\pi p$`, r`$\pi(2p-1)$`], r`$\pi$`, 1)),
    ], {
      steps: [step('Expected share of "yes"', r`$x\approx\pi p+(1-\pi)(1-p)=\pi(2p-1)+(1-p)$`), step('Solve', r`$\hat\pi=\dfrac{x-(1-p)}{2p-1}$`), step('Expectation', r`$E(\hat\pi)=\dfrac{\pi(2p-1)+(1-p)-(1-p)}{2p-1}=\pi$, so the estimate is unbiased.`)],
      mistakes: ['Using $x$ itself as the estimate. It is biased toward one half.'],
      note: 'The slide marks the mean and the variance as an exercise. Assignment 2 asks for both, and the full derivation is in that set.',
    }),
    quoted('s4-noise', 'dpMech', 'ch4:45,47-50', 'A function outputs a real number. Its output is randomized by adding noise drawn from some distribution.', 'The ratio of the noise density at two nearby points must stay bounded everywhere.', [
      say('What type of distributions?', 'Distribution', r`A heavy-tailed one, such as the Laplace distribution with density proportional to $\exp(-|\eta|/\lambda)$. Its density changes by a bounded factor when it is shifted, even far from the center.`, [['Names the Laplace distribution or a heavy tail', 1]]),
      part('How Much Noise for Privacy?', expr('scale', r`$\lambda$ in terms of the sensitivity $S$ and $\varepsilon$ (type eps)`, 'S/eps', ['S', 'eps'], 1)),
      say('Proofs?', 'Proof', r`Let $D,D'$ be neighbors and $O$ any output. With $\lambda=S/\varepsilon$,
$$\frac{\Pr[A(D)=O]}{\Pr[A(D')=O]}=\frac{e^{-|O-q(D)|/\lambda}}{e^{-|O-q(D')|/\lambda}}\le e^{|q(D)-q(D')|/\lambda}\le e^{S/\lambda}=e^\varepsilon.$$
The first inequality is the triangle inequality, and the second uses the definition of sensitivity.`, [['Writes the ratio of the two Laplace densities', 1], ['Uses the triangle inequality', 1], [r`Uses $|q(D)-q(D')|\le S$ and $\lambda=S/\varepsilon$`, 1]]),
    ]),
    quoted('s4-count', 'dpMech', 'ch4:52', 'The column Disease (Y/N) has the values Y, Y, N, Y, N, N. The query is the number of people having the disease.', 'How much can one person change the count?', [
      part('Sensitivity = ?', int('s', 'sensitivity', 1, 1)),
    ], { steps: [step('One person', r`One person changes the count by at most 1. Return $3+\eta$ with $\eta\sim\mathrm{Lap}(1/\varepsilon)$.`)] }),
    quoted('s4-sum', 'dpMech', 'ch4:53', 'The query is SUM. Suppose all values $x$ are in $[a,b]$. Neighbors differ by **changing** one record, as on the slide.', 'Move one value from one end of the range to the other.', [
      part('Sensitivity = ?', expr('s', 'In terms of $a$ and $b$', 'b-a', ['a', 'b'], 1)),
    ], { steps: [step('One person', r`Changing one value from $a$ to $b$ changes the sum by $b-a$. Return $\mathrm{SUM}(D)+\eta$ with $\eta\sim\mathrm{Lap}((b-a)/\varepsilon)$.`)], note: r`If neighbors differ by adding or removing a record, the sensitivity is $\max(|a|,|b|)$.` }),
    quoted('s4-hist', 'dpMech', 'ch4:54', r`Suppose each entry in $D$ takes values in $\{c_1,\dots,c_n\}$. Histogram$(D)=\{m_1,\dots,m_n\}$, where $m_i$ is the number of entries in $D$ with value $c_i$. Neighbors differ by **changing** one record, as on the slide.`, 'How many bins does one changed entry affect?', [
      part('Sensitivity = ?', int('s', 'sensitivity', 2, 1)),
    ], { steps: [step('One changed entry', r`Changing an entry from $c_i$ to $c_j$ lowers $m_i$ by 1 and raises $m_j$ by 1, so the total change is 2. Add independent $\mathrm{Lap}(2/\varepsilon)$ noise to each count.`)], note: 'If neighbors differ by adding or removing a record, the sensitivity is 1.' }),
    quoted('s5-exp', 'dpMech', 'ch5:14-19', 'Consider some function $f$ whose outputs may be categories instead of numbers.', 'Give every possible output a score that says how good it is for $D$.', [
      say('How to construct a differentially private version of $f$?', 'Mechanism and proof', r`Define a score $w(D,O)$ for each output $O$, and let $\Delta$ be its sensitivity. Return $O$ with probability proportional to $e^{\varepsilon w(D,O)/(2\Delta)}$. This is the exponential mechanism.

Proof of $\varepsilon$-DP for neighbors $D,D'$: the numerator $e^{\varepsilon w(D,O)/(2\Delta)}$ changes by a factor of at most $e^{\varepsilon/2}$, because $w$ changes by at most $\Delta$. Each term of the normalizing sum also changes by at most $e^{\varepsilon/2}$, and so does the sum. Together the ratio is at most $e^{\varepsilon/2}\cdot e^{\varepsilon/2}=e^\varepsilon$.`, [['Defines a score and its sensitivity', 1], [r`Gives probabilities proportional to $e^{\varepsilon w/(2\Delta)}$`, 1], [r`Bounds the numerator by $e^{\varepsilon/2}$`, 1], [r`Bounds the normalizing sum by $e^{\varepsilon/2}$ and combines both`, 1]]),
    ]),
    quoted('s5-utility', 'dpMech', 'ch5:20-22', r`The exponential mechanism answers "What is the most common nationality?" The score is $w(D,\text{nationality})$ = number of people in $D$ having that nationality.`, 'How does the probability change when the score drops by 10?', [
      say('Often give strong utility guarantees, why?', 'Utility', 'It discounts outcomes exponentially with respect to the utility score. An output that is much worse than the best one has a tiny probability.', [['Bad outputs become exponentially unlikely', 1]]),
      part('What is sensitivity of $w$?', int('s', 'sensitivity', 1, 1)),
      say('Q: What will the output look like?', 'Output', r`One nationality, chosen at random. It is the most common one, or one with nearly as many people, with high probability. No count is released. For 4 nationalities, the output has at least $\text{OPT}-2(\ln4+3)/\varepsilon\approx\text{OPT}-8.77/\varepsilon$ people with probability at least $1-e^{-3}\approx0.95$.`, [['A single nationality, not a count', 1], ['Very likely one that is close to the most common', 1]]),
    ], { note: r`The slide on PDF p. 22 gives $6.8/\varepsilon$. With the natural logarithm the value is $8.77/\varepsilon$.` }),
    quoted('s5-bmi', 'dpComp', 'ch5:39-47', `A table has the columns Sex, Height and Weight. The queries are:

- #Males with BMI < 25
- #Males
- #Females with BMI < 25
- #Females

The error of a query is the expected squared difference between the true and the noisy answer. Neighbors differ by adding or removing one record.`, r`Start with $\varepsilon/4$ for each query. Then look for disjoint groups.`, [
      say(r`Design an $\varepsilon$-differentially private algorithm that can answer all these questions.`, 'Algorithm 1', r`Computing the BMI from height and weight changes one row into one row, so it has stability 1. Each count has sensitivity 1. Give each of the 4 queries the budget $\varepsilon/4$ and add $\mathrm{Lap}(4/\varepsilon)$ to each count. Sequential composition gives $\varepsilon$-DP.`, [[r`Splits the budget into $\varepsilon/4$ per query`, 1], [r`Adds $\mathrm{Lap}(4/\varepsilon)$`, 1], ['Uses sequential composition', 1]]),
      part('What is the total error?', expr('error1', r`Algorithm 1, in terms of $\varepsilon$ (type eps)`, '128/eps^2', ['eps'], 2)),
      part('Can we improve the utility?',
        self('better', 'Algorithm 2', r`Yes. Ask for four **disjoint** counts: males with BMI < 25, males with BMI ≥ 25, and the same for females. One person is in only one of them, so parallel composition allows the full budget $\varepsilon$ for each count, with noise $\mathrm{Lap}(1/\varepsilon)$. Add two noisy counts to get #Males, and two to get #Females. This is post-processing and costs no budget.`, [['Uses disjoint groups', 1], [r`Uses parallel composition with $\mathrm{Lap}(1/\varepsilon)$`, 1], ['Gets the totals by adding noisy counts', 1]]),
        expr('error2', r`Total error of Algorithm 2 (type eps)`, '12/eps^2', ['eps'], 2)),
    ], {
      formula: r`The variance of $\mathrm{Lap}(\lambda)$ is $2\lambda^2$.`,
      steps: [step('Algorithm 1', r`$4\cdot2\left(\frac4\varepsilon\right)^2=\frac{128}{\varepsilon^2}$`), step('Algorithm 2', r`The two BMI < 25 counts have variance $\frac2{\varepsilon^2}$ each. The two totals add two independent noises, so they have $\frac4{\varepsilon^2}$ each. Total: $\frac{2+4+2+4}{\varepsilon^2}=\frac{12}{\varepsilon^2}$.`)],
      mistakes: ['Using parallel composition for the original four queries. They overlap: a man with BMI < 25 is in two of them.'],
      difficulty: 3,
    }),
  ],
};

export const chapter6: Exam = {
  id: 'ch6',
  kind: 'slides',
  number: 'Chapter 6',
  title: 'Private machine learning',
  blurb: 'Questions and examples from the slides: the cancer table, the Age and Salary regression with its original data, logistic regression and unbounded noisy objectives.',
  minutes: 40,
  questions: [
    quoted('s6-ml', 'dpml', 'ch6:2', 'The lecture starts with three definitions, by Samuel, Schapire and Murphy.', 'What is learned, and what is it used for?', [
      say('What is Machine Learning (ML)?', 'Definition', 'Methods that learn from data without being explicitly programmed for the task. They detect patterns in past observations and use them to make predictions about future data.', [['Learns patterns from data, without explicit programming', 1], ['Uses them for predictions', 1]]),
    ]),
    quoted('s6-cancer', 'dpml', 'ch6:27-32', `| Name | Has cancer? | What the adversary knows |
|---|---|---|
| Alice | Yes | Yes |
| Bob | No | No |
| Chris | Yes | Yes |
| Denise | Yes | Yes |
| Eric | No | No |
| Frank | Yes | ? |`, 'Count the "Yes" rows that the adversary knows, and compare with the answer.', [
      say('How does DP model the adversary?', 'Adversary', 'The adversary knows the data of all but one individual.', [['Knows all but one individual', 1]]),
      part('How many people have cancer?', int('count', 'Exact answer', 4, 1), self('breach', 'What the adversary learns from the exact answer', 'The adversary already knows 3 people with cancer: Alice, Chris and Denise. The answer is 4, so Frank must be "Yes".', [['Concludes that Frank has cancer', 1]])),
      say('How does DP preserve privacy?', 'Protection', 'By adding noise. The adversary sees 4 + noise, for example 3, 5 or 4.15. These answers are almost as likely when Frank does not have cancer, so the adversary cannot decide.', [['Adds noise to the answer', 1], ['The answer fits both possibilities for Frank', 1]]),
    ]),
    quoted('s6-reg', 'dpml', 'ch6:33-36,44-50', r`The goal is to find the linear relationship between Age and Salary, with Salary $=k\cdot$ Age. The cost of one person is $(\text{Salary}-k\cdot\text{Age})^2$.

| Name | Age | Salary (K) |
|---|---|---|
| Alice | 32 | 95 |
| Bob | 35 | 135 |
| Chris | 39 | 107 |
| Denise | 43 | 130 |
| Eric | 44 | 170 |
| Frank | 50 | 90 |

Write the sum of costs as $Ak^2+Bk+C$.`, r`$A=\sum\text{Age}^2$, $B=-2\sum\text{Age}\cdot\text{Salary}$, $C=\sum\text{Salary}^2$`, [
      part('Find $k$ with minimum sum of costs', int('A', '$A$', 10055, 1), int('B', '$B$', -59016, 1), int('C', '$C$', 92599, 1), num('k', '$k$', 59016 / 20110, 2)),
    ], {
      formula: r`$k^*=-\dfrac{B}{2A}$`,
      steps: [
        step('A', r`$32^2+35^2+39^2+43^2+44^2+50^2=10055$`),
        step('B', r`$-2(3040+4725+4173+5590+7480+4500)=-2\cdot29508=-59016$`),
        step('C', r`$95^2+135^2+107^2+130^2+170^2+90^2=92599$`),
        step('Minimum', r`$2Ak+B=0$ gives $k=\dfrac{59016}{20110}\approx2.935$.`),
      ],
      mistakes: ['Forgetting the factor 2 in $B$.', 'Dividing by $A$ instead of $2A$.'],
      note: 'The slide on PDF p. 49 shows the constant 95599. Adding the squares gives 92599. The minimizer is the same.',
    }),
    quoted('s6-frank', 'dpml', 'ch6:51-54', r`Frank has Age 50 and Salary 90 (K). The cost of one person is $(\text{Salary}-k\cdot\text{Age})^2$. The slide writes costs in thousands, so $2500k^2$ becomes $2.5k^2$.`, 'Expand the square.', [
      part('How does Frank contribute to the sum of costs?', num('a', 'to $k^2$, in thousands', 2.5, 1), num('b', 'to $k$, in thousands', -9, 1), num('c', 'to the constant, in thousands', 8.1, 1)),
      part("What's the general case?", expr('general', 'Cost for Age $x$ and Salary $y$, in terms of $k$, $x$ and $y$', 'x^2*k^2-2*x*y*k+y^2', ['k', 'x', 'y'], 2)),
    ], {
      formula: r`$(y-kx)^2=x^2k^2-2xyk+y^2$`,
      steps: [step('Frank', r`$(90-50k)^2=2500k^2-9000k+8100$, which is $2.5k^2-9k+8.1$ in thousands.`), step('General case', r`One person adds Age² to the first coefficient, $-2\cdot$ Age $\cdot$ Salary to the second, and Salary² to the third. These amounts decide how much noise is needed.`)],
    }),
    quoted('s6-extend', 'dpml', 'ch6:63-68', 'For linear regression, the objective is a polynomial in the parameters. Noise is added to its coefficients, and the noisy objective is minimized.', 'What is different about the objective of logistic regression?', [
      say('Can we solve other problems using this process?', 'Extension', r`Yes, if the objective can be written as a polynomial. The lecture uses logistic regression, whose cost $\log(1+e^{x^T\omega})-y\,x^T\omega$ is **not** a polynomial. A Taylor expansion up to degree 2 replaces $\log(1+e^z)$ by $\ln2+\frac z2+\frac{z^2}8$. Then noise is added to the coefficients as before. The price is a small approximation error.`, [['Yes, for objectives that are polynomials or can be approximated by one', 1], ['Says that the logistic cost is not a polynomial', 1], ['Uses a degree 2 Taylor expansion', 1], ['Adds noise to the new coefficients', 1]]),
    ]),
    quoted('s6-exist', 'dpml', 'ch6:70-76', r`The objective is $f=\omega^2+2\omega+1$. After noise insertion it becomes $\bar f=-\omega^2+\omega$.

With regularization, $\lambda\omega^2$ is added before the noise. For $\lambda=2$ and the same noise, $f=3\omega^2+2\omega+1$ becomes $\bar f=\omega^2+\omega$.`, 'Look at the sign of the leading coefficient.', [
      part(r`A question: Does $\omega^*=\arg\min \bar f_D(\omega)$ EXIST?`,
        pick('without', r`For $\bar f=-\omega^2+\omega$`, yesNo, 'No', 1), pick('with', r`For $\bar f=\omega^2+\omega$`, yesNo, 'Yes', 1), num('min', r`The minimizer, where it exists`, -0.5, 1),
        self('why', 'Reason', r`The parabola $-\omega^2+\omega$ opens downward. Its values go to $-\infty$, so the solution is unbounded and no minimum exists. The point $\omega=\frac12$ is a maximum. Regularization raises the leading coefficient by $\lambda$, which makes a negative coefficient after noise less likely. It also avoids overfitting.`, [['Uses the sign of the leading coefficient', 1], ['Explains how regularization helps', 1]])),
    ], { steps: [step('With regularization', r`$2\omega+1=0$ gives $\omega^*=-\frac12$.`)], mistakes: ['Setting the derivative to zero without checking whether the point is a minimum.'] }),
  ],
};
