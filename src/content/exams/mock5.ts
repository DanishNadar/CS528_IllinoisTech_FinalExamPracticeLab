import type { Exam } from '../../types';
import { mc, r, tf } from '../author';
import { fromFamily } from '../families';
import { kAnon } from '../families/anon';
import { shiftCiphers } from '../families/crypto';
import { fmSensitivity } from '../families/dpml';
import { garbledGate } from '../families/mpc';
import { rsaAudit } from '../families/rsa';

// The question is quoted from the materials, and the answer choices were added
const quoted = { origin: 'choices' } as const;

export const mock5: Exam = {
  id: 'mock5',
  kind: 'mock',
  number: 'Mock Final 5',
  title: 'Mixed Practice',
  blurb: 'The widest coverage: an RSA key with a mistake in it, classical ciphers, an XOR gate, regression sensitivity and k-anonymity.',
  minutes: 120,
  questions: [
    tf('m5-t1', 'hashAuth', 'ch7:35', r`For an ideal $k$-bit hash, finding a second preimage takes about $2^{k/2}$ work.`, false, r`The first message is fixed, so each guess matches with probability $2^{-k}$. The $2^{k/2}$ shortcut applies only when both messages are free.`, 'Is the attacker free to choose both messages here?', r`For an ideal $k$-bit hash, finding a second preimage takes about $2^{k}$ work.`),
    tf('m5-t2', 'symAsym', 'ch7:56', "A message enciphered with Alice's private key supports non-repudiation.", true, 'Only someone who knows the private key could have produced it, so Alice cannot easily deny it.', 'Who could have created the message?'),
    tf('m5-t3', 'rsa', 'ch8:26,29', r`Anyone who learns $\phi(N)$ can compute the private exponent $d$ from the public key.`, true, r`$e$ is public, and $d=e^{-1}\bmod\phi(N)$ is easy to compute with the extended Euclidean algorithm.`, r`Which equation defines $d$?`),
    tf('m5-t4', 'ciphers', 'ch7:7-9', 'A shift-cipher ciphertext that is a single letter cannot be broken from the ciphertext alone.', true, 'Every plaintext letter is possible under some shift, so the ciphertext gives nothing to check a guess against.', 'Try all 26 shifts. Can you tell which one is right?'),
    tf('m5-t5', 'smc', 'ch9:7-8', 'In private set intersection, each agency should learn the complete list of the other agency.', false, 'The parties learn the intersection. Everything else must remain secret.', 'What is the output of the function?', 'In private set intersection, the parties should learn **only the intersection**.'),
    tf('m5-t6', 'garbled', 'ch9:54', 'Cut-and-choose helps Bob detect that Alice garbled a wrong circuit.', true, 'Alice prepares many circuits and opens the ones Bob selects. A cheating Alice is likely to be caught.', 'What does Alice reveal about the circuits that are not evaluated?'),
    tf('m5-t7', 'dpml', 'ch6:65-68', 'In the second-order Taylor approximation of the logistic cost, the coefficient of $z^2$ depends on the label $y$.', false, r`The label enters only through $-yz$, which is linear. The quadratic coefficient is always $\tfrac18$.`, 'Where does $y$ appear in the original cost?', 'In the second-order Taylor approximation, only the coefficient of $z$ depends on the label $y$. The coefficient of $z^2$ is always $\\tfrac18$.'),
    tf('m5-t8', 'dpml', 'ch4:20;ch6:27', 'Differential privacy is designed to hold even if the adversary knows every record except one.', true, 'The definition compares all pairs of databases that differ in one record, so the other records may be known.', "Recall the example with Frank's unknown record."),
    tf('m5-t9', 'dpComp', 'ch5:33', 'When mechanisms run on disjoint parts of a database, their privacy budgets add up.', false, 'One person is in only one part, so parallel composition gives the maximum of the budgets.', 'How many of the results can one person affect?', 'When mechanisms run on disjoint parts of a database, the total budget is the **maximum** of their budgets.'),
    tf('m5-t10', 'anon', 'ch2:27', 'A precision of 1 means that every value was generalized to the top of its hierarchy.', false, 'Precision 1 means that no value was generalized. Full generalization gives precision 0.', 'Put $h=0$ into the formula.', 'A precision of 1 means that **no value was generalized**.'),
    tf('m5-t11', 'anon', 'ch3:48-49', 'Every sequence of non-negative integers with an even sum is the degree sequence of some simple graph.', false, 'An even sum is necessary but not sufficient. For example, $(3,3,1,1)$ has sum 8 but no simple graph has these degrees.', 'Try to draw four nodes with degrees 3, 3, 1 and 1.', 'A degree sequence needs an even sum **and must satisfy the Erdős–Gallai inequalities**.'),
    tf('m5-t12', 'anon', 'ch2:62,66', '$t$-closeness compares the distribution of the sensitive attribute in each equivalence class with its distribution in the whole table.', true, 'The distance between the two distributions must be at most $t$.', 'Which two distributions are called $P_i$ and $Q$ in the slides?'),

    mc('m5-m1', 'rsa', 'ch8:25-26', r`For $N=33$, which pair $(e,d)$ is **not** a valid RSA key pair?`, r`$\phi(33)=20$. Compute $ed\bmod20$ for each pair.`, [
      ['$(3,13)$', r`Correct choice. $39\equiv19\pmod{20}$, so this pair is invalid.`],
      ['$(3,7)$', r`Valid: $21\equiv1\pmod{20}$.`],
      ['$(7,3)$', r`Valid: $21\equiv1\pmod{20}$. The roles of $e$ and $d$ can be swapped.`],
      ['$(9,9)$', r`Valid: $81\equiv1\pmod{20}$. $e=d$ is allowed mathematically, although it would be a terrible choice in practice.`],
    ]),
    mc('m5-m2', 'hashAuth', 'ch7:38,40', 'What does a correct HMAC tell Bob about a message?', 'Who can compute the HMAC?', [
      ['It was created by someone who knows the shared key, and it was not changed', 'Correct. Only holders of $K$ can compute the value for this message.'],
      ['It was encrypted, so nobody else has read it', 'An HMAC does not hide the message.'],
      ["It was signed with Alice's private key", 'An HMAC uses a shared secret key, not a private key from a key pair.'],
      ['It was sent only once', 'A copied message and HMAC would still be correct. Detecting replays needs something extra.'],
    ]),
    mc('m5-m3', 'hashAuth', 'ch7:37', 'A hash function maps $n$-bit strings to $k$-bit strings, with $n>k$. But can we find two strings $x_1$ and $x_2$ that collide?', 'Think of the birthday problem.', [
      ['Yes, by brute force after about $2^{k/2}$ tries', 'Correct. A secure hash function makes $k$ so large that this is infeasible.'],
      ['Yes, but only after about $2^{k}$ tries', 'This is the cost of finding an input for one given output.'],
      ['No. Every string has its own hash value', 'There are more inputs than outputs, so collisions must exist.'],
      ['Yes, after about $k^2$ tries', 'The cost is exponential in the number of bits.'],
    ], quoted),
    mc('m5-m4', 'smc', 'ch9:54', 'In Secure Function Evaluation, Alice builds and encrypts the circuit, and Bob evaluates the encrypted circuit. What can an active adversary accomplish?', 'An active adversary does not have to follow the protocol.', [
      ['Alice can encrypt a different circuit, and Bob can report a different output', 'Correct. Cut-and-choose is the defense against a wrong circuit.'],
      ['Only study the received messages more carefully', 'This describes a semi-honest adversary, who follows the protocol.'],
      ['Nothing, because all keys are random', 'Random keys hide the bits, but they do not show that the circuit is the agreed one.'],
      ['Bob can decrypt all four rows of every garbled table', 'He has one key per wire, and these open only one row. Deviating does not give him the other keys.'],
    ], quoted),
    mc('m5-m5', 'garbled', 'ch9:48,50', "Alice sends Bob the key for her input bit $b'$. Bob learns $K_{b'x}$, but not $b'$ (why?)", 'What does a key look like?', [
      ['The key is a random string, and Bob does not know which bit it stands for', 'Correct. Both keys of a wire look equally random.'],
      ["The key is encrypted with Bob's public key", 'The key is sent as it is. Its randomness does the hiding.'],
      ['Alice sends both keys, so Bob cannot tell which one is hers', 'She sends only one. Both keys would let Bob test both inputs.'],
      ["The key is delivered through OT, so Bob never sees it", "The keys for Alice's input are sent directly, and Bob needs to see them to evaluate."],
    ], quoted),
    mc('m5-m6', 'dpml', 'ch6:70-71', r`The objective $f=\omega^2+2\omega+1$ becomes $\bar f=-\omega^2+\omega$ after noise insertion. A question: Does $\omega^*=\arg\min\bar f(\omega)$ EXIST?`, 'Look at the sign of the leading coefficient.', [
      ['No. The parabola opens downward, so the solution is unbounded', 'Correct. Adding a regularization term before the noise makes this case less likely.'],
      [r`Yes, at $\omega=\frac12$`, 'The derivative is zero there, but the point is a maximum.'],
      [r`Yes, at $\omega=-1$`, 'This is the minimizer of the objective without noise.'],
      ['No. A noisy objective never has a minimum', 'It has one whenever the noisy leading coefficient is positive.'],
    ], quoted),
    mc('m5-m7', 'dpml', 'ch6:26,43', 'Which procedure is **output** perturbation?', 'Where is the noise added?', [
      [r`Find $\omega^*=\arg\min f(\omega)$, then release $\omega^*$ plus noise`, 'Correct. The noise is added to the trained parameter.'],
      [r`Add noise to the coefficients of $f$, then minimize`, 'This is objective perturbation, the functional mechanism in the lecture.'],
      [r`Minimize $f$ and release $\omega^*$ directly`, 'There is no noise, so there is no differential privacy.'],
      [r`Add noise to each user's data before it is collected`, 'This is the local model, as in randomized response.'],
    ]),
    mc('m5-m8', 'dpComp', 'ch5:33', r`Three mechanisms with $\varepsilon=0.2,\ 0.5,\ 0.3$ run on three disjoint groups of patients. What is the total $\varepsilon$?`, 'One patient is in only one group.', [
      ['$0.5$', 'Correct. Parallel composition takes the maximum.'],
      ['$1.0$', 'The sum applies when the mechanisms use the same patients.'],
      ['$0.2$', 'The minimum would not protect the group that used $0.5$.'],
      ['$0.33$', 'The average is not a valid guarantee for the group that used $0.5$.'],
    ]),
    mc('m5-m9', 'dpMech', 'a2:1;ch4:53', 'Given a dataset of salaries, and assume that all numbers are in the range (0,900K]. What is the sensitivity of the query "Sum of total salary"?', 'How much can one person change the sum?', [
      ['$900\\text{K}$', 'Correct. One person changes the sum by at most 900K.'],
      ['$1$', 'This is the sensitivity of a COUNT.'],
      [r`$900\text{K}\cdot n$`, 'Only one person changes, not all $n$.'],
      ['$450\\text{K}$', 'Sensitivity is the largest change, not the average one.'],
    ], { ...quoted, note: 'The answer is the same whether neighbors differ by changing one record or by adding or removing one, because the salaries start at 0.' }),
    mc('m5-m10', 'anon', 'ch2:17', 'A released table has equivalence classes of size 2, 3 and 1. For which largest $k$ is it $k$-anonymous?', 'Look at the smallest class.', [
      ['$1$', 'Correct. The person in the class of size 1 is unique.'],
      ['$2$', 'The class of size 1 violates 2-anonymity. This is also the average size.'],
      ['$3$', 'This is the largest class.'],
      ['$6$', 'This is the number of rows.'],
    ]),

    fromFamily('m5-w1', rsaAudit, { p: 5, q: 11, e: 7, M: 3, badE: 15 }),
    fromFamily('m5-w2', shiftCiphers, { word: 'secure', shift: 4, knownPlain: 'public', knownShift: 9, keyword: 'dog' }, 'attack'),
    fromFamily('m5-w3', garbledGate, { gate: 'XOR', a: 1, b: 1 }),
    fromFamily('m5-w4', fmSensitivity, { a: 2, b: 3, eps: 0.5 }),
    fromFamily('m5-w5', kAnon, { races: ['Asian', 'Black', 'White'], zipCount: 4, first: [1, 1], second: [0, 2] }, 'more'),
  ],
};
