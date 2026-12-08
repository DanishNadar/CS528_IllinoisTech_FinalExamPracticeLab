import { int, num, part, pick, r, self, step, text } from '../author';
import { defineFamily, drawUntil } from './family';

type Gate = 'AND' | 'OR' | 'XOR' | 'NAND' | 'NOR' | 'XNOR';
const gates: Record<Gate, (a: number, b: number) => number> = {
  AND: (a, b) => a & b,
  OR: (a, b) => a | b,
  XOR: (a, b) => a ^ b,
  NAND: (a, b) => 1 - (a & b),
  NOR: (a, b) => 1 - (a | b),
  XNOR: (a, b) => 1 - (a ^ b),
};
const gateNames = Object.keys(gates) as Gate[];
const inputPairs = [[0, 0], [0, 1], [1, 0], [1, 1]] as const;

const key = (bit: number, wire: string) => `k^{${bit}}_{${wire}}`;
// A garbled row: the output label encrypted under both input labels
const garbledRow = (a: number, x: string, b: number, y: string, out: number, z: string) => r`E_{${key(a, x)}}(E_{${key(b, y)}}(${key(out, z)}))`;
const rowOptions = (gate: Gate, x: string, y: string, z: string) => inputPairs.map(([a, b]) => `$${garbledRow(a, x, b, y, gates[gate](a, b), z)}$`);
const truthTable = (gate: Gate, x: string, y: string, z: string) =>
  `| $${x}$ | $${y}$ | $${z}$ | Encrypted row |\n|---|---|---|---|\n${inputPairs.map(([a, b]) => `| ${a} | ${b} | ${gates[gate](a, b)} | $${garbledRow(a, x, b, y, gates[gate](a, b), z)}$ |`).join('\n')}`;

export const garbledGate = defineFamily<{ gate: Gate; a: number; b: number }>({
  id: 'garbledGate', name: 'Garble and evaluate one gate', topic: 'garbled', refs: 'ch9:45-50',
  make({ gate, a, b }) {
    const f = gates[gate];
    const out = f(a, b);
    const outputs = inputPairs.map(([x, y]) => f(x, y));
    const rows = rowOptions(gate, 'x', 'y', 'z');
    const deliveries = ['Through oblivious transfer', 'Alice sends both $y$ labels', 'Bob tells Alice his bit and she sends that label', 'Bob decrypts it from the garbled table'];
    return {
      prompt: r`Alice garbles one **${gate}** gate with input wires $x$ (Alice) and $y$ (Bob) and output wire $z$. She picks random labels $${key(0, 'x')},${key(1, 'x')},${key(0, 'y')},${key(1, 'y')},${key(0, 'z')},${key(1, 'z')}$. Alice's input is $${a}$ and Bob's input is $${b}$.`,
      parts: [
        part('Write the output column for inputs $(0,0),(0,1),(1,0),(1,1)$ as four bits.', text('column', 'output column', outputs.join(''), 2)),
        part(r`How many of the four encrypted rows contain $${key(0, 'z')}$?`, int('zeros', 'rows', outputs.filter(o => o === 0).length, 1)),
        part('Which row can Bob decrypt?', pick('row', 'Row', rows, rows[inputPairs.findIndex(([x, y]) => x === a && y === b)], 3)),
        part('Which output label does Bob obtain, and which bit does Alice say it stands for?', pick('label', 'Label', [`$${key(0, 'z')}$`, `$${key(1, 'z')}$`], `$${key(out, 'z')}$`, 2), int('bit', 'output bit', out, 1)),
        part(r`How does Bob get the label for his own input?`, pick('ot', 'Delivery', deliveries, deliveries[0], 2)),
        part("Explain why Bob does not learn Alice's input from the messages themselves.", self('why', 'Explanation', r`Bob holds one label per wire. A label is a random string, so $${key(a, 'x')}$ looks the same whether it stands for 0 or 1. The rows are randomly permuted, so the position of the row he opens says nothing either. He can still draw any conclusion that follows from his own input and the final output.`, [['Labels are random, so a label does not show its bit', 1], ['Rows are permuted, so the position does not show the inputs', 1], ['Bob holds only one label per wire, so he opens only one row', 1]])),
      ],
      formula: r`Row for inputs $(a,b)$: $E_{k^a_x}(E_{k^b_y}(k^{g(a,b)}_z))$`,
      hint: 'Bob needs both input labels of a row to open it. He has exactly one label per wire.',
      steps: [
        step('Truth table and encrypted rows', `${truthTable(gate, 'x', 'y', 'z')}\n\nAlice sends these rows in random order.`),
        step("Alice's label", r`Alice sends $${key(a, 'x')}$ directly. It is a random string, so it does not show that her bit is $${a}$.`),
        step("Bob's label", r`Alice enters $(${key(0, 'y')},${key(1, 'y')})$ into an oblivious transfer and Bob enters $${b}$. He gets $${key(b, 'y')}$ and Alice does not learn $${b}$.`),
        step('Evaluate', r`Only $${garbledRow(a, 'x', b, 'y', out, 'z')}$ opens. Bob obtains $${key(out, 'z')}$.`),
        step('Decode', r`Bob reports the final label and Alice says it means $${out}$. Check: $${a}$ ${gate} $${b}$ $=${out}$.`),
      ],
      mistakes: ['Giving Bob both labels on a wire. He could then open extra rows and test other inputs.', 'Encrypting the output **bit** instead of the output **label**.', 'Saying Bob tries the row number that matches his input. The rows are permuted.'],
      transfer: 'For a different gate, only the output column changes. The labels, the permutation and the OT stay the same.',
      note: 'The lecture assumes Bob can recognize a successful decryption. The output alone may still reveal something. For example, an AND output of 1 tells Bob that both inputs are 1.',
    };
  },
  random: rng => ({ gate: rng.pick(gateNames), a: rng.int(0, 1), b: rng.int(0, 1) }),
});

