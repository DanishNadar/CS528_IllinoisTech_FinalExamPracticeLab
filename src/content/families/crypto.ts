import { gcd, inverse, inverseSteps, isPrime, mod, modPow, powSteps } from '../../lib/numberTheory';
import type { Rng } from '../../lib/rng';
import { int, part, pick, r, self, step, text } from '../author';
import { defineFamily, drawUntil } from './family';

const dhGroups = [[11, 2], [13, 2], [13, 6], [17, 3], [19, 2], [23, 5], [29, 2], [31, 3], [37, 2]] as const;
const dhFormula = r`$K_A=g^{k_A}\bmod p,\quad K_B=g^{k_B}\bmod p,\quad K_s=K_B^{\,k_A}\bmod p=K_A^{\,k_B}\bmod p$`;

interface DhParams { p: number; g: number; a: number; b: number }

function dhValues({ p, g, a, b }: DhParams) {
  if (!isPrime(p) || g <= 1 || g >= p - 1) throw new Error('Invalid Diffie–Hellman parameters');
  const KA = modPow(g, a, p);
  const KB = modPow(g, b, p);
  return { KA, KB, S: modPow(KB, a, p) };
}

// Keeps every intermediate value distinct so that a lucky slip cannot score
function randomDh(rng: Rng, groups: readonly (readonly [number, number])[], maxExponent: number, accept: (q: DhParams) => boolean = () => true): DhParams {
  return drawUntil(rng, x => {
    const [p, g] = x.pick(groups);
    return { p, g, a: x.int(3, maxExponent), b: x.int(3, maxExponent) };
  }, q => {
    if (q.a === q.b || q.a >= q.p - 1 || q.b >= q.p - 1) return false;
    const { KA, KB, S } = dhValues(q);
    return new Set([1, KA, KB, S, (KA * KB) % q.p]).size === 5 && accept(q);
  });
}

export const dhShared = defineFamily<DhParams>({
  id: 'dhShared', name: 'Diffie–Hellman key exchange', topic: 'dh', refs: 'ch7:44-46;ch8:18-22',
  make(params) {
    const { p, g, a, b } = params;
    const { KA, KB, S } = dhValues(params);
    const options = [r`$K_B^{\,k_A}\bmod p$`, r`$K_A\cdot K_B\bmod p$`, r`$K_A^{\,k_A}\bmod p$`, r`$g^{K_B}\bmod p$`];
    return {
      prompt: r`Alice and Bob use Diffie–Hellman with public values $p=${p}$ and $g=${g}$. Alice's private key is $k_A=${a}$ and Bob's private key is $k_B=${b}$.`,
      parts: [
        part("Compute Alice's public key.", int('KA', '$K_A$', KA, 4)),
        part("Compute Bob's public key.", int('KB', '$K_B$', KB, 4)),
        part('Compute the shared secret.', int('S', '$K_s$', S, 4)),
        part('Which expression does Alice evaluate to get the shared secret?', pick('how', 'Alice computes', options, options[0], 2)),
      ],
      formula: dhFormula,
      hint: "Each party raises the other party's public key to their own private exponent.",
      steps: [
        step("Alice's public key", `$K_A=${g}^{${a}}\\bmod${p}$.\n\n${powSteps(g, a, p)}`),
        step("Bob's public key", `$K_B=${g}^{${b}}\\bmod${p}$.\n\n${powSteps(g, b, p)}`),
        step('Shared secret', `Alice computes $K_B^{\\,k_A}=${KB}^{${a}}\\bmod${p}$.\n\n${powSteps(KB, a, p)}\n\nBob gets the same value: $K_A^{\\,k_B}=${KA}^{${b}}\\bmod${p}=${S}$.`),
        step('Why they agree', r`$(g^{k_B})^{k_A}=g^{k_Ak_B}=(g^{k_A})^{k_B}\pmod p$.`),
      ],
      mistakes: [r`Multiplying the public keys. That gives $g^{k_A+k_B}$, not $g^{k_Ak_B}$.`, 'Raising your own public key to your own exponent.'],
      transfer: "If a private exponent is missing but its public key is given, you can still finish using the other party's exponent.",
      note: 'A prime this small can be broken by listing powers. Security needs a very large $p$.',
    };
  },
  random: rng => randomDh(rng, dhGroups, 12),
});

