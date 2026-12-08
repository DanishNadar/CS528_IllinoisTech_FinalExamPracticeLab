import { fmt, int, num, part, pick, r, step, text } from '../author';
import { defineFamily, drawUntil } from './family';

type Level = [race: number, zip: number];
const raceDepth = 2;
const zipDepth = 3;
const zips = ['02138', '02139', '02141', '02142'];
const zipAt = (zip: string, level: number) => (level === 0 ? zip : level === 1 ? `${zip.slice(0, 4)}*` : level === 2 ? '021**' : '*****');
const raceAt = (race: string, level: number) => (level === 0 ? race : level === 1 ? 'Person' : '*****');
const cell = (text: string) => `\`${text}\``;

// Smallest equivalence class after generalizing both columns
export function anonymityOf(rows: [string, string][], [race, zip]: Level): number {
  const classes = new Map<string, number>();
  for (const [a, b] of rows) {
    const name = `${raceAt(a, race)}|${zipAt(b, zip)}`;
    classes.set(name, (classes.get(name) ?? 0) + 1);
  }
  return Math.min(...classes.values());
}

const precision = ([race, zip]: Level) => 1 - (race / raceDepth + zip / zipDepth) / 2;

// k-minimal: k-anonymous, and no other k-anonymous table generalizes both columns at most as much
export function isMinimal(rows: [string, string][], level: Level, k: number): boolean {
  if (anonymityOf(rows, level) < k) return false;
  for (let a = 0; a <= level[0]; a++) {
    for (let b = 0; b <= level[1]; b++) {
      if ((a !== level[0] || b !== level[1]) && anonymityOf(rows, [a, b]) >= k) return false;
    }
  }
  return true;
}

export const tableRows = (races: string[], zipCount: number): [string, string][] => races.flatMap(race => zips.slice(0, zipCount).map(zip => [race, zip] as [string, string]));

