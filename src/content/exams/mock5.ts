import type { Exam } from '../../types';
import { mc, r, tf } from '../author';
import { fromFamily } from '../families';
import { kAnon } from '../families/anon';
import { shiftCiphers } from '../families/crypto';
import { fmSensitivity } from '../families/dpml';
import { garbledGate } from '../families/mpc';
import { rsaAudit } from '../families/rsa';

export const mock5: Exam = {
  id: 'mock5',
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
    mc('m5-m3', 'hashAuth', 'ch7:35,39', 'SHA-1 produces 160 bits. About how much work would a collision search take if it behaved like an ideal hash?', r`Use $2^{k/2}$.`, [
      ['$2^{80}$', 'Correct. Half of 160 bits.'],
      ['$2^{160}$', 'This is the cost of a preimage search.'],
      ['$2^{40}$', 'This halves the exponent twice.'],
      ['$160^2$', 'The cost is exponential in the number of bits.'],
    ], { note: 'This is the ideal-hash estimate. Real attacks on SHA-1 are faster, so it should not be used for new signatures.' }),
    mc('m5-m4', 'smc', 'ch9:27,54', "Which action shows a malicious rather than semi-honest adversary in Yao's protocol?", 'Who leaves the protocol?', [
      ['Alice garbles a different circuit from the one agreed', 'Correct. She deviates from the protocol.'],
      ["Bob tries to work out Alice's bit from the labels he received", 'He followed the protocol and only analyzes his messages, so this is semi-honest.'],
      ['Alice stores every message and studies it later', 'This is still semi-honest behavior.'],
      ['Bob evaluates the circuit and reports the correct output', 'This is honest behavior.'],
    ]),
    mc('m5-m5', 'garbled', 'ch9:48,50', "Alice sends Bob the label for her input bit. Why does this not reveal the bit?", 'What does a label look like?', [
      ['The label is a random string, and Bob does not know which bit it stands for', 'Correct. Both labels of a wire look equally random.'],
      ["The label is encrypted with Bob's public key", 'The label is sent as it is. Its randomness does the hiding.'],
      ['Alice sends both labels, so Bob cannot tell which one is hers', 'She sends only one. Both labels would let Bob test both inputs.'],
      ["The label is delivered through OT, so Bob never sees it", "Alice's labels are sent directly, and Bob needs to see them to evaluate."],
    ]),
    mc('m5-m6', 'dpml', 'ch6:72-76', r`How does adding $\lambda\omega^2$ help a noisy quadratic objective?`, 'What can go wrong with the leading coefficient?', [
      ['It raises the quadratic coefficient, which makes a missing minimum less likely', 'Correct. The coefficient $a$ becomes $a+\\lambda$.'],
      [r`It removes the Laplace noise`, 'The noise stays. Only the shape of the objective changes.'],
      [r`It lowers the sensitivity to zero`, 'It is applied after the noise and does not change the sensitivity.'],
      [r`It guarantees a minimum for every noise value and every $\lambda>0$`, r`If the noisy coefficient is below $-\lambda$, there is still no minimum. The lecture names spectral trimming as the full solution.`],
    ]),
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
    mc('m5-m9', 'dpMech', 'a2:1;ch4:53', 'Salaries lie in $(0,\\ 900\\text{K}]$. Neighbors differ by **adding or removing** one person. What is the sensitivity of the total salary?', 'How much can one new person change the sum?', [
      ['$900\\text{K}$', 'Correct. One person adds at most 900K.'],
      ['$1$', 'This is the sensitivity of a COUNT.'],
      [r`$900\text{K}\cdot n$`, 'Only one person changes, not all $n$.'],
      ['$450\\text{K}$', 'Sensitivity is the largest change, not the average one.'],
    ], { note: 'With replace-one neighbors the sensitivity is the range $b-a$. The salaries start at 0, so it is also (a supremum of) 900K.' }),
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
