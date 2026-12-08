import type { Exam } from '../../types';
import { mc, r, tf } from '../author';
import { fromFamily } from '../families';
import { dhMissing, otpFeistel } from '../families/crypto';
import { secureCompare } from '../families/mpc';
import { rsaFromPhi, rsaKeygen } from '../families/rsa';

// The question is quoted from the materials, and the answer choices were added
const quoted = { origin: 'choices' } as const;

export const mock2: Exam = {
  id: 'mock2',
  kind: 'mock',
  number: 'Mock Final 2',
  title: 'Cryptography Emphasis',
  blurb: 'Mostly Chapters 7 and 8: RSA from different starting points, discrete logarithms, the one-time pad, Feistel rounds and hashes.',
  minutes: 120,
  questions: [
    tf('m2-t1', 'ciphers', 'ch7:18-19,22', 'A one-time pad may be reused for two messages as long as it was generated at random.', false, r`Reusing the pad gives $C_1\oplus C_2=M_1\oplus M_2$, which leaks how the messages are related.`, 'XOR two ciphertexts that were made with the same pad.', 'A one-time pad must be random **and used only once**.'),
    tf('m2-t2', 'ciphers', 'ch7:28-30', 'In a Feistel network, the round function $F_K$ must be invertible for decryption to work.', false, r`The receiver gets $L$ directly, recomputes $F_K(L)$ and XORs it away to find $R$. $F_K$ itself is never inverted.`, 'What does the receiver already have after one round?', 'In a Feistel network, decryption works **even if** the round function $F_K$ is not invertible.'),
    tf('m2-t3', 'ciphers', 'ch7:31-32', 'If a block cipher is used deterministically, an eavesdropper can tell when the same block is sent twice under the same key.', true, 'The same input and key always give the same output. This is the "buy, buy" versus "buy, sell" example.', 'What changes between two encryptions of the same block?'),
    tf('m2-t4', 'numberTheory', 'ch7:48;ch8:25', r`For every prime $p$, $\phi(p)=p-1$.`, true, 'None of the numbers $1,\\dots,p-1$ shares a factor with a prime $p$.', 'Which smaller numbers share a factor with a prime?'),
    tf('m2-t5', 'numberTheory', 'ch8:25', r`If $\gcd(a,n)=1$, then $a^{\phi(n)}\equiv1\pmod n$.`, true, "This is Euler's theorem. It is the key step in the proof that RSA decryption works.", 'Which theorem is used in the RSA proof?'),
    tf('m2-t6', 'dh', 'ch8:18-20', 'In Diffie–Hellman, Alice encrypts the shared secret and sends it to Bob.', false, r`Nobody sends the shared secret. Each side computes it from its own private key and the other side's public key.`, 'What is actually sent over the channel?', 'In Diffie–Hellman, Alice and Bob exchange only **public keys**, and each computes the shared secret locally.'),
    tf('m2-t7', 'dh', 'ch8:18', 'Diffie–Hellman is an algorithm for encrypting and decrypting messages.', false, 'The lecture stresses that it is a key exchange algorithm, not one for encryption or decryption.', 'What do the parties do with the result?', 'Diffie–Hellman is an algorithm for **exchanging a key**.'),
    tf('m2-t8', 'hashAuth', 'ch7:38-40', 'Anyone who knows the message and the hash function can compute its HMAC.', false, 'HMAC also takes a secret key $K$. Without $K$ the value cannot be computed, which is why it authenticates the message.', 'How does a MAC differ from a plain hash?', 'Only someone who knows the **secret key** $K$ can compute the HMAC of a message.'),
    tf('m2-t9', 'symAsym', 'ch7:42,52-55', "Encrypting a message with the sender's private key keeps it confidential.", false, "Anyone can decrypt it with the sender's public key. It provides authentication, not confidentiality.", "Who has the key that undoes the operation?", "Encrypting a message with the sender's private key provides **authentication**, not confidentiality."),
    tf('m2-t10', 'ciphers', 'ch7:13-14,23', 'A polyalphabetic cipher with a three-letter keyword has more keys than a shift cipher but can still be attacked with letter frequencies.', true, r`There are $26^3$ keywords, but every third letter uses the same shift. Each of the three groups can be analyzed like a shift cipher.`, 'Which letters share the same shift?'),
    tf('m2-t11', 'garbled', 'ch9:49', "In Yao's protocol, Alice sends Bob both labels for each of his input wires.", false, 'With both labels Bob could evaluate the circuit on several inputs. OT gives him only the label that matches his bit.', 'What could Bob do with two labels on the same wire?', "In Yao's protocol, Bob obtains **exactly one** label for each of his input wires, through oblivious transfer."),
    tf('m2-t12', 'anon', 'ch2:9-13', 'Removing names from a table is enough to prevent individuals from being re-identified.', false, 'Quasi-identifiers such as ZIP code, birth date and sex can be linked with other data, for example a voter list.', 'What else in the table could be matched with a public list?', 'Removing names is **not** enough, because quasi-identifiers can be linked with external data.'),

    mc('m2-m1', 'numberTheory', 'ch8:25', r`$\phi(p) = ?$, where $p$ is a prime`, 'Which smaller positive numbers share a factor with $p$?', [
      ['$p-1$', 'Correct. All lower positive numbers are relatively prime to $p$.'],
      ['$p$', r`$\phi(p)$ counts numbers less than $p$, and there are only $p-1$ of them.`],
      ['$(p-1)^2$', r`The product form $(p-1)(q-1)$ is for $n=pq$ with two different primes.`],
      ['$1$', r`This is $a^{\phi(p)}\bmod p$ in Euler's theorem, not $\phi(p)$.`],
    ], quoted),
    mc('m2-m2', 'rsa', 'ch7:49-50;ch8:26', 'Encrypt $M=4$ with the RSA public key $(e,N)=(3,33)$.', 'Compute the power and reduce it.', [
      ['$31$', r`Correct. $4^3=64=33+31$.`],
      ['$12$', r`This is $4\cdot3$. RSA uses a power, not a product.`],
      ['$64$', 'This has not been reduced modulo 33.'],
      ['$4$', r`This reduces $64$ modulo $\phi(33)=20$. Messages are reduced modulo $N$.`],
    ]),
    mc('m2-m3', 'numberTheory', 'ch8:12-14,26', r`What is $7^{-1}\bmod40$?`, r`Look for a multiple of 7 of the form $1+40k$.`, [
      ['$23$', r`Correct. $7\cdot23=161=4\cdot40+1$.`],
      ['$17$', r`$7\cdot17=119\equiv-1\pmod{40}$. The sign is wrong.`],
      ['$33$', r`This is $-7\bmod40$, the additive inverse.`],
      ['$6$', r`$7\cdot6=42\equiv2\pmod{40}$, not 1.`],
    ]),
    mc('m2-m4', 'ciphers', 'ch7:7', 'The ciphertext was made with the Caligula cipher, and the key is unknown. Decrypt `dbmjhvmb`', 'Try all keys, starting with a shift of 1.', [
      ['`caligula`', 'Correct. Only a shift of 1 gives reasonable plaintext.'],
      ['`ecnkiwnc`', 'This shifts forward by 1, which encrypts a second time.'],
      ['`bzkhftkz`', 'This shifts back by 2 and is not a word.'],
      ['`ayjgesjy`', 'This shifts back by 3, as in the Caesar cipher, and is not a word.'],
    ], quoted),
    mc('m2-m5', 'ciphers', 'ch7:19', r`Encrypt the message $\texttt{1011}$ with the one-time pad $\texttt{0110}$.`, 'XOR gives 1 when the bits differ.', [
      [r`$\texttt{1101}$`, r`Correct. The bits are $1\oplus0,\ 0\oplus1,\ 1\oplus1,\ 1\oplus0$.`],
      [r`$\texttt{0010}$`, 'This is the bitwise AND.'],
      [r`$\texttt{1111}$`, 'This is the bitwise OR.'],
      [r`$\texttt{10001}$`, 'This is ordinary binary addition with carries.'],
    ]),
    mc('m2-m6', 'ciphers', 'ch7:16', 'An attacker can have messages of their own choice encrypted and studies the results. Which attack is this?', 'Who selects the plaintext?', [
      ['Chosen plaintext', 'Correct. The attacker chooses the plaintexts.'],
      ['Known plaintext', 'There the attacker has plaintext and ciphertext pairs but did not choose them.'],
      ['Ciphertext only', 'There the attacker has no plaintext at all.'],
      ['Distinguishing attack', 'This names the goal of telling a cipher apart from an ideal one, not the access described here.'],
    ]),
    mc('m2-m7', 'ciphers', 'ch7:29-30', r`One Feistel round encrypts $M=LR$ as $E_K(M)=F_K(L)\oplus R,\ L$. Is this secure?`, 'Look at the second half of the output.', [
      ['No. An eavesdropper learns $L$ for free', 'Correct. $L$ appears unchanged in the output. The solution is to repeat the round.'],
      ['No. The round cannot be inverted', 'It can be inverted by anyone who has $K$: recompute $F_K(L)$ and XOR it.'],
      ['Yes. $F_K(L)$ hides both halves', 'It hides only $R$. The other half is sent as it is.'],
      ['No. The key $K$ appears unchanged in the output', 'The key is used only inside $F_K$. What appears unchanged is $L$.'],
    ], quoted),
    mc('m2-m8', 'dh', 'ch8:16-19', 'Alice uses $g=2$, $p=11$ and the private key $k_A=4$. What is her public key?', r`Compute $g^{k_A}\bmod p$.`, [
      ['$5$', r`Correct. $2^4=16\equiv5\pmod{11}$.`],
      ['$8$', r`This is $2\cdot4$, or $2^3$.`],
      ['$16$', 'This has not been reduced modulo 11.'],
      ['$6$', r`This is $16$ reduced modulo $10$. The public key is reduced modulo $p=11$.`],
    ]),
    mc('m2-m9', 'ot', 'ch9:49', "What is oblivious transfer used for in Yao's protocol?", 'Alice knows the labels and Bob knows his bit.', [
      ["To give Bob the label for his input bit without showing Alice the bit", "Correct. Alice inputs both labels, Bob inputs his bit, and he receives one label."],
      ["To send the garbled tables to Bob", 'The tables are sent directly. They are already encrypted.'],
      ["To hide the circuit from Bob", 'Both parties know which function is being computed.'],
      ["To tell Alice which rows Bob decrypted", 'Alice should not learn this, because it would reveal his input.'],
    ]),
    mc('m2-m10', 'dpMech', 'ch5:13-17', 'Which mechanism is the natural choice for privately answering "What is the most common nationality?"', 'Is the answer a number?', [
      ['The exponential mechanism', 'Correct. The output is a category, so it is sampled with a probability that grows with its score.'],
      ['Adding Laplace noise to the nationality', 'A nationality is not a number, so noise cannot be added to it.'],
      ['Returning the true answer', 'A non-trivial deterministic answer does not satisfy differential privacy.'],
      ['Random sampling of one record without noise', 'The lecture shows that random sampling alone does not satisfy differential privacy.'],
    ]),

    fromFamily('m2-w1', rsaKeygen, { p: 5, q: 17, e: 3, M: 6 }),
    fromFamily('m2-w2', rsaFromPhi, { p: 7, q: 19, e: 5, M: 4 }),
    fromFamily('m2-w3', dhMissing, { p: 17, g: 3, a: 7, b: 6 }),
    fromFamily('m2-w4', otpFeistel, { m1: 0b10110010, m2: 0b10011010, key: 0b01101100, L: 0b1101, R: 0b0110, k1: 0b1011, k2: 0b0110 }, 'leak'),
    fromFamily('m2-w5', secureCompare, { X: 3, Y: 2 }, 'count'),
  ],
};