export const kAnon = defineFamily<{ races: string[]; zipCount: number; first: Level; second: Level }>({
  id: 'kAnon', name: 'k-anonymity, precision and minimal generalization', topic: 'anon', refs: 'a1:1;ch2:17,23,27-28',
  make({ races, zipCount, first, second }) {
    const rows = tableRows(races, zipCount);
    const name = ([a, b]: Level) => `GT[${a},${b}]`;
    const [k1, k2] = [anonymityOf(rows, first), anonymityOf(rows, second)];
    const minimal = isMinimal(rows, first, 2);
    const more = precision(first) > precision(second) ? first : second;
    const precisionStep = (level: Level) => r`$$\text{Prec}(\text{${name(level)}})=1-\frac{1}{2}\left(\frac{${level[0]}}{2}+\frac{${level[1]}}{3}\right)\approx${fmt(precision(level), 4)}$$`;
    const generalized = (level: Level) => `| Race | ZIP |\n|---|---|\n${rows.map(([a, b]) => `| ${cell(raceAt(a, level[0]))} | ${cell(zipAt(b, level[1]))} |`).join('\n')}`;
    return {
      prompt: r`The quasi-identifiers of a private table are Race and ZIP. The table has one row for every combination of Race in {${races.join(', ')}} and ZIP in {${zips.slice(0, zipCount).join(', ')}}, so it has $${rows.length}$ rows.

- Race levels: 0 = exact, 1 = ${cell('Person')}, 2 = ${cell('*****')}
- ZIP levels: 0 = exact, 1 = ${cell('0213*')} or ${cell('0214*')}, 2 = ${cell('021**')}, 3 = ${cell('*****')}

${name([0, 0]).replace('0,0', 'a,b')} means that the whole Race column is at level $a$ and the whole ZIP column is at level $b$.`,
      parts: [
        part(`For ${name(first)}, find the largest $k$ for which it is $k$-anonymous, and its precision.`, int('k1', '$k$', k1, 2), num('prec1', 'precision', precision(first), 3)),
        part(`Do the same for ${name(second)}.`, int('k2', '$k$', k2, 2), num('prec2', 'precision', precision(second), 3)),
        part('Which of the two tables has the higher precision?', pick('more', 'Table', [name(first), name(second)], name(more), 2)),
        part(`Is ${name(first)} a 2-minimal generalization?`, pick('minimal', 'Answer', ['Yes', 'No'], minimal ? 'Yes' : 'No', 2)),
      ],
      formula: r`$\text{Prec}=1-\dfrac{1}{N_A}\displaystyle\sum_i\frac{h_i}{|DGH_i|}$ when each column is generalized to one level`,
      hint: 'Group identical rows after generalizing. $k$ is the size of the smallest group.',
      steps: [
        step(`${name(first)}`, `${generalized(first)}\n\nThe smallest group has $${k1}$ ${k1 === 1 ? 'row' : 'rows'}, so $k=${k1}$.\n\n${precisionStep(first)}`),
        step(`${name(second)}`, `${generalized(second)}\n\nThe smallest group has $${k2}$ ${k2 === 1 ? 'row' : 'rows'}, so $k=${k2}$.\n\n${precisionStep(second)}`),
        step('Compare precision', `${name(more)} has the higher precision, so it keeps more detail.`),
        step('2-minimal?', minimal ? `${name(first)} is 2-anonymous, and every table that is less generalized fails 2-anonymity. It is 2-minimal.` : k1 < 2 ? `${name(first)} is not even 2-anonymous, so it cannot be 2-minimal.` : `${name(first)} is 2-anonymous, but a less generalized table is already 2-anonymous. It is not 2-minimal.`),
      ],
      mistakes: ['Using the average group size. $k$ is set by the **smallest** group.', 'Dividing by the wrong hierarchy depth. Race has depth 2 and ZIP has depth 3.', 'Reading precision 1 as fully generalized. Precision 1 means no generalization.'],
      transfer: 'If cells are generalized individually, average $h/|DGH|$ over every cell instead of every column.',
    };
  },
  random(rng) {
    return drawUntil(rng, g => ({
      races: g.pick([['Black', 'White'], ['Asian', 'Black', 'White'], ['Asian', 'White']]), zipCount: g.pick([4, 4, 2]),
      first: [g.int(0, 2), g.int(0, 2)] as Level, second: [g.int(0, 2), g.int(0, 3)] as Level,
    }), q => precision(q.first) !== precision(q.second) && q.first[0] + q.first[1] > 0 && q.second[0] + q.second[1] > 0);
  },
});

// All optimal k-anonymous sequences when degrees may only increase
export function bestAnonymization(degrees: number[], k: number): { cost: number; sequences: number[][] } {
  let best = { cost: Infinity, sequences: [] as number[][] };
  const extend = (start: number, built: number[], cost: number) => {
    if (start === degrees.length) {
      if (cost < best.cost) best = { cost, sequences: [built] };
      else if (cost === best.cost && !best.sequences.some(s => String(s) === String(built))) best.sequences.push(built);
      return;
    }
    for (let end = start + k; end <= degrees.length; end++) {
      if (degrees.length - end > 0 && degrees.length - end < k) continue;
      const group = degrees.slice(start, end);
      extend(end, [...built, ...group.map(() => degrees[start])], cost + group.reduce((sum, d) => sum + degrees[start] - d, 0));
    }
  };
  extend(0, [], 0);
  return best;
}

// Erdős–Gallai test, returning the first violated inequality if there is one
export function realizability(d: number[]): { ok: boolean; odd: boolean; fail?: { l: number; left: number; right: number } } {
  if (d.reduce((a, b) => a + b, 0) % 2) return { ok: false, odd: true };
  for (let l = 1; l < d.length; l++) {
    const left = d.slice(0, l).reduce((a, b) => a + b, 0);
    const right = l * (l - 1) + d.slice(l).reduce((sum, x) => sum + Math.min(l, x), 0);
    if (left > right) return { ok: false, odd: false, fail: { l, left, right } };
  }
  return { ok: true, odd: false };
}