export const garbledChain = defineFamily<{ g1: Gate; g2: Gate; a: number; b: number; c: number }>({
  id: 'garbledChain', name: 'Evaluate a two-gate garbled circuit', topic: 'garbled', refs: 'ch9:46-52',
  make({ g1, g2, a, b, c }) {
    const w = gates[g1](a, b);
    const z = gates[g2](w, c);
    const index = (x: number, y: number) => x * 2 + y;
    const rows1 = rowOptions(g1, 'a', 'b', 'w');
    const rows2 = rowOptions(g2, 'w', 'c', 'z');
    const knows = ['No, he sees only a random label for $w$', 'Yes, the label shows the bit', 'Yes, Alice decodes every wire for him', 'No, because he never obtains any label for $w$'];
    return {
      prompt: r`Alice garbles $z=(a\ \text{${g1}}\ b)\ \text{${g2}}\ c$ using an internal wire $w=a\ \text{${g1}}\ b$. Alice holds $a=${a}$ and $c=${c}$. Bob holds $b=${b}$ and evaluates the circuit.`,
      parts: [
        part('Find the bits on the internal and output wires.', int('w', '$w$', w, 2), int('z', '$z$', z, 2)),
        part('Which row of the first gate does Bob open?', pick('row1', 'First gate', rows1, rows1[index(a, b)], 3)),
        part('Which row of the second gate does Bob open?', pick('row2', 'Second gate', rows2, rows2[index(w, c)], 3)),
        part('Count the garbled rows Alice sends and the random labels she creates.', int('rows', 'rows', 8, 1), int('labels', 'labels', 10, 1)),
        part("How many OTs are needed if OT is used only for Bob's input bits?", int('ots', 'OTs', 1, 1)),
        part('Does Bob learn the bit on wire $w$ from the label he gets?', pick('leak', 'Answer', knows, knows[0], 1)),
      ],
      formula: 'Two labels per wire, four rows per two-input gate, and the label from one gate opens the next',
      hint: 'Evaluate the circuit in the clear first. The bits tell you which labels Bob holds.',
      steps: [
        step('Plain evaluation', r`$w=${a}$ ${g1} $${b}=${w}$ and $z=${w}$ ${g2} $${c}=${z}$.`),
        step('First gate', r`Bob holds $${key(a, 'a')}$ (sent by Alice) and $${key(b, 'b')}$ (from OT). He opens $${garbledRow(a, 'a', b, 'b', w, 'w')}$ and gets $${key(w, 'w')}$.`),
        step('Second gate', r`He uses $${key(w, 'w')}$ with $${key(c, 'c')}$ (sent by Alice) to open $${garbledRow(w, 'w', c, 'c', z, 'z')}$ and gets $${key(z, 'z')}$.`),
        step('Counts', r`Two gates with four rows each give $8$ rows. The five wires $a,b,w,c,z$ have two labels each, giving $10$ labels. Bob has one input bit, so one OT is enough.`),
        step('Intermediate values', r`Bob gets one random label for $w$. He does not know whether it means 0 or 1, and only the final output label is decoded.`),
      ],
      mistakes: ['Decoding the internal wire before the second gate. Labels are passed on directly.', 'Forgetting the internal wire when counting labels.'],
      transfer: 'For more gates, work in circuit order. The output label of each gate becomes an input label of the next.',
      note: "The lecture's simple count is $n$ OTs for $n$ inputs. Only the evaluator's inputs need OT, because the garbler can send her own labels directly.",
    };
  },
  random: rng => ({ g1: rng.pick(gateNames), g2: rng.pick(gateNames), a: rng.int(0, 1), b: rng.int(0, 1), c: rng.int(0, 1) }),
});

