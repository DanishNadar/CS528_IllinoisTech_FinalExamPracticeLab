import { gcd, inverse, inverseSteps, isPrime, lcm, mod, modInv, modPow, powSteps } from '../../lib/numberTheory';
import type { Rng } from '../../lib/rng';
import { int, part, pick, r, step } from '../author';
import { defineFamily, drawUntil } from './family';

const primes = [3, 5, 7, 11, 13, 17, 19, 23];
const exponents = [3, 5, 7, 11, 13, 17];

interface Key { p: number; q: number; e: number }

function keyValues({ p, q, e }: Key) {
  const phi = (p - 1) * (q - 1);
  if (p === q || !isPrime(p) || !isPrime(q) || gcd(e, phi) !== 1) throw new Error(`Invalid RSA key ${p}, ${q}, ${e}`);
  return { N: p * q, phi, d: inverse(e, phi) };
}

function randomKey(rng: Rng, maxN = 250, maxD = 60): Key {
  return drawUntil(
    rng,
    g => {
      const [p, q] = g.shuffle(primes).slice(0, 2).sort((a, b) => a - b);
      return { p, q, e: g.pick(exponents) };
    },
    ({ p, q, e }) => {
      const phi = (p - 1) * (q - 1);
      if (p * q < 33 || p * q > maxN || e >= phi || gcd(e, phi) !== 1) return false;
      const d = inverse(e, phi);
      return d > 1 && d <= maxD;
    },
  );
}

// Avoids keys where the message encrypts to itself or to a trivial residue
function randomMessage(rng: Rng, { p, q, e }: Key): number {
  const N = p * q;
  return drawUntil(rng, g => g.int(2, Math.min(N - 2, 40)), m => ![m, 0, 1].includes(modPow(m, e, N)));
}

// Some small keys leave almost every message fixed, so the key and message are drawn together
function randomKeyAndMessage(rng: Rng, maxN?: number, maxD?: number, accept: (key: Key) => boolean = () => true): Key & { M: number } {
  const key = drawUntil(rng, g => randomKey(g, maxN, maxD), candidate => {
    const N = candidate.p * candidate.q;
    const moving = Array.from({ length: Math.min(N - 3, 39) }, (_, i) => i + 2).some(m => ![m, 0, 1].includes(modPow(m, candidate.e, N)));
    return moving && accept(candidate);
  });
  return { ...key, M: randomMessage(rng, key) };
}

const primePart = (p: number, q: number, points: number, prompt: string) =>
  ({ ...part(prompt, int('p', '$p$', p, points), int('q', '$q$', q, points)), unordered: true });

const toyNote = 'These numbers are tiny so the arithmetic fits on paper. Real RSA uses primes hundreds of digits long plus randomized padding.';

export const rsaBreak = defineFamily<Key & { M: number }>({
  id: 'rsaBreak', name: 'Break a small RSA key', topic: 'rsa', refs: 'a3:3;ch8:26,29',
  make({ p, q, e, M }) {
    const { N, phi, d } = keyValues({ p, q, e });
    const C = modPow(M, e, N);
    return {
      prompt: r`We have an RSA public-key cryptosystem with public key $(N=${N},\ e=${e})$. Break the system, then read an intercepted message. Show your work in detail.`,
      parts: [
        primePart(p, q, 2, 'Find the prime factors (either order).'),
        part('Find the totient.', int('phi', r`$\phi(N)$`, phi, 2)),
        part('Find the private key.', int('d', '$d$', d, 4, phi)),
        part(r`The ciphertext is $C=${C}$. Recover the plaintext using your private key.`, int('M', '$M$', M, 4)),
      ],
      formula: r`$N=pq,\quad \phi(N)=(p-1)(q-1),\quad ed\equiv 1 \pmod{\phi(N)},\quad M=C^d \bmod N$`,
      hint: r`Try dividing $${N}$ by small primes first. Everything else follows from $p$ and $q$.`,
      steps: [
        step('Factor N', r`Test small primes in order. The first one that divides $${N}$ is $${Math.min(p, q)}$: $${N} = ${p}\cdot ${q}$, and both factors are prime.`),
        step('Totient', r`$$\phi(${N})=(${p}-1)(${q}-1)=${p - 1}\cdot ${q - 1}=${phi}$$`),
        step('Private exponent', inverseSteps(e, phi)),
        step('Decrypt', `$M = C^d \\bmod N = ${C}^{${d}} \\bmod ${N}$.\n\n${powSteps(C, d, N)}\n\nCheck by re-encrypting: $${M}^{${e}} \\bmod ${N} = ${C}$.`),
      ],
      mistakes: [r`Solving $ed\equiv1$ modulo $N$ instead of modulo $\phi(N)$.`, 'Using the public exponent to decrypt. (When $d=e$ by coincidence the result is the same, but the reasoning is still wrong.)', r`Reducing the final power modulo $\phi(N)$. Messages are reduced modulo $N$; only exponents live modulo $\phi(N)$.`],
      transfer: r`If $p$ or $q$ is given, skip the factoring. If $d$ is given and $e$ is missing, solve the same congruence for $e$, because $e$ and $d$ are inverses of each other modulo $\phi(N)$.`,
      note: toyNote,
    };
  },
  random: rng => randomKeyAndMessage(rng, 200, 40),
});