export const dhMissing = defineFamily<DhParams>({
  id: 'dhMissing', name: 'Find a missing exponent in a toy Diffie–Hellman exchange', topic: 'dh', refs: 'ch8:16-20',
  make(params) {
    const { p, g, a, b } = params;
    const { KA, KB, S } = dhValues(params);
    const table = Array.from({ length: a }, (_, i) => `- $${g}^{${i + 1}}\\equiv ${modPow(g, i + 1, p)}\\pmod{${p}}$`).join('\n');
    const reasons = ['No efficient classical algorithm is known for discrete logarithms when $p$ is very large', 'Modular exponentiation is hard to compute when $p$ is very large', 'The public key $K_A$ is never sent over the channel', 'Factoring $p$ is hard when $p$ is very large'];
    return {
      prompt: r`In a deliberately tiny exchange, $p=${p}$ and $g=${g}$ are public, Alice's public key is $K_A=${KA}$, and Bob's private key is $k_B=${b}$.`,
      parts: [
        part(r`Solve $${g}^{k_A}\equiv${KA}\pmod{${p}}$ by listing powers. Give the smallest positive $k_A$.`, int('a', '$k_A$', a, 5)),
        part("Compute Bob's public key.", int('KB', '$K_B$', KB, 3)),
        part('Compute the shared secret.', int('S', '$K_s$', S, 4)),
        part('Why does listing powers fail against a properly sized exchange?', pick('why', 'Reason', reasons, reasons[0], 2)),
      ],
      formula: dhFormula,
      hint: `Start from $${g}^1$ and keep multiplying by $${g}$, reducing modulo $${p}$ each time.`,
      steps: [
        step('List the powers', `${table}\n\nThe target $${KA}$ first appears at exponent $${a}$, so $k_A=${a}$.`),
        step("Bob's public key", `$K_B=${g}^{${b}}\\bmod${p}$.\n\n${powSteps(g, b, p)}`),
        step('Shared secret', `Use Bob's exponent: $K_s=K_A^{\\,k_B}=${KA}^{${b}}\\bmod${p}$.\n\n${powSteps(KA, b, p)}\n\nCross-check with Alice's exponent: $${KB}^{${a}}\\bmod${p}=${S}$.`),
        step('Why real parameters resist this', 'Powers modulo $p$ jump around, so there is no high-low search. With a huge $p$ the list is too long to build, and no efficient non-quantum algorithm is known.'),
      ],
      mistakes: ['Searching as if the powers increased with the exponent. They do not, once reduced modulo $p$.', 'Saying exponentiation is the hard direction. It is easy; reversing it is hard.'],
      transfer: "You can find the shared secret without $k_A$, because Bob already knows $k_B$ and $K_A$. Solving for $k_A$ is the eavesdropper's problem.",
    };
  },
  random: rng => randomDh(rng, dhGroups.slice(0, 6), 9, q => {
    const powers = Array.from({ length: q.a }, (_, i) => modPow(q.g, i + 1, q.p));
    return powers.indexOf(powers[q.a - 1]) === q.a - 1;
  }),
});

