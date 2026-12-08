import type { Exam } from '../../types';
import { mc, r, tf } from '../author';
import { fromFamily } from '../families';
import { dhShared } from '../families/crypto';
import { bmi } from '../families/dp';
import { linReg } from '../families/dpml';
import { garbledGate } from '../families/mpc';
import { rsaBreak } from '../families/rsa';

// The question is quoted from the materials, and the answer choices were added
const quoted = { origin: 'choices' } as const;

export const mock1: Exam = {
  id: 'mock1',
  kind: 'mock',
  number: 'Mock Final 1',
  title: 'Professor-Style Final',
  blurb: 'Closest to the Assignment 3 style: short conceptual questions, then break an RSA key, run Diffie–Hellman and garble a gate.',
  minutes: 120,
  questions: [
    tf('m1-t1', 'dh', 'ch8:18-19', 'The security of Diffie–Hellman rests on the difficulty of factoring the public prime $p$.', false, r`$p$ is prime, so there is nothing to factor. The hard problem is finding $k$ from $g^k\bmod p$.`, 'Can a prime number be factored?', r`The security of Diffie–Hellman rests on the difficulty of computing **discrete logarithms** modulo $p$.`),
    tf('m1-t2', 'symAsym', 'ch7:42;ch8:7', "To send Bob a confidential message with public-key encryption, Alice encrypts it with Bob's public key.", true, "Only Bob has the matching private key, so only Bob can decrypt.", 'Who must be the only person able to decrypt?'),
    tf('m1-t3', 'rsa', 'ch7:49;ch8:26', 'In RSA, the public exponent $e$ must be relatively prime to $N$.', false, r`$e$ needs an inverse modulo $\phi(N)$, so the condition is $\gcd(e,\phi(N))=1$.`, r`In which modulus does $d$ invert $e$?`, r`In RSA, the public exponent $e$ must be relatively prime to $\phi(N)$.`),
    tf('m1-t4', 'ciphers', 'ch7:5,17', 'A well-designed cipher should rely on keeping its algorithm secret.', false, "Kerckhoffs' principle says security must depend only on the key. The design should be assumed known to the attacker.", "Recall Kerckhoffs' principle.", 'A well-designed cipher should rely only on keeping its **key** secret.'),
    tf('m1-t5', 'hashAuth', 'ch7:35,37', r`For an ideal $k$-bit hash function, finding any collision takes about $2^{k/2}$ work.`, true, 'This is the birthday bound. It is much less than the $2^k$ work needed to match a given hash value.', 'Is the attacker free to choose both messages?'),
    tf('m1-t6', 'symAsym', 'ch8:9,18', 'Public-key cryptography is usually combined with symmetric encryption, which handles the bulk data.', true, 'Public-key operations are slow, so they are used to set up a symmetric key. The symmetric cipher then encrypts the long message.', 'Which kind of system is faster?'),
    tf('m1-t7', 'ot', 'ch9:36-37', "In 1-out-of-2 oblivious transfer, the sender learns which message the receiver chose.", false, "Hiding the receiver's choice from the sender is one of the two privacy goals of OT.", 'OT protects both parties. What does it hide from the sender?', "In 1-out-of-2 oblivious transfer, the sender learns **nothing** about the receiver's choice."),
    tf('m1-t8', 'smc', 'ch9:27', 'A semi-honest adversary follows the protocol but tries to learn extra information from the messages it receives.', true, 'This is why it is also called passive or honest-but-curious.', 'Another name for it is honest-but-curious.'),
    tf('m1-t9', 'dpml', 'ch6:26,43', 'Output perturbation adds noise to the coefficients of the objective function before it is minimized.', false, r`That describes objective perturbation. Output perturbation first finds the optimal $\omega^*$ and then adds noise to it.`, 'Which quantity is the "output" of training?', '**Objective** perturbation adds noise to the coefficients of the objective function before it is minimized.'),
    tf('m1-t10', 'dpComp', 'ch5:34', r`If $M$ satisfies $\varepsilon$-DP, then rounding the output of $M$ to the nearest integer still satisfies $\varepsilon$-DP.`, true, 'Rounding uses only the private output, so the post-processing theorem applies.', 'Does rounding look at the database again?'),
    tf('m1-t11', 'dpMech', 'ch4:24,46-47', r`Decreasing $\varepsilon$ decreases the amount of noise added by the Laplace mechanism.`, false, r`The scale is $S/\varepsilon$, so a smaller $\varepsilon$ gives a larger scale.`, r`Where does $\varepsilon$ appear in the noise scale?`, r`Decreasing $\varepsilon$ **increases** the amount of noise added by the Laplace mechanism.`),
    tf('m1-t12', 'anon', 'ch2:40-42', 'If all records in a $k$-anonymous equivalence class have the same disease, the disease is still protected.', false, 'This is the homogeneity attack. Anyone linked to the class is known to have that disease, even though the exact record is unknown.', 'What does the attacker learn without finding the exact row?', 'If all records in a $k$-anonymous equivalence class have the same disease, the disease is **disclosed** for everyone in that class.'),

    mc('m1-m1', 'rsa', 'ch7:49;ch8:26', 'An RSA key uses $p=5$, $q=11$ and $e=3$. What is $d$?', r`Compute $\phi(N)$ first.`, [
      ['$27$', r`Correct. $\phi(55)=40$ and $3\cdot27=81\equiv1\pmod{40}$.`],
      ['$37$', r`$3\cdot37=111\equiv1\pmod{55}$. This is the inverse modulo $N$, which is the wrong modulus.`],
      ['$13$', r`$3\cdot13=39\equiv-1\pmod{40}$. The sign is wrong.`],
      ['$17$', r`$3\cdot17=51\equiv11\pmod{40}$, not 1.`],
    ]),
    mc('m1-m2', 'symAsym', 'ch7:42,52-55', 'Alice wants Bob to be sure that a message came from her. Secrecy is not needed. Which key does she apply to the message?', 'Only Alice should be able to do this step.', [
      ["Alice's private key", "Correct. Only Alice has it, and Bob can check the result with her public key."],
      ["Alice's public key", "Everyone has this key, so using it proves nothing about the sender."],
      ["Bob's public key", "This gives confidentiality, but anyone could have done it."],
      ["Bob's private key", "Alice does not have Bob's private key."],
    ]),
    mc('m1-m3', 'dh', 'ch8:18-20', 'Which values does a passive eavesdropper see in a Diffie–Hellman exchange?', 'List only what is sent or agreed in the open.', [
      [r`$p$, $g$, $K_A$ and $K_B$`, 'Correct. The constants and both public keys are public.'],
      [r`$p$, $g$, $k_A$ and $k_B$`, 'The private keys $k_A$ and $k_B$ never leave their owners.'],
      [r`$p$, $g$ and the shared key $K_s$`, 'The shared key is computed separately by each side and never sent.'],
      [r`Only $K_A$ and $K_B$, since $p$ and $g$ are secret`, 'The constants $p$ and $g$ are known to all participants and are not secret.'],
    ]),
    mc('m1-m4', 'hashAuth', 'ch7:35', 'Given only the value $h(m)$, it should be infeasible to find $m$. What is this property called?', 'The attacker starts from the output and looks for an input.', [
      ['First preimage resistance', 'Correct. The attacker has an output and wants an input that produces it.'],
      ['Second preimage resistance', 'There the attacker is given one message and looks for a **different** message with the same hash.'],
      ['Collision resistance', 'There the attacker may choose **both** messages freely.'],
      ['Non-repudiation', 'This is a security service of digital signatures, not a property of a hash function.'],
    ]),
    mc('m1-m5', 'ciphers', 'ch7:31-33', 'Martha encrypts "buy", "buy" or "buy", "sell" with a good block cipher. The cipher has no random component. Are we secure yet?', 'What would an eavesdropper see if the same message were sent twice?', [
      ['No. The same message always gives the same ciphertext', 'Correct. An eavesdropper sees whether the message was repeated. Encryption must have a randomized component.'],
      ['No. A block cipher cannot be decrypted', 'A block cipher is invertible for everyone who has the key.'],
      ['Yes. The ciphertexts look random, so nothing leaks', 'One ciphertext alone looks random, but two equal ciphertexts reveal that the messages are equal.'],
      ['Yes, as long as the algorithm is kept secret', 'The design must be assumed to be public. The problem here is the missing randomness.'],
    ], quoted),
    mc('m1-m6', 'ot', 'ch9:36-39', 'In 1-out-of-2 OT the sender holds $b_0$ and $b_1$, and the receiver chooses $c=1$. What is the result?', "Check what each party is allowed to learn.", [
      ['The receiver learns $b_1$ only, and the sender learns nothing about $c$', 'Correct. This is exactly the OT functionality.'],
      ['The receiver learns $b_0$ and $b_1$, and the sender learns nothing', 'The receiver must learn nothing about $b_0$.'],
      ['The receiver learns $b_1$ only, and the sender learns that $c=1$', "The receiver's choice must stay hidden."],
      [r`The receiver learns $b_0\oplus b_1$, and the sender learns nothing`, 'OT delivers the chosen message itself, not a combination.'],
    ]),
    mc('m1-m7', 'smc', 'ch9:11-12,15', 'In all scenarios the solution of an external trusted third party works. Trusting a third party is a very strong assumption. Can we do better?', 'Think about the bartender in the private dating example.', [
      ['Yes. A protocol can give the same security guarantees without any trusted party', 'Correct. This is the goal of secure multiparty computation.'],
      ['Yes. All inputs can be published after adding noise', 'Adding noise to released data is the approach of differential privacy. MPC keeps the inputs private and computes the function itself.'],
      ['No. One honest party must always collect all inputs', 'That is the trusted-party solution which MPC avoids.'],
      ['Yes. The output can be made to reveal nothing about the inputs', 'The output is meant to be learned, and it may reveal something about the inputs.'],
    ], quoted),
    mc('m1-m8', 'dpml', 'ch6:55-59', r`Both attributes are rescaled to $[-1,1]$, and the lecture's sensitivity bound for the regression coefficients is 8. What Laplace scale is used for $\varepsilon=2$?`, r`The scale is $\Delta/\varepsilon$.`, [
      ['$4$', r`Correct. $\Delta/\varepsilon=8/2=4$.`],
      ['$16$', r`This multiplies by $\varepsilon$ instead of dividing.`],
      ['$8$', r`This is the sensitivity. It equals the scale only when $\varepsilon=1$.`],
      ['$2$', r`This is $\varepsilon$ (or half of the correct scale), not $\Delta/\varepsilon$.`],
    ]),
    mc('m1-m9', 'dpMech', 'ch4:46-52', r`A COUNT query is answered with the Laplace mechanism at $\varepsilon=0.5$. What is the variance of the noise?`, r`The Laplace variance is $2\lambda^2$.`, [
      ['$8$', r`Correct. $\lambda=1/0.5=2$ and $2\lambda^2=8$.`],
      ['$4$', r`This is $\lambda^2$. The factor 2 is missing.`],
      ['$2$', r`This is the scale $\lambda$, not the variance.`],
      ['$0.5$', r`This uses $2\varepsilon^2$. The scale is $1/\varepsilon$.`],
    ]),
    mc('m1-m10', 'anon', 'ch2:17', 'An attacker tries to link a person to a record in a $k$-anonymous table. What is the probability/confidence of ensuring a correct linking?', 'How many records look the same?', [
      ['At most $1/k$', 'Correct. The person could be any of at least $k$ records in the equivalence class.'],
      ['At most $1/(k-1)$', 'A record is indistinguishable from at least $k-1$ **other** records. With the record itself, the class has at least $k$.'],
      ['Always $0$', 'The attacker can still guess one record of the class.'],
      [r`At least $1-1/k$`, 'This is a bound for the chance of linking the wrong record.'],
    ], quoted),

    fromFamily('m1-w1', rsaBreak, { p: 3, q: 17, e: 5, M: 7 }),
    fromFamily('m1-w2', dhShared, { p: 23, g: 5, a: 6, b: 9 }, 'how'),
    fromFamily('m1-w3', garbledGate, { gate: 'AND', a: 1, b: 0 }),
    fromFamily('m1-w4', linReg, { points: [[1, 3], [2, 5], [4, 6]], xName: 'years of service', yName: 'bonus' }),
    fromFamily('m1-w5', bmi, { groups: 3, eps: 1 }, 'ratio'),
  ],
};