const bit = (value: number, position: number) => (value >> position) & 1;
const twoBits = (value: number) => value.toString(2).padStart(2, '0');

function compareTerms(X: number, Y: number) {
  const [x1, x0, y1, y0] = [bit(X, 1), bit(X, 0), bit(Y, 1), bit(Y, 0)];
  const high = x1 & (1 - y1);
  const equal = 1 - (x1 ^ y1);
  const low = x0 & (1 - y0);
  return { x1, x0, y1, y0, high, equal, low, out: high | (equal & low) };
}

const compareFormula = r`$X>Y = (x_1\wedge\neg y_1)\ \vee\ \big(\neg(x_1\oplus y_1)\wedge(x_0\wedge\neg y_0)\big)$`;

export const secureCompare = defineFamily<{ X: number; Y: number }>({
  id: 'secureCompare', name: 'Two-bit secure comparison circuit', topic: 'garbled', refs: 'ch9:53',
  make({ X, Y }) {
    const t = compareTerms(X, Y);
    const missing = ['OR', 'AND', 'XOR', 'NOT'];
    const swapped = [r`$(y_1\wedge\neg x_1)\vee(\neg(x_1\oplus y_1)\wedge(y_0\wedge\neg x_0))$`, r`$\neg\big[(x_1\wedge\neg y_1)\vee(\neg(x_1\oplus y_1)\wedge(x_0\wedge\neg y_0))\big]$`, r`$(x_1\wedge\neg y_1)\wedge(x_0\wedge\neg y_0)$`, r`$(x_1\oplus y_1)\vee(x_0\oplus y_0)$`];
    return {
      prompt: r`Alice and Bob compare two-bit numbers $X=x_1x_0=${twoBits(X)}$ and $Y=y_1y_0=${twoBits(Y)}$ with the lecture's circuit, which outputs 1 exactly when $X>Y$.`,
      parts: [
        part('Evaluate the three building blocks.', int('high', r`$x_1\wedge\neg y_1$`, t.high, 2), int('equal', r`$\neg(x_1\oplus y_1)$`, t.equal, 2), int('low', r`$x_0\wedge\neg y_0$`, t.low, 2)),
        part('Find the circuit output.', int('out', '$X>Y$', t.out, 2)),
        part(r`Out of all 16 input pairs $(X,Y)$, how many give output 1?`, int('count', 'pairs', 6, 2)),
        part(r`Which gate joins "$x_1>y_1$" with "$x_1=y_1$ and $x_0>y_0$"?`, pick('gate', 'Gate', missing, 'OR', 2)),
        part(r`Which expression computes $Y>X$ instead?`, pick('swap', 'Expression', swapped, swapped[0], 2)),
      ],
      formula: compareFormula,
      hint: 'The high bits decide, unless they are equal. Then the low bits decide.',
      steps: [
        step('Building blocks', r`- High bit wins: $x_1\wedge\neg y_1=${t.x1}\wedge${1 - t.y1}=${t.high}$
- High bits equal: $\neg(x_1\oplus y_1)=\neg(${t.x1}\oplus${t.y1})=${t.equal}$
- Low bit wins: $x_0\wedge\neg y_0=${t.x0}\wedge${1 - t.y0}=${t.low}$`),
        step('Combine', r`$${t.high}\vee(${t.equal}\wedge${t.low})=${t.out}$. In decimal, $X=${X}$ and $Y=${Y}$, so $X>Y$ is ${X > Y ? 'true' : 'false'}.`),
        step('Count the winning pairs', r`$X=1$ beats 1 value, $X=2$ beats 2 and $X=3$ beats 3, so there are $1+2+3=6$ pairs.`),
        step('Joining gate', 'Either condition is enough on its own, so the gate is OR.'),
        step('Reverse the comparison', r`Swap the roles of $x$ and $y$. The equality test is symmetric and stays the same. Negating the whole circuit would give $X\le Y$, which also outputs 1 when $X=Y$.`),
      ],
      mistakes: ['Comparing the low bits without checking that the high bits are equal.', r`Treating $\neg(X>Y)$ as $Y>X$. They differ when $X=Y$.`],
      transfer: r`For three bits, add a level: $x_2>y_2$, or $x_2=y_2$ and the two-bit comparison holds.`,
    };
  },
  random: rng => ({ X: rng.int(0, 3), Y: rng.int(0, 3) }),
});