export const rsaKeygen = defineFamily<Key & { M: number }>({
  id: 'rsaKeygen', name: 'RSA key generation, encryption and decryption', topic: 'rsa', refs: 'ch7:49-51;ch8:26,30-31',
  make({ p, q, e, M }) {
    const { N, phi, d } = keyValues({ p, q, e });
    const C = modPow(M, e, N);
    return {
      prompt: r`Alice builds an RSA key from $p=${p}$, $q=${q}$ and chooses $e=${e}$. Bob then sends her the message $M=${M}$.`,
      parts: [
        part('Compute the modulus and the totient.', int('N', '$N$', N, 1), int('phi', r`$\phi(N)$`, phi, 2)),
        part('Confirm that $e$ is allowed.', int('g', r`$\gcd(e,\phi(N))$`, 1, 1)),
        part('Find the private exponent.', int('d', '$d$', d, 4, phi)),
        part('Compute the ciphertext Bob sends.', int('C', '$C$', C, 3)),
        part(r`To decrypt, Alice computes $\text{base}^{\text{exponent}} \bmod N$. Fill in the two values.`, int('base', 'base', C, 1), int('exponent', 'exponent', d, 2, phi)),
      ],
      formula: r`$C=M^e \bmod N,\qquad M=C^d \bmod N,\qquad ed\equiv 1\pmod{\phi(N)}$`,
      hint: "Bob only needs Alice's public key $(e,N)$. Alice needs $d$.",
      steps: [
        step('Modulus and totient', r`$N=${p}\cdot${q}=${N}$ and $\phi(N)=${p - 1}\cdot${q - 1}=${phi}$.`),
        step('Is e valid?', r`$\gcd(${e},${phi})=1$, so $${e}$ has an inverse modulo $${phi}$ and the key is valid.`),
        step('Private exponent', inverseSteps(e, phi)),
        step('Encrypt', `$C=${M}^{${e}} \\bmod ${N}$.\n\n${powSteps(M, e, N)}`),
        step('Decrypt', `Alice computes $${C}^{${d}} \\bmod ${N}$.\n\n${powSteps(C, d, N)}\n\nShe recovers $M=${M}$.`),
      ],
      mistakes: [r`Writing $\phi(N)=N-1$. That holds only when $N$ is prime.`, r`Multiplying $M\cdot e$ instead of raising $M$ to the power $e$.`, 'Encrypting with a private key when the goal is confidentiality.'],
      transfer: 'If the ciphertext is given and the message is missing, run only the last step. If one prime is missing, divide $N$ by the known prime.',
      note: toyNote,
    };
  },
  random: rng => randomKeyAndMessage(rng),
});

export const rsaFromPhi = defineFamily<Key & { M: number }>({
  id: 'rsaFromPhi', name: 'Recover p and q from N and φ(N)', topic: 'rsa', refs: 'ch8:25-26,29',
  make({ p, q, e, M }) {
    const { N, phi, d } = keyValues({ p, q, e });
    const C = modPow(M, e, N);
    const sum = p + q;
    const root = Math.abs(p - q);
    return {
      prompt: r`A student publishes the toy RSA key $(N=${N},\ e=${e})$ and also writes down $\phi(N)=${phi}$. Use this to recover the rest of the key **without** trial division.`,
      parts: [
        part(r`Use $\phi(N)=N-(p+q)+1$ to find the sum of the primes.`, int('sum', '$p+q$', sum, 3)),
        primePart(p, q, 2, 'Find the two primes (either order).'),
        part('Find the private exponent.', int('d', '$d$', d, 4, phi)),
        part(r`Encrypt $M=${M}$ with the public key.`, int('C', '$C$', C, 3)),
      ],
      formula: r`$\phi(N)=(p-1)(q-1)=N-(p+q)+1$, and $p,q$ are the roots of $x^2-(p+q)x+N=0$`,
      hint: 'Expand $(p-1)(q-1)$ and replace $pq$ with $N$.',
      steps: [
        step('Sum of the primes', r`$$p+q=N-\phi(N)+1=${N}-${phi}+1=${sum}$$`),
        step('Solve for p and q', r`$p$ and $q$ satisfy $x^2-${sum}x+${N}=0$. The discriminant is $${sum}^2-4\cdot${N}=${root * root}=${root}^2$, so $$x=\frac{${sum}\pm${root}}{2}\in\{${Math.min(p, q)},\ ${Math.max(p, q)}\}$$ Check: $${p}\cdot${q}=${N}$.`),
        step('Private exponent', inverseSteps(e, phi)),
        step('Encrypt', `$C=${M}^{${e}} \\bmod ${N}$.\n\n${powSteps(M, e, N)}`),
      ],
      mistakes: ['Forgetting the $+1$ in $N-(p+q)+1$.', r`Believing $\phi(N)$ is harmless to publish. Anyone who has it computes $d$ immediately.`],
      transfer: r`The same identity finds $N$ when you know $\phi(N)$ and $p+q$: $N=\phi(N)+(p+q)-1$.`,
      note: toyNote,
    };
  },
  random: rng => randomKeyAndMessage(rng, 300),
});