export const dhKnows = defineFamily<DhParams>({
  id: 'dhKnows', name: 'What each party knows in Diffie–Hellman', topic: 'dh', refs: 'ch8:18-20',
  make(params) {
    const { p, g, b } = params;
    const { KA, KB, S } = dhValues(params);
    const product = (KA * KB) % p;
    const eve = [r`$p,\ g,\ K_A,\ K_B$`, r`$p,\ g,\ k_A,\ k_B$`, r`$p,\ g$ only`, r`$p,\ g,\ K_A,\ K_B,\ K_s$`];
    return {
      prompt: r`Bob and Alice agree on $p=${p}$ and $g=${g}$. Bob picks $k_B=${b}$ and receives Alice's public key $K_A=${KA}$. Bob never learns $k_A$. Eve records everything sent on the channel.`,
      parts: [
        part('Compute the public key Bob sends.', int('KB', '$K_B$', KB, 3)),
        part('Compute the shared secret from what Bob knows.', int('S', '$K_s$', S, 4)),
        part('Which values does Eve see?', pick('eve', 'Eve sees', eve, eve[0], 2)),
        part('Eve multiplies the two public keys. What does she get?', int('product', r`$K_AK_B\bmod p$`, product, 3)),
        part("Explain in one or two sentences why Eve's attempt fails.", self('why', 'Explanation', r`$K_AK_B=g^{k_A+k_B}$, while the shared secret is $g^{k_Ak_B}$. To get the latter from the public keys, the known approach is to recover a private exponent, which is the discrete logarithm problem.`, [[r`States that the product gives $g^{k_A+k_B}$, not $g^{k_Ak_B}$`, 1], ['Says that finding a private exponent is a discrete logarithm problem', 1]])),
      ],
      formula: dhFormula,
      hint: "Bob's own exponent and Alice's public key are enough.",
      steps: [
        step("Bob's public key", `$K_B=${g}^{${b}}\\bmod${p}$.\n\n${powSteps(g, b, p)}`),
        step('Shared secret', `$K_s=K_A^{\\,k_B}=${KA}^{${b}}\\bmod${p}$.\n\n${powSteps(KA, b, p)}`),
        step("Eve's view", r`Only $p$, $g$, $K_A$ and $K_B$ are public. The private exponents and $K_s$ are never sent.`),
        step("Eve's attempt", r`$${KA}\cdot${KB}=${KA * KB}\equiv${product}\pmod{${p}}$, which is $g^{k_A+k_B}$ and not $K_s=${S}$.`),
      ],
      mistakes: ['Saying the shared secret is transmitted. Each side computes it locally.', 'Trying to find $k_A$ first. Bob does not need it.'],
      transfer: r`Swap the roles to get Alice's view: she knows $k_A$ and $K_B$ and computes $K_B^{\,k_A}$.`,
    };
  },
  random: rng => randomDh(rng, dhGroups, 12),
});

export const eulerPower = defineFamily<{ p: number; q: number; a: number; E: number }>({
  id: 'eulerPower', name: "Euler's theorem and large exponents", topic: 'numberTheory', refs: 'ch8:12-14,25,27',
  make({ p, q, a, E }) {
    const n = p * q;
    const phi = (p - 1) * (q - 1);
    const reduced = E % phi;
    const result = modPow(a, reduced, n);
    const inv = inverse(a, n);
    return {
      prompt: r`Let $n=${n}=${p}\cdot${q}$ and $a=${a}$. Use Euler's theorem to compute $${a}^{${E}}\bmod ${n}$ by hand.`,
      parts: [
        part("Confirm that Euler's theorem applies.", int('g', r`$\gcd(a,n)$`, 1, 2)),
        part('Compute the totient.', int('phi', r`$\phi(n)$`, phi, 3)),
        part('Reduce the exponent.', int('reduced', r`$${E}\bmod\phi(n)$`, reduced, 3)),
        part('Finish the calculation.', int('result', r`$${a}^{${E}}\bmod ${n}$`, result, 4)),
        part(r`Find the multiplicative inverse of $${a}$ modulo $${n}$.`, int('inv', r`$${a}^{-1}\bmod ${n}$`, inv, 2, n)),
      ],
      formula: r`If $\gcd(a,n)=1$ then $a^{\phi(n)}\equiv1\pmod n$, so $a^{E}\equiv a^{E\bmod\phi(n)}\pmod n$`,
      hint: r`Write $${E}$ as a multiple of $\phi(n)$ plus a remainder.`,
      steps: [
        step('Check the condition', r`$\gcd(${a},${n})=1$ because $${a}$ is divisible by neither $${p}$ nor $${q}$.`),
        step('Totient', r`$\phi(${n})=${p - 1}\cdot${q - 1}=${phi}$, so $${a}^{${phi}}\equiv1\pmod{${n}}$.`),
        step('Reduce the exponent', r`$${E}=${Math.floor(E / phi)}\cdot${phi}+${reduced}$, hence $${a}^{${E}}\equiv${a}^{${reduced}}\pmod{${n}}$.`),
        step('Compute', powSteps(a, reduced, n)),
        step('Inverse', r`$${a}\cdot${inv}=${a * inv}=${(a * inv - 1) / n}\cdot${n}+1\equiv1\pmod{${n}}$, so the inverse is $${inv}$.`),
      ],
      mistakes: [r`Reducing the exponent modulo $n$ instead of modulo $\phi(n)$.`, r`Using Euler's theorem when $\gcd(a,n)\neq1$.`],
      transfer: r`For a prime modulus, $\phi(p)=p-1$, so exponents are reduced modulo $p-1$.`,
    };
  },
  random(rng) {
    return drawUntil(rng, x => {
      const [p, q] = x.pick([[3, 5], [3, 7], [5, 7], [3, 11], [5, 11], [3, 13], [7, 11]] as const);
      const phi = (p - 1) * (q - 1);
      return { p, q, a: x.int(2, 12), E: phi * x.int(2, 9) + x.int(3, Math.min(phi - 1, 9)) };
    }, ({ p, q, a, E }) => {
      const n = p * q;
      return a < n && gcd(a, n) === 1 && modPow(a, E, n) !== 1 && modPow(a, E % n, n) !== modPow(a, E, n);
    });
  },
});