export const compareMissing = defineFamily<{ X1: number; Y1: number; X2: number; Y2: number; m: number; aliceBits: number; bobBits: number }>({
  id: 'compareMissing', name: 'Complete and cost a comparison circuit', topic: 'garbled', refs: 'ch9:52-53',
  make({ X1, Y1, X2, Y2, m, aliceBits, bobBits }) {
    const first = compareTerms(X1, Y1);
    const second = compareTerms(X2, Y2);
    const options = [r`$\neg(x_1\oplus y_1)$`, r`$x_1\oplus y_1$`, r`$x_1\wedge y_1$`, r`$x_1\vee y_1$`];
    return {
      prompt: r`A comparison circuit for two-bit inputs should output 1 exactly when $X>Y$, but one block is missing:
$$(x_1\wedge\neg y_1)\ \vee\ \big(\,\boxed{\ ?\ }\wedge(x_0\wedge\neg y_0)\big)$$`,
      parts: [
        part('Which block is missing?', pick('missing', 'Block', options, options[0], 3)),
        part('Evaluate the completed circuit on two input pairs.', int('first', `$X=${twoBits(X1)},\\ Y=${twoBits(Y1)}$`, first.out, 2), int('second', `$X=${twoBits(X2)},\\ Y=${twoBits(Y2)}$`, second.out, 2)),
        part('How many rows does the full truth table of this circuit have?', int('rows', 'rows', 16, 2)),
        part(r`A larger comparison circuit uses $${m}$ two-input gates. How many encryptions does garbling take in the lecture's cost model?`, int('enc', 'encryptions', 4 * m, 2)),
        part(r`Alice (the garbler) has $${aliceBits}$ input bits and Bob has $${bobBits}$. How many OTs are needed when only Bob's bits use OT?`, int('ots', 'OTs', bobBits, 2)),
        part('What does the two-bit circuit output when $X=Y$?', int('tie', 'output', 0, 1)),
      ],
      formula: compareFormula,
      hint: 'When may the low bits decide the comparison?',
      steps: [
        step('Missing block', r`The low bits matter only when $x_1=y_1$. Equality of two bits is XNOR: $\neg(x_1\oplus y_1)$.`),
        step('First pair', r`$X=${X1},Y=${Y1}$: $${first.high}\vee(${first.equal}\wedge${first.low})=${first.out}$.`),
        step('Second pair', r`$X=${X2},Y=${Y2}$: $${second.high}\vee(${second.equal}\wedge${second.low})=${second.out}$.`),
        step('Counts', r`Four input bits give $2^4=16$ rows. Garbling costs $4\cdot${m}=${4 * m}$ encryptions. Bob's $${bobBits}$ bits need $${bobBits}$ OTs, and Alice sends her $${aliceBits}$ labels directly.`),
        step('Tie', r`When $X=Y$, neither bit comparison is strict, so every term is 0.`),
      ],
      mistakes: ['Using XOR for the missing block. XOR is 1 when the bits **differ**.', "Counting OTs for the garbler's own inputs in this setting."],
      transfer: r`To output $X\ge Y$, replace the last term $(x_0\wedge\neg y_0)$ with $(x_0\vee\neg y_0)$.`,
      note: "The lecture states the cost as $n$ OTs for $n$ inputs. If a question uses that simple model, count all the inputs it names. Here the question says only Bob's bits use OT.",
    };
  },
  random(rng) {
    const pair = () => [rng.int(0, 3), rng.int(0, 3)];
    // The first pair ties in the high bit, so the missing block matters
    const tie = drawUntil(rng, pair, ([X, Y]) => X !== Y && bit(X, 1) === bit(Y, 1));
    const other = drawUntil(rng, pair, ([X, Y]) => bit(X, 1) !== bit(Y, 1));
    const aliceBits = rng.int(4, 16);
    return { X1: tie[0], Y1: tie[1], X2: other[0], Y2: other[1], m: rng.int(12, 80), aliceBits, bobBits: aliceBits + rng.int(1, 9) };
  },
});

