import type { Exam } from '../../types';
import { int, num, part, pick, quoted, r, say, self, step } from '../author';

const zips = ['02138', '02139', '02141', '02142'];
const figure2Rows = ['Black', 'White'].flatMap(race => zips.map(zip => {
  const near = `\`${zip.slice(0, 4)}*\``;
  return `| ${race}, ${zip} | Person, ${zip} | Person, ${near} | ${race}, \`021**\` | ${race}, ${near} |`;
}));

const generalizedTables = `**Figure 1, hierarchies**

- ZIP: exact → \`0213*\` or \`0214*\` → \`021**\` → \`*****\`
- Race: Asian, Black or White → Person → \`******\`

**Figure 2, PT and its generalized tables** (each cell is Race, ZIP)

| PT | GT[1,0] | GT[1,1] | GT[0,2] | GT[0,1] |
|---|---|---|---|---|
${figure2Rows.join('\n')}`;

export const healthRows = [
  ['black', '9/20/1965', 'male', '02141', 'short of breath'],
  ['black', '2/14/1965', 'male', '02141', 'chest pain'],
  ['black', '10/23/1965', 'female', '02138', 'painful eye'],
  ['black', '8/24/1965', 'female', '02138', 'wheezing'],
  ['black', '11/7/1964', 'female', '02138', 'obesity'],
  ['black', '12/1/1964', 'female', '02138', 'chest pain'],
  ['white', '10/23/1964', 'male', '02138', 'short of breath'],
  ['white', '3/15/1965', 'female', '02139', 'hypertension'],
  ['white', '8/13/1964', 'male', '02139', 'obesity'],
  ['white', '5/5/1964', 'male', '02139', 'fever'],
  ['white', '2/13/1967', 'male', '02138', 'vomiting'],
  ['white', '3/21/1967', 'male', '02138', 'back pain'],
];

const healthContext = `**Figure 3, Health PT.** The quasi-identifier is {Race, BirthDate, Gender, ZIP}.

| Race | BirthDate | Gender | ZIP | Problem |
|---|---|---|---|---|
${healthRows.map(row => `| ${row.join(' | ')} |`).join('\n')}

The assignment gives no hierarchy for BirthDate and Gender, so this app adds them. Generalize whole columns, using:

- Race with 2 steps: Person, then \`******\`
- BirthDate with 3 steps: month and year, then year, then \`*\`
- Gender with 1 step: \`*\`
- ZIP with 3 steps: \`0213*\`, then \`021**\`, then \`*****\``;

const degreeProblem = r`**Problem (Degree Anonymization).** For an input graph $G(V,E)$ with degree sequence $d$ and an integer $k$, construct a new degree sequence $\hat d$ that is $k$-anonymous and such that the degree-anonymization cost $\sum_{i\in V}|\hat d(i)-d(i)|$ is minimized, where $d(i)$ means the degree of the $i$-th node. Here, we only consider adding edges to increase the node degrees, i.e., $\hat d(i)\ge d(i),\ \forall i$.

The assignment uses random graphs. To make it solvable on paper, this app adds one fixed graph with $n=6$ nodes, $m=9$ edges and $d=(5,4,3,3,2,1)$.`;

const yesNo = ['Yes', 'No'];

