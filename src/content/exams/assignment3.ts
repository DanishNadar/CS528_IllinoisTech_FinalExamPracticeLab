import type { Exam, TfQuestion, TopicId } from '../../types';
import { inverseSteps } from '../../lib/numberTheory';
import { int, mc, part, r, step, tf, written } from '../author';

// Question wording and point values are copied from Assignment 3
const statement = (
  n: number, topic: TopicId, refs: string, prompt: string, answer: boolean, why: string, hint: string, corrected?: string, note?: string,
): TfQuestion => tf(`a3-t${n}`, topic, `a3:1;${refs}`, prompt, answer, why, hint, corrected, { points: 0.25, origin: 'verbatim', note });

const choice = { points: 0.25, origin: 'verbatim' } as const;

export const assignment3: Exam = {
  id: 'a3',
  kind: 'assignment',
  number: 'Assignment 3',
  title: 'Assignment 3 Practice',
  blurb: 'The exact questions from Assignment 3: nine true/false, five multiple choice, and Break The RSA.',
  minutes: 30,
  questions: [
    statement(1, 'symAsym', 'ch8:2,9', 'In symmetric cryptography, the same key is used for both encryption and decryption.', true, 'This is the definition of symmetric cryptography: sender and receiver share one secret key.', 'What does the word "symmetric" describe?'),
    statement(2, 'symAsym', 'ch8:3-4,7-9', 'A public-key cryptosystem eliminates the need for secure key distribution.', true, 'Alice and Bob do not have to share a secret key in advance. The public key can be sent over an open channel, which is the problem public-key cryptography was designed to solve.', 'Compare what must be kept secret while it is being sent in each kind of system.', undefined, 'The wording is debatable. Nothing **secret** has to be distributed, so the course answer is True. A public key must still be authentic: Bob needs to know the key really belongs to Alice. If you get this as a written question, state both points.'),
    statement(3, 'symAsym', 'ch8:7', 'Public-key cryptography uses two keys: a public key and a symmetric key.', false, 'The two keys are a public key, known to anyone, and a private key, known only to its owner.', 'Name the two keys in an RSA key pair.', 'Public-key cryptography uses two keys: a public key and a **private** key.'),
    statement(4, 'symAsym', 'ch8:10', 'A trapdoor one-way function is hard to reverse unless you have specific secret information.', true, 'The secret information is the trapdoor. In RSA, encryption is easy for anyone, but reversing it is hard without the private key.', 'What does a trapdoor give its owner?'),
    statement(5, 'symAsym', 'ch8:9', 'Asymmetric cryptography is generally faster than symmetric cryptography.', false, 'Public-key operations use large-number exponentiation and are much slower. The lecture says RSA is 100 to 1000 times slower than DES.', 'Why do real systems use public-key cryptography only to set up a symmetric key?', 'Asymmetric cryptography is generally **slower** than symmetric cryptography.'),
    statement(6, 'rsa', 'ch8:18,29', 'RSA relies on the difficulty of solving discrete logarithms.', false, 'RSA is based on the difficulty of factoring a large integer $N=pq$. Diffie–Hellman is the one based on discrete logarithms.', 'Which of RSA and Diffie–Hellman uses a modulus with two secret primes?', 'RSA relies on the difficulty of **factoring large integers**.'),
    statement(7, 'symAsym', 'ch8:9', 'A key size of 128 bits provides the same level of security for both symmetric and asymmetric systems.', false, 'A 128-bit symmetric key must be found by searching about $2^{128}$ keys. A 128-bit RSA modulus can be factored easily, so asymmetric systems need much longer keys.', 'Does an attacker on RSA have to try every key?', 'Asymmetric systems need **much longer keys** than symmetric systems for the same level of security.'),
    statement(8, 'rsa', 'ch8:29', 'The security of RSA depends on the factoring problem being computationally hard.', true, r`Factoring $N$ gives $p$ and $q$, then $\phi(N)$, then $d$. If factoring were easy, RSA would be broken.`, 'What can you compute once you know $p$ and $q$?'),
    statement(9, 'dh', 'ch7:44-46;ch8:19-20', 'In Diffie-Hellman, both parties end up with the same shared secret key.', true, r`Alice computes $(g^{k_B})^{k_A}$ and Bob computes $(g^{k_A})^{k_B}$. Both equal $g^{k_Ak_B}\bmod p$.`, 'Write what each side computes from the other public key.'),

    mc('a3-m1', 'symAsym', 'a3:1-2;ch8:2-4', 'Which of the following is a problem with symmetric cryptography?', 'Think about two people who have never met.', [
      ['Slow performance', 'Symmetric ciphers are the fast ones.'],
      ['Insecure algorithms', 'Well-designed symmetric ciphers such as AES are considered secure.'],
      ['Key distribution', 'Correct. Both parties need the same secret key before they can communicate, and sending it safely is the difficulty.'],
      ['No confidentiality', 'Providing confidentiality is exactly what symmetric encryption does.'],
    ], { ...choice, keepOrder: 2 }),
    mc('a3-m2', 'rsa', 'a3:2;ch8:29', 'RSA is based on which mathematical problem?', 'What must an attacker do to $N$ to find the private key?', [
      ['Discrete logarithms', 'This is the problem behind Diffie–Hellman.'],
      ['Factoring large integers', 'Correct. Factoring $N$ reveals $p$ and $q$, and then the private key.'],
      ['Solving polynomials', 'RSA security is not based on finding polynomial roots over ordinary numbers.'],
      ['Graph isomorphism', 'This is a different problem and is not used in RSA.'],
    ], { ...choice, keepOrder: 1 }),
    mc('a3-m3', 'rsa', 'a3:2;ch7:48-49;ch8:25-26', 'What is Euler’s Totient Function $\\phi(N)$ used for in RSA?', 'Which equation connects $e$ and $d$?', [
      ['Calculating ciphertext', r`The ciphertext is $M^e\bmod N$, which does not use $\phi(N)$.`],
      ['Choosing the public key', r`Partly related, since $e$ must be coprime to $\phi(N)$. But $\phi(N)$ is also needed to compute $d$, so the pair is the complete answer.`],
      ['Generating key pairs', r`Correct. $e$ must satisfy $\gcd(e,\phi(N))=1$, and $d$ is found from $ed\equiv1\pmod{\phi(N)}$.`],
      ['Determining primality', r`RSA chooses $p$ and $q$ as primes first. $\phi(N)$ is computed afterward.`],
    ], { ...choice, keepOrder: 2 }),
    mc('a3-m4', 'rsa', 'a3:2;ch8:26-27', 'In RSA, what is the result of decrypting ciphertext $C = M^e \\bmod N$?', r`Compute $C^d\bmod N$ in terms of $M$.`, [
      ['A hash of the message', 'RSA decryption reverses encryption. A hash cannot be reversed.'],
      ['The public key', 'The public key $(N,e)$ is an input, and everyone already knows it.'],
      ['The original message $M$', r`Correct. $C^d=M^{ed}\equiv M\pmod N$ because $ed\equiv1\pmod{\phi(N)}$.`],
      ['The product of two primes', 'That is the modulus $N$.'],
    ], { ...choice, keepOrder: 2 }),
    mc('a3-m5', 'dh', 'a3:2;ch7:44;ch8:18-20', 'What does the Diffie-Hellman key exchange securely produce?', 'What do both sides hold at the end that nobody sent?', [
      ['A public key', 'Public keys are exchanged during the protocol. They are not its result.'],
      ['A shared symmetric key', r`Correct. Both parties compute the same secret $g^{k_Ak_B}\bmod p$.`],
      ['A digital signature', 'Basic Diffie–Hellman does not sign anything.'],
      ['A message digest', 'A digest comes from a hash function.'],
    ], { ...choice, keepOrder: 1 }),

    { ...written('a3-w1', 'rsa', 'a3:3;ch8:26-27,29', {
      prompt: '**Break The RSA.** We have an RSA public-key cryptosystem with a public key $(N=39,\\ e=5)$.',
      parts: [
        { ...part('1. (5 points) Break the system and find the following. Show your work in detail.\n\nThe two primes, in either order:', int('p', '$P$', 3, 1), int('q', '$q$', 13, 1)), unordered: true },
        part('The totient and the private key:', int('phi', r`$\phi(N)$`, 24, 1), int('d', 'private key $d$', 5, 2, 24)),
        part('2. (1.5 points) We have a cipher-text: $C=3$. Recover corresponding plain-text $M$ from this cipher-text using your calculated private key. (Show your work).', int('M', '$M$', 9, 1.5)),
      ],
      formula: r`$N=pq,\quad \phi(N)=(p-1)(q-1),\quad ed\equiv1\pmod{\phi(N)},\quad M=C^d\bmod N$`,
      hint: 'Find the two primes whose product is 39.',
      steps: [
        step('Factor N', r`$39$ is odd. Its digits add to $12$, so $3$ divides it: $39=3\cdot13$. Both factors are prime, so $p=3$ and $q=13$.`),
        step('Totient', r`$$\phi(39)=(3-1)(13-1)=2\cdot12=24$$`),
        step('Private key', `${inverseSteps(5, 24)}\n\nHere the private exponent happens to equal the public exponent. That is a coincidence of these small numbers.`),
        step('Decrypt', r`$$M=C^d\bmod N=3^5\bmod39=243\bmod39$$ Since $6\cdot39=234$, we get $M=243-234=9$.`),
        step('Check', r`Encrypting again: $9^5=59049=1514\cdot39+3$, so $9^5\bmod39=3=C$.`),
      ],
      mistakes: [r`Solving $5d\equiv1\pmod{39}$, which gives $d=8$. The modulus for exponents is $\phi(N)=24$.`, 'Deciding that $d=5$ must be wrong because it equals $e$. Check it: $5\\cdot5=25\\equiv1\\pmod{24}$.', r`Writing only the final values. The assignment asks for detailed work, so show the factorization, $\phi(N)$, the inverse check and the power.`],
      transfer: 'The same five steps break any key with a small $N$. Use the RSA drill in the question bank for unlimited versions.',
      note: 'Partial credit splits the 5 points as $p$ 1, $q$ 1, $\\phi(N)$ 1 and $d$ 2. The assignment gives only the totals of 5 and 1.5.',
    }), origin: 'verbatim', family: 'rsaBreak', params: { p: 3, q: 13, e: 5, M: 9 } },
  ],
};
