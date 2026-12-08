import type { Exam } from '../../types';
import { mc, r, tf } from '../author';
import { fromFamily } from '../families';
import { dhKnows } from '../families/crypto';
import { expMech } from '../families/dp';
import { unboundedReg } from '../families/dpml';
import { compareMissing } from '../families/mpc';
import { rsaChooseE } from '../families/rsa';

// The question is quoted from the materials, and the answer choices were added
const quoted = { origin: 'choices' } as const;

export const mock6: Exam = {
  id: 'mock6',
  kind: 'mock',
  number: 'Mock Final 6',
  title: 'Final Readiness Assessment',
  blurb: 'Written problems of types that the other mocks do not use. Save it for last and take it in exam mode.',
  minutes: 120,
  questions: [
    tf('m6-t1', 'dh', 'ch7:45-46;ch8:19-20', r`In Diffie–Hellman, Alice and Bob both obtain $g^{k_Ak_B}\bmod p$ without sending $k_A$ or $k_B$.`, true, r`Alice computes $K_B^{k_A}$ and Bob computes $K_A^{k_B}$. Both equal $g^{k_Ak_B}$.`, "Substitute each public key into the other side's calculation."),
    tf('m6-t2', 'rsa', 'ch8:27-28', r`RSA decryption gives the correct message only when $\gcd(M,N)=1$.`, false, "The lecture handles the other case with the Chinese Remainder Theorem: $M^{ed}\\equiv M$ holds modulo $p$ and modulo $q$, so it holds modulo $N$.", 'The proof in the slides has a second case. What does it show?', r`RSA decryption gives the correct message for **every** $M$ with $0\le M<N$.`),
    tf('m6-t3', 'ciphers', 'ch7:32-33', 'In probabilistic encryption, fresh randomness makes two encryptions of the same message look different.', true, 'The random value $R$ changes the block that is encrypted, and it is sent along so that the receiver can undo it.', r`Look at the pair $R,\ E_K(M\oplus R)$.`),
    tf('m6-t4', 'symAsym', 'ch8:10', 'A one-way function is hard to compute in the forward direction.', false, 'A one-way function is easy to compute and hard to invert.', 'Encryption should be fast for everyone.', 'A one-way function is **easy** to compute in the forward direction and hard to **invert**.'),
    tf('m6-t5', 'hashAuth', 'ch7:37', 'A secure hash function has no collisions.', false, 'Long inputs are mapped to short outputs, so collisions must exist. Security means that finding one is infeasible.', 'Compare the number of possible inputs with the number of outputs.', 'A secure hash function has collisions, but it is **infeasible to find** one.'),
    tf('m6-t6', 'garbled', 'ch9:47', 'The rows of a garbled table are randomly permuted so that the position of the decrypted row does not reveal the input bits.', true, 'In the fixed order 00, 01, 10, 11, the position would show exactly which inputs were used.', 'What would Bob learn if the rows stayed in truth-table order?'),
    tf('m6-t7', 'garbled', 'ch9:48-49', "Alice, the garbler, needs oblivious transfer to give Bob the labels for her own input bits.", false, 'Alice knows her own bits, so she simply sends the matching labels. They are random strings and reveal nothing.', "Whose bits would be exposed if OT were not used?", "Alice sends the labels for her own input bits **directly**. OT is needed for **Bob's** input bits."),
    tf('m6-t8', 'smc', 'ch9:29-30,33', "A protocol is secure in the semi-honest model if each party's view can be simulated from its own input and output.", true, 'If the view can be generated from what the party already has, the real messages add no information.', 'What does "learns nothing more" mean formally?'),
    tf('m6-t9', 'dpml', 'ch6:64-68', 'The functional mechanism needs a truncated Taylor expansion for logistic regression because the logistic cost is not a polynomial.', true, r`Noise is added to polynomial coefficients. $\log(1+e^z)$ has infinitely many terms, so the expansion is cut after degree 2.`, 'Where is the noise added in objective perturbation?'),
    tf('m6-t10', 'dpMech', 'ch5:17,20', 'The exponential mechanism always returns the output with the highest score.', false, 'It samples an output at random. The highest score is the most likely, but other outputs have positive probability.', 'Could a deterministic choice be differentially private?', 'The exponential mechanism returns the output with the highest score **with the highest probability**, but not always.'),
    tf('m6-t11', 'dpMech', 'ch4:43', r`Randomized response with $p=\tfrac12$ gives perfect privacy but makes the true fraction impossible to estimate.`, true, r`Here $\varepsilon=\ln1=0$. The reports are independent of the true answers, and the estimator divides by $2p-1=0$.`, r`Put $p=\tfrac12$ into the estimator.`),
    tf('m6-t12', 'anon', 'a1:1;ch2:23-24', 'For a given table and $k$, the $k$-minimal generalization is always unique.', false, 'Several incomparable generalizations can be $k$-minimal. In Assignment 1, both GT[1,0] and GT[0,1] are 2-minimal.', 'Recall the tables in Assignment 1.', 'For a given table and $k$, there can be **several** $k$-minimal generalizations.'),

    mc('m6-m1', 'rsa', 'ch8:26', 'An RSA key has $p=3$, $q=11$ and $e=7$. Decrypt $C=29$.', r`$\phi(33)=20$. Find $d$, then compute $29^d\bmod33$. Using $29\equiv-4$ helps.`, [
      ['$2$', r`Correct. $d=3$ because $21\equiv1\pmod{20}$, and $(-4)^3=-64\equiv2\pmod{33}$.`],
      ['$21$', r`This is $29\cdot3\bmod33$, a product instead of a power.`],
      ['$16$', r`This is $29^2\bmod33$. One more factor is needed.`],
      ['$9$', r`This reduces $29$ modulo $\phi(33)=20$. Messages are reduced modulo $N$.`],
    ]),
    mc('m6-m2', 'rsa', 'ch8:29', r`Assume Charlie knows $e$, $n$, and receives $c = m^e \bmod n$, how to find $m$?`, 'What does Charlie need in order to compute $d$?', [
      [r`Factor $n$, compute $\phi(n)$, then find $d$`, 'Correct. This is the best known way in the lecture. It is infeasible for large $n$.'],
      [r`Compute $c^{e}\bmod n$`, 'This encrypts the ciphertext once more. It does not decrypt it.'],
      [r`Compute $c/e\bmod n$`, 'Encryption is a power, so dividing by $e$ does not undo it.'],
      [r`Compute $e^{-1}\bmod n$ and use it as $d$`, r`The inverse must be taken modulo $\phi(n)$, which Charlie does not know.`],
    ], quoted),
    mc('m6-m3', 'ciphers', 'ch7:19,22', 'The same one-time pad is used for $M_1$ and $M_2$. What can an eavesdropper compute directly from the ciphertexts?', r`Write out $C_1\oplus C_2$.`, [
      [r`$M_1\oplus M_2$`, r`Correct. $(M_1\oplus K)\oplus(M_2\oplus K)=M_1\oplus M_2$.`],
      ['The pad $K$', 'This would also need one of the plaintexts.'],
      ['$M_1$ and $M_2$ separately, with certainty', 'Only their XOR follows directly. Further guessing uses the structure of the language.'],
      ['Nothing at all', 'This is true only when the pad is never reused.'],
    ]),
    mc('m6-m4', 'ciphers', 'ch7:23,25', 'How does a good block cipher avoid the weakness of the polyalphabetic cipher?', 'Which key letters affect one ciphertext letter in the polyalphabetic cipher?', [
      ['Every output bit depends on every bit of the input block and the key', 'Correct. There are no small independent pieces to attack separately.'],
      ['It uses a longer keyword and still encrypts each letter separately', 'The message would still be encrypted in pieces with many tiny keys.'],
      ['It keeps the algorithm secret', "This goes against Kerckhoffs' principle."],
      ['It never uses the same key for two blocks', 'A block cipher key is used for many blocks. A fresh key for everything is the idea of the one-time pad.'],
    ]),
    mc('m6-m5', 'garbled', 'ch9:52', "The number of gates doubles and the inputs stay the same. How does the cost of Yao's protocol change?", r`The costs are $4m$ encryptions, $n$ OTs and constant rounds.`, [
      ['Encryptions double, while OTs and rounds stay the same', 'Correct. Only the encryption count depends on the number of gates.'],
      ['Encryptions, OTs and rounds all double', 'OTs depend on the inputs, and the number of rounds is constant.'],
      ['Encryptions grow four times, and OTs stay the same', r`$4\cdot2m$ is twice $4m$, not four times.`],
      ['Rounds double, while encryptions and OTs stay the same', 'The rounds are constant. The encryptions grow with the number of gates.'],
    ]),
    mc('m6-m6', 'smc', 'ch9:3-4', 'Alice and Bob find out whether **both** want to date, and nothing more. Which function should they compute securely on their yes/no bits?', 'The output should be 1 only for (1, 1).', [
      ['AND', 'Correct. If Alice inputs 0, the output is 0 whatever Bob wants, so she learns nothing about his choice.'],
      ['XOR', 'With XOR, each person can always work out the other input from the output.'],
      ['OR', 'If Alice inputs 0, the output equals Bob’s input and reveals his choice.'],
      ['XNOR', 'It outputs 1 when the inputs are equal, so each person can work out the other input.'],
    ]),
    mc('m6-m7', 'dpml', 'ch6:65-67', r`Use $\ln2+(\tfrac12-y)z+\tfrac18z^2$ with $y=0$ and $z=2$. What is the approximate cost?`, r`$\ln2\approx0.693$.`, [
      ['$2.193$', r`Correct. $0.693+1+0.5=2.193$. The exact value is $\ln(1+e^2)\approx2.127$.`],
      ['$0.193$', r`This uses $y=1$, which makes the linear term $-1$.`],
      ['$1.943$', r`This uses $\tfrac18z$ instead of $\tfrac18z^2$.`],
      ['$1.5$', r`This leaves out the constant $\ln2$.`],
    ]),
    mc('m6-m8', 'dpComp', 'ch5:35-37', r`Each tweet is turned into up to 5 rows, one per word. A $0.2$-DP mechanism then runs on the new table. What $\varepsilon$ protects one tweet?`, 'How many rows can one tweet change?', [
      ['$1.0$', r`Correct. The stability is 5, so $5\cdot0.2=1.0$.`],
      ['$0.2$', 'This would be the guarantee for one row of the transformed table, not for one tweet.'],
      ['$0.04$', 'This divides by the stability instead of multiplying.'],
      ['$5.2$', 'This adds the stability instead of multiplying.'],
    ]),
    mc('m6-m9', 'anon', 'ch2:57-59', "All diseases in Bob's equivalence class are different, but all are stomach diseases. Which weakness of $l$-diversity does this show?", 'The values are distinct but close in meaning.', [
      ['The similarity attack', 'Correct. $l$-diversity ignores the meaning of the values.'],
      ['The skewness attack', 'This uses an overall distribution that differs strongly from the one in the class.'],
      ['The homogeneity attack', 'This needs identical values. Here they are all different.'],
      ['The unsorted matching attack', 'This uses the row order of released tables.'],
    ]),
    mc('m6-m10', 'anon', 'ch2:24-25', 'ZIP is generalized to level 1 of 3, Age to level 2 of 3, and Nationality to level 0 of 2. What is the distortion?', 'Average the three ratios.', [
      [r`$\tfrac13$`, r`Correct. $\left(\tfrac13+\tfrac23+\tfrac02\right)/3=\tfrac13$.`],
      ['$1$', 'This is the sum of the ratios. Divide by the number of attributes.'],
      [r`$\tfrac12$`, 'This divides by 2. The attribute that was not generalized still counts.'],
      [r`$\tfrac38$`, r`This is $(1+2+0)/(3+3+2)$. Average the ratios, not the levels.`],
    ]),

    fromFamily('m6-w1', rsaChooseE, { p: 7, q: 13, e: 5, M: 4, badE: [9, 10] }),
    fromFamily('m6-w2', dhKnows, { p: 29, g: 2, a: 9, b: 5 }, 'eve'),
    fromFamily('m6-w3', compareMissing, { X1: 2, Y1: 3, X2: 2, Y2: 1, m: 24, aliceBits: 7, bobBits: 9 }, 'rows'),
    fromFamily('m6-w4', unboundedReg, { a: 3, b: -8, c: 2, lambda: 5 }),
    fromFamily('m6-w5', expMech, { names: ['Bachelors', 'Masters', 'HS-grad', 'Doctorate'], counts: [7, 4, 6, 3], base: 2 }),
  ],
};