export const degreeAnon = defineFamily<{ degrees: number[]; k: number }>({
  id: 'degreeAnon', name: 'Degree anonymization of a graph', topic: 'anon', refs: 'a1:2;ch3:41-49',
  make({ degrees, k }) {
    const { cost, sequences: [sequence] } = bestAnonymization(degrees, k);
    const check = realizability(sequence);
    const groupCost = degrees.slice(0, k).reduce((sum, d) => sum + degrees[0] - d, 0);
    const n = degrees.length;
    const splits = Array.from({ length: n }, (_, i) => i + 1).filter(t => t >= k && n - t >= k);
    const costOf = (from: number, to: number) => degrees.slice(from, to).reduce((sum, d) => sum + degrees[from] - d, 0);
    const verdicts = ['Yes', 'No'];
    return {
      prompt: r`A graph has the sorted degree sequence $d=(${degrees.join(',')})$. Only edge **additions** are allowed, so degrees may only increase. Find the cheapest $${k}$-anonymous degree sequence, where the cost is $\sum_i(d'(i)-d(i))$.`,
      parts: [
        part(r`Find the cost of putting the first $${k}$ nodes in one group.`, int('group', `$C(1,${k})$`, groupCost, 3)),
        part(`Give the optimal sequence in descending order. Separate the values with commas.`, text('sequence', "$d'$", sequence.join(','), 4)),
        part('Give its total cost.', int('cost', 'cost', cost, 4)),
        part(r`Is $d'$ the degree sequence of some simple graph?`, pick('ok', 'Realizable', verdicts, check.ok ? 'Yes' : 'No', 3)),
      ],
      formula: r`$C(i,j)=\sum_{\ell=i}^{j}(d(i)-d(\ell)),\qquad D_A(1,i)=\min\Big\{C(1,i),\ \min_{k\le t\le i-k}D_A(1,t)+C(t+1,i)\Big\}$`,
      hint: `Every group holds at least $${k}$ neighboring nodes and is raised to the largest degree in the group.`,
      steps: [
        step('Cost of the first group', r`The target is $d(1)=${degrees[0]}$: $${degrees.slice(0, k).map(d => `(${degrees[0]}-${d})`).join('+')}=${groupCost}$.`),
        step('Compare groupings', `${splits.map(t => `- Two groups, nodes 1–${t} and ${t + 1}–${n}: $${costOf(0, t)}+${costOf(t, n)}=${costOf(0, t) + costOf(t, n)}$`).join('\n')}\n- One group with all ${n} nodes: $${costOf(0, n)}$${n >= 3 * k ? `\n- Three groups of ${k}: $${[0, 1, 2].map(i => costOf(i * k, (i + 1) * k)).join('+')}=${[0, 1, 2].reduce((sum, i) => sum + costOf(i * k, (i + 1) * k), 0)}$` : ''}`),
        step('Optimal sequence', r`The minimum cost is $${cost}$, with $d'=(${sequence.join(',')})$.`),
        step('Realizability', check.odd
          ? r`The degrees add to $${sequence.reduce((a, b) => a + b, 0)}$, which is odd. Every edge adds 2 to the degree sum, so no graph exists.`
          : check.ok
            ? r`The degree sum is $${sequence.reduce((a, b) => a + b, 0)}$, which is even, and the Erdős–Gallai inequality holds for every $l$. The sequence is realizable.`
            : r`The sum is even, but Erdős–Gallai fails at $l=${check.fail!.l}$: the left side is $${check.fail!.left}$ and the right side is only $${check.fail!.right}$. No simple graph exists.`),
      ],
      mistakes: [`Leaving a group with fewer than ${k} nodes.`, 'Lowering a degree. That is a deletion, which is not allowed here.', 'Checking only that the degree sum is even. Erdős–Gallai must hold as well.'],
      transfer: 'If both additions and deletions are allowed, each group moves to its median instead of its maximum.',
      note: "The slide's recurrence also needs the one-group case $C(1,i)$, which is written out in the formula here.",
    };
  },
  random(rng) {
    return drawUntil(rng, g => ({ degrees: Array.from({ length: 6 }, () => g.int(1, 5)).sort((a, b) => b - a), k: g.pick([2, 3]) }), ({ degrees, k }) => {
      const best = bestAnonymization(degrees, k);
      return realizability(degrees).ok && best.sequences.length === 1 && best.cost > 0;
    });
  },
});