export const garbledCost = defineFamily<{ m: number; aliceBits: number; bobBits: number; copies: number }>({
  id: 'garbledCost', name: "Cost of Yao's protocol", topic: 'garbled', refs: 'ch9:49,52,54',
  make({ m, aliceBits, bobBits, copies }) {
    const n = aliceBits + bobBits;
    const rounds = ['It stays constant', 'It doubles', 'It grows with the circuit depth', 'It grows with the number of inputs'];
    return {
      prompt: r`A circuit has $${m}$ two-input gates. Alice (the garbler) supplies $${aliceBits}$ input bits and Bob supplies $${bobBits}$. Use the lecture's cost model, where each truth-table row counts as one encryption.`,
      parts: [
        part('How many encryptions does it take to garble the circuit once?', int('enc', 'encryptions', 4 * m, 3)),
        part(r`The lecture's simple model runs one OT for each of the $n$ inputs. How many OTs is that?`, int('allOts', 'OTs', n, 2)),
        part("How many OTs remain if Alice sends her own labels directly and only Bob's inputs use OT?", int('bobOts', 'OTs', bobBits, 3)),
        part(r`For cut-and-choose, Alice garbles $${copies}$ copies of the circuit. How many encryptions does she perform in total?`, int('copies', 'encryptions', 4 * m * copies, 3)),
        part("The circuit is doubled in size. What happens to the number of communication rounds in the semi-honest protocol?", pick('rounds', 'Rounds', rounds, rounds[0], 3)),
      ],
      formula: r`$4m$ encryptions for $m$ two-input gates, $n$ OTs for $n$ inputs, and a constant number of rounds`,
      hint: 'Each two-input gate has four truth-table rows.',
      steps: [
        step('One circuit', r`$4\cdot${m}=${4 * m}$ encryptions.`),
        step('Lecture OT count', r`$n=${aliceBits}+${bobBits}=${n}$ OTs.`),
        step("Only Bob's inputs", r`Alice knows her own bits, so she sends those labels herself. Only Bob's $${bobBits}$ bits must stay hidden from the label holder, giving $${bobBits}$ OTs.`),
        step('Cut-and-choose', r`$${copies}\cdot${4 * m}=${4 * m * copies}$ encryptions. Bob has Alice open the other copies to check that they were built correctly.`),
        step('Rounds', 'All garbled tables can be sent together and all OTs can run in parallel, so the number of rounds does not depend on the circuit size.'),
      ],
      mistakes: ['Mixing up computation and rounds. A larger circuit means more work and more data, but not more rounds.', 'Multiplying the OT count by the number of gates.'],
      transfer: 'If the question gives the number of encryptions, divide by 4 to recover the number of gates.',
      note: 'The $4m$ count assumes basic garbling with two-input gates. Optimized schemes do better, but they are not part of the lecture.',
    };
  },
  random: rng => ({ m: rng.int(12, 120), aliceBits: rng.int(3, 20), bobBits: rng.int(3, 20), copies: rng.int(3, 10) }),
});