export const assignment1: Exam = {
  id: 'a1',
  kind: 'assignment',
  number: 'Assignment 1',
  title: 'k-Anonymity and degree anonymization',
  blurb: 'The questions from Assignment 1 that can be answered on paper, with the original wording, tables and points. The programming steps are left out.',
  minutes: 60,
  questions: [
    quoted('a1-q1', 'anon', 'a1:1;ch2:17,23', generalizedTables, 'Count how often each (Race, ZIP) pair occurs in a table. The smallest count is its $k$.', [
      part('Do the 4 generalized tables satisfy the $k$-anonymity? What are the $k$? Which tables are the 2-minimal generalization? Why?',
        int('k10', '$k$ of GT[1,0]', 2, 1), int('k11', '$k$ of GT[1,1]', 4, 1), int('k02', '$k$ of GT[0,2]', 4, 1), int('k01', '$k$ of GT[0,1]', 2, 1),
        pick('minimal', '2-minimal generalizations', ['GT[1,0] and GT[0,1]', 'GT[1,1] and GT[0,2]', 'Only GT[0,1]', 'All four tables'], 'GT[1,0] and GT[0,1]', 1),
        self('why', 'Why', 'A 2-minimal generalization is 2-anonymous and is not a generalization of another 2-anonymous table. PT itself is not 2-anonymous, because all 8 rows are different. GT[1,0] and GT[0,1] are each one step above PT, so no 2-anonymous table lies below them. GT[1,1] generalizes both of them, and GT[0,2] generalizes GT[0,1], so those two are not minimal.', [['Uses the definition: no other 2-anonymous table lies below a minimal one', 0.5], ['Says which tables GT[1,1] and GT[0,2] generalize', 0.5]])),
    ], {
      formula: '$k$ = size of the smallest equivalence class',
      steps: [
        step('Class sizes', 'GT[1,0] and GT[0,1] each have 4 classes of 2. GT[1,1] and GT[0,2] each have 2 classes of 4.'),
        step('k-anonymity', 'All four tables satisfy 2-anonymity. GT[1,1] and GT[0,2] also satisfy 4-anonymity.'),
        step('Minimal tables', 'Only GT[1,0] and GT[0,1] have no 2-anonymous table below them.'),
      ],
      mistakes: ['Calling every 2-anonymous table minimal.', 'Saying that GT[1,1] is not 2-anonymous because its $k$ is 4. It is 2-anonymous, but not minimal.'],
    }),
    quoted('a1-q2', 'anon', 'a1:1;ch2:27-28', generalizedTables, 'Every cell in a column has the same height here, so each column contributes height / depth.', [
      part('Using the hierarchies in Figure 1, what is the precision of the generalized tables GT[1,0], GT[1,1], GT[0,2], and GT[0,1] of PT shown in Figure 2? Please show the detailed intermediate steps, instead of the final value.',
        num('p10', 'GT[1,0]', 3 / 4, 1), num('p11', 'GT[1,1]', 7 / 12, 1), num('p02', 'GT[0,2]', 2 / 3, 1), num('p01', 'GT[0,1]', 5 / 6, 1),
        self('steps', 'Intermediate steps', r`The Race hierarchy has depth 2 and the ZIP hierarchy has depth 3. There are $N=8$ rows and $N_A=2$ attributes. For GT[1,1]:
$$1-\frac{8\cdot\frac12+8\cdot\frac13}{8\cdot2}=1-\frac{20/3}{16}=\frac7{12}$$
The other tables work the same way:
- GT[1,0]: $1-\frac{8\cdot1/2}{16}=\frac34$
- GT[0,2]: $1-\frac{8\cdot2/3}{16}=\frac23$
- GT[0,1]: $1-\frac{8\cdot1/3}{16}=\frac56$`, [['States the depths 2 (Race) and 3 (ZIP)', 1], [r`Divides by $N\cdot N_A=16$`, 1], ['Shows the sum for every table', 2]])),
    ], {
      formula: r`$\mathrm{Prec}(RT)=1-\dfrac{\sum_{i=1}^{N_A}\sum_{j=1}^{N}h_{ij}/|DGH_{A_i}|}{N\cdot N_A}$`,
      steps: [
        step('GT[1,0]', r`$1-\frac12\left(\frac12+0\right)=\frac34$`), step('GT[1,1]', r`$1-\frac12\left(\frac12+\frac13\right)=\frac7{12}$`),
        step('GT[0,2]', r`$1-\frac12\left(0+\frac23\right)=\frac23$`), step('GT[0,1]', r`$1-\frac12\left(0+\frac13\right)=\frac56$`),
      ],
      mistakes: ['Dividing by the number of levels instead of the depth. The four ZIP levels $Z_0$ to $Z_3$ mean depth 3.', 'Reporting the distortion. Precision is 1 minus the averaged ratio.'],
    }),
    quoted('a1-q3', 'anon', 'a1:1;ch2:24-25,36-37', healthContext, 'Generalize BirthDate to the year first. Only rows 7 and 8, the shaded rows in the assignment, are then still unique.', [
      part('Finding a 2-minimal distortion for the health PT table in Figure 3.',
        int('race', 'Race steps', 1, 0.5), int('birth', 'BirthDate steps', 2, 0.5), int('gender', 'Gender steps', 0, 0.5), int('zip', 'ZIP steps', 1, 0.5),
        num('distortion', 'Distortion', 0.375, 2),
        self('why', 'Why this one', 'With (Race, BirthDate, Gender, ZIP) = (1, 2, 0, 1), every row has a partner. The only other 2-minimal generalization is (0, 3, 1, 0), which removes BirthDate and Gender completely. Its distortion is 0.5, so the first one has the minimal distortion.', [['Shows that every class has at least 2 rows', 1], ['Compares with another 2-anonymous choice', 1]])),
    ], {
      formula: r`$D=\dfrac{1}{N_A}\sum_i\dfrac{\text{level of attribute }i}{\text{maximum level of attribute }i}$`,
      steps: [
        step('Use the birth year', 'Rows 1–2, 3–4, 5–6, 9–10 and 11–12 now form pairs. Row 7 (white, 1964, male, 02138) and row 8 (white, 1965, female, 02139) are alone.'),
        step('Generalize ZIP once', 'With `0213*`, row 7 joins rows 9 and 10.'),
        step('Generalize Race once', 'With Person, row 8 joins rows 3 and 4 (1965, female, `0213*`).'),
        step('Distortion', r`$D=\frac14\left(\frac12+\frac23+0+\frac13\right)=0.375$`),
        step('Compare', r`The other minimal choice gives $D=\frac14(0+1+1+0)=0.5$.`),
      ],
      mistakes: ['Changing only the two unique rows. Here, generalizing a column changes all rows.', 'Including Problem in the quasi-identifier. It is the sensitive attribute.'],
      note: 'With other hierarchies the answer can be different, so state yours first. The result here was found by checking all 96 combinations of levels.',
      difficulty: 3,
    }),
    quoted('a1-q4', 'anon', 'a1:2;ch3:41-46', degreeProblem, 'Sort the degrees. An optimal group consists of neighbors in the sorted order, and everyone in it is raised to the largest degree.', [
      say('Design a dynamic programming algorithm to achieve Degree Anonymization stated as below:', 'Algorithm', r`Sort $d(1)\ge d(2)\ge\dots\ge d(n)$. Putting nodes $i,\dots,j$ in one group costs $C(i,j)=\sum_{l=i}^{j}(d(i)-d(l))$, because degrees may only increase and $d(i)$ is the largest. Let $D_A(1,i)$ be the lowest cost for the first $i$ nodes.

For $k\le i<2k$: $D_A(1,i)=C(1,i)$. For $i\ge2k$:
$$D_A(1,i)=\min\Big\{C(1,i),\ \min_{k\le t\le i-k}D_A(1,t)+C(t+1,i)\Big\}$$
Store the best $t$ for each $i$ and follow these values back from $n$ to recover $\hat d$. The running time is $O(n^2)$. No group needs more than $2k-1$ nodes, which reduces it to $O(nk)$.`, [['Sorts the degrees and groups neighbors', 2], ['Defines the group cost $C(i,j)$ with the largest degree as target', 2], ['Gives the recurrence over the last split', 3], ['Gives the base case for fewer than $2k$ nodes', 1], ['Recovers the sequence by tracing back the splits', 1]]),
      part(r`Obtain the $k$-anonymous degree sequence $\hat d$ with the minimal cost via dynamic programming. Try $k=2,3$ for the graph with $n=6$`,
        int('cost2', 'Minimal cost, $k=2$', 2, 3), int('cost3', 'Minimal cost, $k=3$', 6, 3)),
    ], {
      formula: r`$C(i,j)=\sum_{l=i}^{j}(d(i)-d(l))$`,
      steps: [
        step('k = 2', r`Groups $(5,4),(3,3),(2,1)$ cost $1+0+1=2$, so $\hat d=(5,5,3,3,2,2)$.`),
        step('k = 3', r`Groups $(5,4,3),(3,2,1)$ cost $(0+1+2)+(0+1+2)=6$, so $\hat d=(5,5,5,3,3,3)$. One group of six would cost $12$.`),
      ],
      mistakes: ['Leaving a last group with fewer than $k$ nodes.', 'Moving a group to its median. That needs edge deletions, which are not allowed here.'],
      note: 'The recurrence on Chapter 3 PDF p. 46 leaves out the base case.',
      difficulty: 3,
    }),
    quoted('a1-q5', 'anon', 'a1:2;ch3:48-49', r`For $d=(5,4,3,3,2,1)$, the graph added by this app, the cheapest sequences are $\hat d=(5,5,3,3,2,2)$ for $k=2$ and $\hat d=(5,5,5,3,3,3)$ for $k=3$.`, 'A degree sequence is useful only if some simple graph has it. Check the sum, then the Erdős–Gallai inequality.', [
      part(r`Are the degree sequences $\hat d$ reliable? Why or why not? You only need to check $n=6$ with $k=2,3$.`,
        pick('ok2', '$k=2$', yesNo, 'Yes', 2), pick('ok3', '$k=3$', yesNo, 'Yes', 2),
        self('why', 'Why or why not', r`Both are realizable. The sums are 20 and 24, which are even. The Erdős–Gallai inequality holds for $l=1,\dots,5$:
- $k=2$: left sides $5,10,13,16,18$ and right sides $5,10,13,16,22$
- $k=3$: left sides $5,10,15,18,21$ and right sides $5,10,15,18,23$

Not every result of the dynamic program passes. It only minimizes the cost and never looks at the graph, so $\hat d$ must always be checked. If the check fails, $\hat d$ has to be changed into a sequence that is realizable and still $k$-anonymous.`, [['Checks that the sum is even', 1], ['Checks the Erdős–Gallai inequality for every $l$', 3], ['Says that the dynamic program alone does not guarantee a graph', 2]])),
    ], {
      formula: r`$\sum_i d(i)$ is even, and $\sum_{i=1}^{l}d(i)\le l(l-1)+\sum_{i=l+1}^{n}\min\{l,d(i)\}$ for $1\le l\le n-1$`,
      steps: [
        step('Example for k = 2, l = 3', r`Left: $5+5+3=13$. Right: $3\cdot2+\min(3,3)+\min(3,2)+\min(3,2)=13$.`),
        step('Example for k = 3, l = 3', r`Left: $15$. Right: $6+3+3+3=15$.`),
      ],
      mistakes: ['Stopping after the even sum.'],
      note: 'The assignment says "reliable". The matching slide term is **realizable**: some simple graph has this degree sequence.',
    }),
    quoted('a1-q6', 'anon', 'a1:2;ch2:26,28', `The Adult dataset has four quasi-identifiers:

- age: continuous
- education: Bachelors, Some-college, 11th, HS-grad, Prof-school, Assoc-acdm, Assoc-voc, 9th, 7th-8th, 12th, Masters, 1st-4th, 10th, Doctorate, 5th-6th, Preschool
- marital status: Married-civ-spouse, Divorced, Never-married, Separated, Widowed, Married-spouse-absent, Married-AF-spouse
- race: White, Asian-Pac-Islander, Amer-Indian-Eskimo, Other, Black`, 'Each level should merge values that mean something similar, and the top level is always `*`.', [
      say('Define a generalization hierarchy for each of the 4 attributes.', 'Hierarchies', `One good answer:

- **Age**, depth 4: exact age → 5-year range → 10-year range → 20-year range → \`*\`
- **Education**, depth 3: exact value → {up to 8th, 9th to 12th, HS-grad, some college or associate, Bachelors, graduate or professional} → {no diploma, high school or some college, degree} → \`*\`
- **Marital status**, depth 2: exact value → {married, was married, never married} → \`*\`
- **Race**, depth 1: exact value → \`*\`

Every value must have exactly one parent at each level.`, [['Age uses ranges that fit into each other', 3], ['Education groups similar school levels, and every value has a parent', 3], ['Marital status has sensible groups', 2], ['Race has a hierarchy', 1], ['Every hierarchy ends in one top value', 1]]),
    ], { mistakes: ['Ranges that do not fit into each other, such as 20–29 followed by 25–44.', 'Leaving out a value, so that some records cannot be generalized.'] }),
    quoted('a1-q7', 'anon', 'a1:2;ch2:24-27', 'The assignment asks for the result of your own program. This app adds an example output to compute on paper. Every record has age at level 2 of 4, education at level 1 of 3, marital status at level 1 of 2, and race at level 0 of 1.', 'When a whole column has one level, distortion and precision use the same average.', [
      part('Calculate the distortion and precision of your algorithm.',
        num('distortion', 'Distortion', 1 / 3, 2), num('precision', 'Precision', 2 / 3, 2),
        self('cells', 'What changes if records are generalized to different levels', r`The distortion formula uses one level per attribute, so it no longer fits. Precision still works, because it adds $h_{ij}/|DGH_{A_i}|$ for every single cell and divides by $N\cdot N_A$. The assignment treats a missing value as generalized to the top, so such a cell contributes $1$.`, [['Says that precision is computed per cell', 3], ['Counts suppressed or missing values with the full height', 3]])),
    ], {
      formula: r`$D=\frac1{N_A}\sum_i\frac{\text{level}_i}{\text{max}_i},\qquad \mathrm{Prec}=1-\frac{1}{N\cdot N_A}\sum_{i,j}\frac{h_{ij}}{|DGH_{A_i}|}$`,
      steps: [step('Distortion', r`$\frac14\left(\frac24+\frac13+\frac12+0\right)=\frac13$`), step('Precision', r`Every column has one level, so $\mathrm{Prec}=1-\frac13=\frac23$.`)],
    }),
  ],
};