export const rsaMissingPrime = defineFamily<Key & { M: number }>({
  id: 'rsaMissingPrime', name: 'Rebuild an RSA key from one prime and φ(N)', topic: 'rsa', refs: 'ch8:25-26;a3:3',
  make({ p, q, e, M }) {
    const { N, phi, d } = keyValues({ p, q, e });
    const C = modPow(M, e, N);
    return {
      prompt: r`Part of an RSA worksheet is smudged. You can still read $p=${p}$, $\phi(N)=${phi}$ and $e=${e}$. Recover the missing values.`,
      parts: [
        part('Find the other prime.', int('q', '$q$', q, 3)),
        part('Find the modulus.', int('N', '$N$', N, 2)),
        part('Confirm that $e$ is valid.', int('g', r`$\gcd(e,\phi(N))$`, 1, 2)),
        part('Find the private exponent.', int('d', '$d$', d, 4, phi)),
        part(r`A ciphertext $C=${C}$ arrives. Decrypt it.`, int('M', '$M$', M, 3)),
      ],
      formula: r`$q=\dfrac{\phi(N)}{p-1}+1,\qquad N=pq$`,
      hint: r`$\phi(N)=(p-1)(q-1)$ has only one unknown left.`,
      steps: [
        step('Missing prime', r`$$q-1=\frac{${phi}}{${p}-1}=\frac{${phi}}{${p - 1}}=${q - 1}\quad\Rightarrow\quad q=${q}$$`),
        step('Modulus', r`$N=${p}\cdot${q}=${N}$.`),
        step('Check e', r`$\gcd(${e},${phi})=1$, so an inverse exists.`),
        step('Private exponent', inverseSteps(e, phi)),
        step('Decrypt', `$M=${C}^{${d}} \\bmod ${N}$.\n\n${powSteps(C, d, N)}`),
      ],
      mistakes: [r`Computing $q=\phi(N)/p$. The factor is $p-1$, not $p$.`, 'Stopping at $q-1$ and forgetting to add 1.'],
      transfer: r`Given $N$ and $p$ instead, use $q=N/p$. Given $d$ and $\phi(N)$ with $e$ missing, compute $e=d^{-1}\bmod\phi(N)$.`,
      note: toyNote,
    };
  },
  random: rng => randomKeyAndMessage(rng, 250, 50),
});