export const modularTools = defineFamily<{ a: number; n: number; base: number; exponent: number; modulus: number }>({
  id: 'modularTools', name: 'Euclid, modular inverse and repeated squaring', topic: 'numberTheory', refs: 'ch8:12-14,26',
  make({ a, n, base, exponent, modulus }) {
    const rows: string[] = [];
    let [x, y] = [n, a];
    while (y) { rows.push(`- $${x}=${Math.floor(x / y)}\\cdot${y}+${x % y}$`); [x, y] = [y, x % y]; }
    const power = (k: number) => modPow(base, k, modulus);
    return {
      prompt: 'Practice the tools every RSA problem needs: the gcd, the modular inverse and fast exponentiation.',
      parts: [
        part("Use Euclid's algorithm.", int('gcd', r`$\gcd(${n},${a})$`, 1, 2)),
        part(r`Find the inverse of $${a}$ modulo $${n}$.`, int('inv', r`$${a}^{-1}\bmod${n}$`, inverse(a, n), 4, n)),
        part(r`Compute the repeated squares modulo $${modulus}$.`, int('s2', `$${base}^2$`, power(2), 1), int('s4', `$${base}^4$`, power(4), 1), int('s8', `$${base}^8$`, power(8), 2)),
        part('Combine them.', int('result', r`$${base}^{${exponent}}\bmod${modulus}$`, power(exponent), 4)),
      ],
      formula: r`$\gcd(b,a)=\gcd(a,\ b\bmod a)$, and any power is a product of repeated squares`,
      hint: r`Write $${exponent}$ as a sum of powers of 2 to see which squares you need.`,
      steps: [
        step("Euclid's algorithm", `${rows.join('\n')}\n\nThe last non-zero remainder is $1$, so the inverse exists.`),
        step('Inverse', inverseSteps(a, n)),
        step('Repeated squaring', powSteps(base, exponent, modulus)),
      ],
      mistakes: ['Computing the full power first. Reduce after every multiplication.', 'Multiplying squares whose exponents do not add up to the target exponent.'],
      transfer: 'If the gcd is not 1, stop: there is no inverse. In RSA this means the chosen $e$ is invalid.',
    };
  },
  random(rng) {
    const first = drawUntil(rng, x => ({ a: x.int(3, 19), n: x.int(20, 96) }), q => gcd(q.a, q.n) === 1 && inverse(q.a, q.n) !== q.a);
    const second = drawUntil(rng, x => ({ base: x.int(2, 12), exponent: x.int(9, 15), modulus: x.int(17, 77) }), q => gcd(q.base, q.modulus) === 1 && modPow(q.base, 4, q.modulus) !== 1);
    return { ...first, ...second };
  },
});