export const otProtocol = defineFamily<{ c: number; b0: number; b1: number }>({
  id: 'otProtocol', name: 'Semi-honest oblivious transfer', topic: 'ot', refs: 'ch9:37-41',
  make({ c, b0, b1 }) {
    const chosen = c ? b1 : b0;
    const pks = ['$pk_0$', '$pk_1$'];
    const cts = ['$ct_0$', '$ct_1$'];
    const views = ['Two public keys that look alike', 'One public key and one random bit', 'The choice bit $c$ in encrypted form', 'The secret key for $pk_c$'];
    return {
      prompt: r`In the lecture's semi-honest 1-out-of-2 OT, the sender holds $b_0=${b0}$ and $b_1=${b1}$. The receiver has choice bit $c=${c}$, so the receiver makes one normal key pair and one public key generated obliviously.`,
      parts: [
        part('For which public key does the receiver know the secret key?', pick('real', 'Real key', pks, pks[c], 2)),
        part('Which public key is generated without its secret key?', pick('fake', 'Oblivious key', pks, pks[1 - c], 2)),
        part('Which ciphertext can the receiver decrypt?', pick('ct', 'Ciphertext', cts, cts[c], 2)),
        part('Which value does the receiver obtain?', int('value', 'value', chosen, 2)),
        part("What does the sender receive during the protocol?", pick('view', "Sender's view", views, views[0], 2)),
        part('Explain why the sender learns nothing about $c$ and the receiver learns nothing about the other message.', self('why', 'Explanation', r`**Sender.** The sender sees only $pk_0$ and $pk_1$. An obliviously generated key is indistinguishable from a real one, so the pair looks the same for $c=0$ and $c=1$.

**Receiver.** The receiver has no secret key for $pk_{${1 - c}}$. Encryption is randomized (CPA-secure), so $ct_{${1 - c}}$ hides $b_{${1 - c}}$.`, [['The real and oblivious public keys are indistinguishable', 2], ['The receiver has no secret key for the other ciphertext', 1], ['Randomized (CPA-secure) encryption hides the other message', 1]])),
      ],
      formula: r`$pk_c=pk$ with known $sk$, $\ pk_{1-c}=pk'$ with no known secret key, $\ ct_i=E_{pk_i}(b_i)$`,
      hint: 'The receiver puts the real key in the position of the message it wants.',
      steps: [
        step('Receiver sets up keys', r`Since $c=${c}$, the real key goes in position $${c}$: $pk_${c}=pk$ and $pk_${1 - c}=pk'$. Both are sent in the order $pk_0,pk_1$.`),
        step('Sender encrypts', r`The sender returns $ct_0=E_{pk_0}(${b0})$ and $ct_1=E_{pk_1}(${b1})$.`),
        step('Receiver decrypts', r`The secret key opens $ct_${c}$, giving $b_${c}=${chosen}$. It does not open $ct_${1 - c}$.`),
        step('Privacy', r`The sender sees two public keys that look alike. The receiver cannot decrypt $ct_${1 - c}$. This argument assumes a semi-honest receiver. A malicious one could generate two real key pairs.`),
      ],
      mistakes: ['Saying the sender picks which message to send. The sender always encrypts both.', 'Using deterministic encryption. The receiver could encrypt 0 and 1 under the other key and compare.'],
      transfer: 'For 1-out-of-$k$ OT, make one real key pair and $k-1$ oblivious public keys.',
    };
  },
  random: rng => ({ c: rng.int(0, 1), b0: rng.int(10, 49), b1: rng.int(50, 99) }),
});