export const rsaAudit = defineFamily<Key & { M: number; badE: number }>({
  id: 'rsaAudit', name: 'Audit an incorrect RSA key pair', topic: 'rsa', refs: 'ch7:49;ch8:26-27',
  make({ p, q, e, M, badE }) {
    const { N, phi, d } = keyValues({ p, q, e });
    const badD = inverse(e, N);
    const C = modPow(M, e, N);
    const badGcd = gcd(badE, phi);
    const verdicts = ['Yes, the pair is valid', 'No, the pair is invalid'];
    return {
      prompt: r`A classmate uses $p=${p}$, $q=${q}$, $e=${e}$ and claims that the private exponent is $d'=${badD}$. Audit the key.`,
      parts: [
        part(r`Test the claimed pair.`, int('check', r`$ed' \bmod \phi(N)$`, mod(e * badD, phi), 3)),
        part(r`Is $d'$ a correct private exponent?`, pick('valid', 'Verdict', verdicts, verdicts[1], 2)),
        part('Find the correct private exponent.', int('d', '$d$', d, 4, phi)),
        part(r`Decrypt $C=${C}$ with the correct key.`, int('M', '$M$', M, 3)),
        part(r`The classmate also considered $e=${badE}$. Compute the gcd that shows why it is not allowed.`, int('gcd', r`$\gcd(${badE},\phi(N))$`, badGcd, 2)),
      ],
      formula: r`A key pair is valid when $ed\equiv1\pmod{\phi(N)}$, which requires $\gcd(e,\phi(N))=1$`,
      hint: r`Find $\phi(N)$ first and do the test modulo $\phi(N)$, not modulo $N$.`,
      steps: [
        step('Totient', r`$N=${N}$ and $\phi(N)=${p - 1}\cdot${q - 1}=${phi}$.`),
        step('Check the claimed pair', r`$${e}\cdot${badD}=${e * badD}$ and $${e * badD}\bmod ${phi}=${mod(e * badD, phi)}\neq 1$, so the pair is invalid. The classmate solved $${e}d'\equiv 1\pmod{${N}}$: indeed $${e * badD}\bmod${N}=1$. The wrong modulus was used.`),
        step('Correct exponent', inverseSteps(e, phi)),
        step('Decrypt', `$M=${C}^{${d}} \\bmod ${N}$.\n\n${powSteps(C, d, N)}`),
        step('Why the other exponent fails', r`$\gcd(${badE},${phi})=${badGcd}\neq1$, so $${badE}$ has no inverse modulo $${phi}$ and no private exponent exists.`),
      ],
      mistakes: [r`Testing $ed\bmod N$. The correct test uses $\phi(N)$.`, r`Checking $\gcd(e,N)$ instead of $\gcd(e,\phi(N))$.`],
      transfer: r`To audit any pair $(e,d)$, compute $ed\bmod\phi(N)$ first. If it is 1, the pair works for every message.`,
      note: toyNote,
    };
  },
  random(rng) {
    // The wrong exponent must genuinely fail, so it may not be an inverse modulo lcm(p-1, q-1) either
    const key = randomKeyAndMessage(rng, 200, 45, ({ p, q, e }) => {
      const badD = modInv(e, p * q);
      return badD !== null && mod(e * badD, lcm(p - 1, q - 1)) !== 1;
    });
    const phi = (key.p - 1) * (key.q - 1);
    return { ...key, badE: drawUntil(rng, g => g.int(3, 21), x => x < phi && gcd(x, phi) > 1) };
  },
});

export const rsaConfAuth = defineFamily<{ p: number; q: number; eA: number; eB: number; M: number }>({
  id: 'rsaConfAuth', name: 'RSA for confidentiality plus authentication', topic: 'rsa', refs: 'ch7:42,52-56',
  make({ p, q, eA, eB, M }) {
    const { N, phi, d: dA } = keyValues({ p, q, e: eA });
    const { d: dB } = keyValues({ p, q, e: eB });
    const S = modPow(M, dA, N);
    const C = modPow(S, eB, N);
    const keys = ["Alice's public key", "Alice's private key", "Bob's public key", "Bob's private key"];
    return {
      prompt: r`As in the lecture's simplified example, Alice and Bob both use $N=${N}=${p}\cdot${q}$. Alice's public exponent is $e_A=${eA}$ and Bob's is $e_B=${eB}$. Alice sends Bob $M=${M}$ so that only Bob can read it **and** Bob knows it came from Alice.`,
      parts: [
        part('Which key does Alice apply for authentication, and which for confidentiality?', pick('auth', 'Authentication', keys, keys[1], 1), pick('conf', 'Confidentiality', keys, keys[2], 1)),
        part("Find Alice's private exponent.", int('dA', '$d_A$', dA, 3, phi)),
        part('Alice first applies her private key.', int('S', r`$S=M^{d_A}\bmod N$`, S, 3)),
        part("She then applies Bob's public key.", int('C', r`$C=S^{e_B}\bmod N$`, C, 3)),
        part('Find the private exponent Bob uses to remove the outer layer.', int('dB', '$d_B$', dB, 3, phi)),
      ],
      formula: r`$C=\left(M^{d_A}\bmod N\right)^{e_B}\bmod N,\qquad M=\left(C^{d_B}\bmod N\right)^{e_A}\bmod N$`,
      hint: 'Only the owner can use a private key. Ask who must be the only person able to do each step.',
      steps: [
        step('Choose the keys', "Only Alice can apply **Alice's private key**, so it authenticates her. Only Bob can undo **Bob's public key**, so it keeps the message confidential."),
        step("Alice's private exponent", r`$\phi(${N})=${phi}$. ` + inverseSteps(eA, phi)),
        step('Authenticate', `$S=${M}^{${dA}}\\bmod ${N}$.\n\n${powSteps(M, dA, N)}`),
        step('Encrypt for Bob', `$C=${S}^{${eB}}\\bmod ${N}$.\n\n${powSteps(S, eB, N)}`),
        step("Bob's private exponent", `${inverseSteps(eB, phi)}\n\nBob computes $${C}^{${dB}}\\bmod${N}=${S}$, then $${S}^{${eA}}\\bmod${N}=${M}$ with Alice's public key.`),
      ],
      mistakes: ["Encrypting with Alice's public key. Then only Alice could read it.", "Thinking a message under Alice's private key is secret. Anyone has her public key and can undo it."],
      transfer: 'For confidentiality only, keep just the $e_B$ step. For authentication only, keep just the $d_A$ step.',
      note: 'Sharing one modulus between two users is acceptable only in this teaching example. In practice each user generates their own $N$, and signatures are computed on a padded hash.',
    };
  },
  random(rng) {
    return drawUntil(rng, g => {
      const [p, q] = g.pick([[3, 11], [5, 7], [5, 11], [7, 11], [3, 17], [5, 13]] as const);
      const [eA, eB] = g.shuffle(exponents).slice(0, 2);
      return { p, q, eA, eB, M: g.int(2, 20) };
    }, ({ p, q, eA, eB, M }) => {
      const phi = (p - 1) * (q - 1);
      if (gcd(eA, phi) !== 1 || gcd(eB, phi) !== 1 || eA >= phi || eB >= phi || (eA * eB) % phi === 1) return false;
      const S = modPow(M, inverse(eA, phi), p * q);
      const C = modPow(S, eB, p * q);
      return S > 1 && S !== M && C > 1 && C !== M && C !== S;
    });
  },
});