const bits = (value: number, width: number) => value.toString(2).padStart(width, '0');

export const otpFeistel = defineFamily<{ m1: number; m2: number; key: number; L: number; R: number; k1: number; k2: number }>({
  id: 'otpFeistel', name: 'One-time pad and Feistel rounds', topic: 'ciphers', refs: 'ch7:18-19,28-30',
  make({ m1, m2, key, L, R, k1, k2 }) {
    const f1 = L & k1;
    const L1 = f1 ^ R;
    const f2 = L1 & k2;
    const L2 = f2 ^ L;
    const b8 = (x: number) => bits(x, 8);
    const b4 = (x: number) => bits(x, 4);
    const leak = ['It outputs $L$ unchanged', 'It cannot be decrypted', 'It outputs the key $K_1$', '$F$ is not invertible'];
    return {
      prompt: r`**One-time pad.** $M_1=\texttt{${b8(m1)}}$, $M_2=\texttt{${b8(m2)}}$ and the pad is $K=\texttt{${b8(key)}}$.

**Feistel network.** Split a block into 4-bit halves $L=\texttt{${b4(L)}}$ and $R=\texttt{${b4(R)}}$. Each round maps $(L,R)$ to $(F_K(L)\oplus R,\ L)$ with $F_K(L)=L\wedge K$ (bitwise AND). The round keys are $K_1=\texttt{${b4(k1)}}$ and $K_2=\texttt{${b4(k2)}}$.`,
      parts: [
        part('Encrypt $M_1$ with the pad.', text('c1', r`$C_1=M_1\oplus K$`, b8(m1 ^ key), 2)),
        part('The same pad is wrongly reused for $M_2$. What does an eavesdropper compute from the two ciphertexts?', text('reuse', r`$C_1\oplus C_2$`, b8(m1 ^ m2), 3)),
        part('Compute the first round function.', text('f1', '$F_{K_1}(L)$', b4(f1), 2)),
        part('Give the 8-bit block after round 1, left half first.', text('r1', 'after round 1', b4(L1) + b4(L), 2)),
        part('Give the 8-bit block after round 2, left half first.', text('r2', 'after round 2', b4(L2) + b4(L1), 3)),
        part('Why is a single round not secure?', pick('leak', 'Reason', leak, leak[0], 2)),
      ],
      formula: r`$C=M\oplus K$; one Feistel round: $(L,R)\mapsto(F_K(L)\oplus R,\ L)$`,
      hint: 'XOR gives 1 when the bits differ. AND gives 1 only when both bits are 1.',
      steps: [
        step('Encrypt', r`$\texttt{${b8(m1)}}\oplus\texttt{${b8(key)}}=\texttt{${b8(m1 ^ key)}}$.`),
        step('Pad reuse', r`$C_2=\texttt{${b8(m2 ^ key)}}$. The pad cancels: $C_1\oplus C_2=M_1\oplus M_2=\texttt{${b8(m1 ^ m2)}}$. The eavesdropper learns exactly where the two messages differ.`),
        step('Round 1', r`$F_{K_1}(L)=\texttt{${b4(L)}}\wedge\texttt{${b4(k1)}}=\texttt{${b4(f1)}}$. New left half: $\texttt{${b4(f1)}}\oplus\texttt{${b4(R)}}=\texttt{${b4(L1)}}$. New right half: the old $L=\texttt{${b4(L)}}$. Block: $\texttt{${b4(L1)}${b4(L)}}$.`),
        step('Round 2', r`$F_{K_2}(\texttt{${b4(L1)}})=\texttt{${b4(L1)}}\wedge\texttt{${b4(k2)}}=\texttt{${b4(f2)}}$. New left half: $\texttt{${b4(f2)}}\oplus\texttt{${b4(L)}}=\texttt{${b4(L2)}}$. New right half: $\texttt{${b4(L1)}}$. Block: $\texttt{${b4(L2)}${b4(L1)}}$.`),
        step('Why one round leaks', 'After one round the right half **is** $L$, in the clear. More rounds are needed; DES uses 16. AND is not invertible, yet decryption still works, because the receiver recomputes $F_K(L)$ and XORs it away.'),
      ],
      mistakes: ['Swapping the halves incorrectly. The old left half moves to the right unchanged.', 'Thinking $F$ must be invertible. The network is invertible for any $F$.', 'Assuming a random pad can be used twice.'],
      transfer: r`To decrypt a round output $(X,Y)$: $L=Y$ and $R=X\oplus F_K(Y)$.`,
    };
  },
  random(rng) {
    return drawUntil(rng, x => ({ m1: x.int(17, 238), m2: x.int(17, 238), key: x.int(17, 238), L: x.int(1, 14), R: x.int(1, 14), k1: x.int(1, 14), k2: x.int(1, 14) }),
      q => q.m1 !== q.m2 && q.k1 !== q.k2 && (q.L & q.k1) !== 0 && (q.L & q.k1) !== q.L);
  },
});