export const simulation = defineFamily<{ bits: number }>({
  id: 'simulation', name: 'Real/ideal simulation argument', topic: 'smc', refs: 'ch9:28-34',
  make({ bits }) {
    const value = bits === 1 ? 'a uniformly random bit' : `a uniformly random ${bits}-bit string`;
    const yesNo = ['Yes', 'No'];
    const fixes = ["Alice draws $b'$ and sends nothing to Bob", "Alice sends $b'$ to Bob twice", "Bob draws $b'$ and sends it to Alice", "Alice draws $b'$ and Bob promises to forget it"];
    return {
      prompt: r`The ideal functionality takes no input and returns $f=(b,\varnothing)$: Alice gets $b$, ${value}, and Bob gets nothing. A proposed real protocol is: Alice draws $b'$ uniformly at random, sends $b'$ to Bob, outputs $b'$, and Bob outputs nothing. Consider semi-honest parties.`,
      parts: [
        part('Looking only at the outputs, is the protocol correct?', pick('correct', 'Correct', yesNo, 'Yes', 2)),
        part(r`Bob's simulator gets only Bob's (empty) input and output. What is the highest probability that its simulated message equals Alice's output $b$?`, num('match', 'probability', 2 ** -bits, 3, 0.001)),
        part('Does the protocol securely realize $f$?', pick('secure', 'Secure', yesNo, 'No', 2)),
        part('Which change makes it secure?', pick('fix', 'Change', fixes, fixes[0], 2)),
        part('Write the argument a grader would expect, comparing the real and ideal worlds.', self('proof', 'Argument', r`In the real world, Bob's view contains $b'$ and Alice's output is the same $b'$, so the two always match. In the ideal world, $\text{sim}_B$ gets no information about $b$, so any message it produces is independent of Alice's output and matches with probability at most $2^{-${bits}}$. A distinguisher that checks whether Bob's message equals Alice's output tells the worlds apart. The joint distributions are not indistinguishable, so the protocol is not secure.`, [["Bob's real view contains $b'$, which equals Alice's output", 2], ["The simulator has no information about $b$", 1], ['Compares the joint distributions and concludes they are distinguishable', 2]])),
      ],
      formula: r`$\{\text{view}_A,\text{view}_B,(y_A,y_B)\}\ \approx\ \{\text{sim}_A(x_A,y_A),\text{sim}_B(x_B,y_B),(y_A,y_B)\}$`,
      hint: "Bob should learn nothing about $b$. Look at what is in Bob's view.",
      steps: [
        step('Correctness', r`Alice outputs a uniformly random value and Bob outputs nothing. This matches the distribution of $f$.`),
        step('Simulator', r`$\text{sim}_B(\varnothing,\varnothing)$ must invent a message without knowing $b$. Because $b$ is uniform over $2^{${bits}}=${2 ** bits}$ values, the match probability is $1/${2 ** bits}$ whatever the simulator does.`),
        step('Compare the worlds', r`Real: the message always equals Alice's output. Ideal: it equals Alice's output with probability $1/${2 ** bits}$. The joint distributions are distinguishable, so the protocol is insecure.`),
        step('Fix', "Bob should receive nothing that depends on $b'$. If Alice draws $b'$ locally and sends nothing, Bob's view is empty and trivial to simulate."),
      ],
      mistakes: ["Checking only that Bob's message looks random by itself. The **joint** distribution with Alice's output matters.", 'Concluding that a correct protocol must be secure.'],
      transfer: "For any protocol, list what each party receives, then ask whether that could be generated from the party's own input and output alone.",
    };
  },
  random: rng => ({ bits: rng.int(1, 5) }),
});