export const rsaChooseE = defineFamily<Key & { M: number; badE: [number, number] }>({
  id: 'rsaChooseE', name: 'Choose a valid public exponent and decrypt', topic: 'rsa', refs: 'ch7:48-49;ch8:25-26',
  make({ p, q, e, M, badE }) {
    const { N, phi, d } = keyValues({ p, q, e });
    const C = modPow(M, e, N);
    const candidates = [e, ...badE].sort((a, b) => a - b);
    return {
      prompt: r`For $p=${p}$ and $q=${q}$, exactly one of the candidates $${candidates.join(', ')}$ is a valid RSA public exponent.`,
      parts: [
        part('Compute the modulus and the totient.', int('N', '$N$', N, 1), int('phi', r`$\phi(N)$`, phi, 1)),
        part(r`Compute each candidate's gcd with $\phi(N)$.`, ...candidates.map(c => int(`g${c}`, r`$\gcd(${c},\phi(N))$`, gcd(c, phi), 1))),
        part('Which candidate is valid?', pick('e', '$e$', candidates.map(String), String(e), 2)),
        part('Find the matching private exponent.', int('d', '$d$', d, 4, phi)),
        part(r`Decrypt $C=${C}$.`, int('M', '$M$', M, 3)),
      ],
      formula: r`$e$ is valid when $\gcd(e,\phi(N))=1$`,
      hint: r`Factor $\phi(N)$ into primes. A valid $e$ shares none of them.`,
      steps: [
        step('Modulus and totient', r`$N=${N}$ and $\phi(N)=${p - 1}\cdot${q - 1}=${phi}$.`),
        step('Test the candidates', candidates.map(c => r`- $\gcd(${c},${phi})=${gcd(c, phi)}$${c === e ? ', valid' : ', not valid'}`).join('\n')),
        step('Private exponent', inverseSteps(e, phi)),
        step('Decrypt', `$M=${C}^{${d}}\\bmod${N}$.\n\n${powSteps(C, d, N)}`),
      ],
      mistakes: [r`Requiring $e$ to be coprime to $N$ rather than to $\phi(N)$.`, r`Assuming any odd number or any prime works. A prime $e$ fails when it divides $\phi(N)$.`],
      transfer: r`For large $\phi(N)$, use Euclid's algorithm for the gcd. A gcd above 1 means no $d$ exists, so stop there.`,
      note: toyNote,
    };
  },
  random(rng) {
    const key = randomKeyAndMessage(rng, 250, 50);
    const phi = (key.p - 1) * (key.q - 1);
    const bad = [3, 5, 7, 9, 11, 14, 15, 21, 22, 10, 6, 8].filter(x => x < phi && gcd(x, phi) > 1);
    return { ...key, badE: rng.shuffle(bad).slice(0, 2) as [number, number] };
  },
});