const alphabet = 'abcdefghijklmnopqrstuvwxyz';
const shiftText = (word: string, shifts: number[]) =>
  [...word].map((ch, i) => alphabet[mod(alphabet.indexOf(ch) + shifts[i % shifts.length], 26)]).join('');
const words = ['secure', 'cipher', 'public', 'modulo', 'secret', 'oracle', 'garble', 'tables', 'random', 'shared', 'binary', 'sender'];
const keywords = ['cat', 'key', 'dog', 'bad', 'hat', 'ink', 'fig', 'map'];

export const shiftCiphers = defineFamily<{ word: string; shift: number; knownPlain: string; knownShift: number; keyword: string }>({
  id: 'shiftCiphers', name: 'Shift and polyalphabetic ciphers', topic: 'ciphers', refs: 'ch7:4-7,11-14',
  make({ word, shift, knownPlain, knownShift, keyword }) {
    const shifts = [...keyword].map(c => alphabet.indexOf(c) + 1);
    const poly = shiftText(word, shifts);
    const knownCipher = shiftText(knownPlain, [knownShift]);
    const attacks = ['Letter-frequency analysis, done separately for each key position', 'None, because the key space is larger than 26', 'Factoring the keyword', 'Computing a discrete logarithm'];
    return {
      prompt: 'Use the lowercase English alphabet, wrapping from z back to a.',
      parts: [
        part(`Encrypt \`${word}\` with a shift cipher of shift $${shift}$.`, text('shift', 'ciphertext', shiftText(word, [shift]), 3)),
        part(`A known-plaintext attacker learns that \`${knownPlain}\` was encrypted as \`${knownCipher}\` with a shift cipher. Recover the key.`, int('key', 'shift', knownShift, 3, 26)),
        part(`Encrypt \`${word}\` with the polyalphabetic keyword \`${keyword}\`. Use the lecture's convention a = shift of 1, b = 2, …, z = 26.`, text('poly', 'ciphertext', poly, 4)),
        part(`How many possible keywords of length ${keyword.length} are there?`, int('count', 'keywords', 26 ** keyword.length, 2)),
        part('Which ciphertext-only attack still works on a long polyalphabetic ciphertext?', pick('attack', 'Attack', attacks, attacks[0], 2)),
      ],
      formula: r`Ciphertext letter $=$ plaintext letter $+$ key letter, modulo 26, with the keyword repeated`,
      hint: 'Repeat the keyword under the message and shift each letter by its own key letter.',
      steps: [
        step('Shift cipher', `Move every letter forward by $${shift}$: \`${word}\` becomes \`${shiftText(word, [shift])}\`.`),
        step('Known plaintext', `One letter pair is enough: \`${knownPlain[0]}\` to \`${knownCipher[0]}\` is a shift of $${knownShift}$, and every other pair agrees.`),
        step('Polyalphabetic cipher', `The shifts are ${[...keyword].map((c, i) => `${c} = ${shifts[i]}`).join(', ')}, repeated.\n\n| Plain | Shift | Cipher |\n|---|---|---|\n${[...word].map((c, i) => `| ${c} | ${shifts[i % shifts.length]} | ${poly[i]} |`).join('\n')}`),
        step('Key space', r`Each position has 26 choices, so there are $26^{${keyword.length}}=${26 ** keyword.length}$ keywords.`),
        step('Attack', `Letters that are ${keyword.length} positions apart use the same shift. Split the ciphertext into ${keyword.length} groups and analyze letter frequencies in each group.`),
      ],
      mistakes: ["Mixing the lecture's convention (a = 1) with the a = 0 convention found elsewhere.", 'Believing a large key space alone makes a cipher secure.'],
      transfer: 'To decrypt, subtract the shifts instead of adding them.',
    };
  },
  random(rng) {
    const [word, knownPlain] = rng.shuffle(words);
    return { word, knownPlain, shift: rng.int(2, 24), knownShift: rng.int(2, 24), keyword: rng.pick(keywords) };
  },
});

export const hashCosts = defineFamily<{ k: number; n: number; target: number }>({
  id: 'hashCosts', name: 'Hash attack costs', topic: 'hashAuth', refs: 'ch7:35-38',
  make({ k, n, target }) {
    const uses = ['Sign the short hash instead of the whole message', 'Encrypt the message so only the receiver can read it', 'Recover the message from its hash', 'Replace the private key'];
    return {
      prompt: r`An ideal hash function outputs $k=${k}$ bits. Where the answer is a power of 2, enter only the exponent, so for $2^{10}$ enter 10.`,
      parts: [
        part('Roughly how much work finds **any** two messages with the same hash?', int('collision', 'exponent of 2', k / 2, 4)),
        part('Roughly how much work finds a message matching one **given** hash value?', int('preimage', 'exponent of 2', k, 3)),
        part(r`All $${n}$-bit inputs are hashed. On average, how many inputs share each output?`, int('average', 'exponent of 2', n - k, 3)),
        part(r`A designer wants collision search to cost about $2^{${target}}$. How many output bits are needed?`, int('bits', 'bits', 2 * target, 2)),
        part('How does hashing make digital signatures faster?', pick('use', 'Use', uses, uses[0], 2)),
      ],
      formula: r`Collision $\approx2^{k/2}$; preimage and second preimage $\approx2^{k}$; average inputs per output $=2^{n-k}$`,
      hint: 'Finding any colliding pair is much easier than matching a fixed target.',
      steps: [
        step('Collision', r`The birthday bound gives $2^{k/2}=2^{${k / 2}}$.`),
        step('Preimage', r`Each guess matches with probability $2^{-${k}}$, so about $2^{${k}}$ guesses are needed.`),
        step('Counting', r`$2^{${n}}$ inputs map onto $2^{${k}}$ outputs, giving $2^{${n}-${k}}=2^{${n - k}}$ inputs per output on average. Collisions must exist; the goal is that nobody can find one.`),
        step('Output size', r`Set $k/2=${target}$, so $k=${2 * target}$ bits.`),
        step('Signatures', 'Public-key operations are slow, so the signer signs the short value $h(P)$ rather than all of $P$.'),
      ],
      mistakes: ['Using $2^{k/2}$ for preimages. The birthday shortcut applies only to free collisions.', 'Saying a secure hash has no collisions. It has many; they are just infeasible to find.'],
      transfer: 'Given a work factor, double the exponent for collision resistance, or use it directly for preimage resistance.',
    };
  },
  random(rng) {
    const k = rng.pick([64, 80, 96, 128, 160, 192, 224, 256]);
    return { k, n: k + rng.pick([16, 32, 40, 64, 100]), target: rng.pick([40, 64, 80, 100, 112, 128]) };
  },
});
