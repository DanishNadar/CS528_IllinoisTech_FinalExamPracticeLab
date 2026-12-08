import type { Question } from '../../types';
import { mc, r, tf } from '../author';

const cryptoConcepts: Question[] = [
  tf('b-rsa-1', 'rsa', 'ch8:24,29', 'Computing $M^e\\bmod N$ is easy for large numbers, but no polynomial-time method for factoring large integers is known.', true, 'Repeated squaring needs only about $\\log e$ steps. Factoring has no known efficient classical method. RSA relies on this gap.', 'Compare repeated squaring with trying to split $N$.'),
  tf('b-rsa-2', 'rsa', 'ch8:26', r`After an RSA key is generated, $p$, $q$ and $\phi(N)$ may be published together with $(e,N)$.`, false, 'Any one of the three lets an attacker compute $d$. They must be kept secret or discarded.', r`What can you compute from $\phi(N)$ and $e$?`, r`After an RSA key is generated, $p$, $q$ and $\phi(N)$ must be **kept secret or discarded**.`),
  mc('b-rsa-3', 'rsa', 'ch8:24,29', 'Why can Bob encrypt quickly while Eve cannot recover $d$ from $(e,N)$?', 'One task uses repeated squaring. What does the other need?', [
    ['Modular exponentiation is efficient, but finding $d$ requires information equivalent to factoring $N$', 'Correct. Bob needs only $(e,N)$. Eve would need the factors of $N$.'],
    ['Bob knows the factors of $N$', 'Bob has only the public key. Only Alice, who made the key, knows $p$ and $q$.'],
    ['Modular exponentiation is hard, and Bob is given the result', 'Exponentiation is the easy direction.'],
    ['$d$ is easy to find, but Eve does not know $e$', '$e$ is part of the public key.'],
  ]),
  mc('b-rsa-4', 'rsa', 'ch7:50-55', "Bob wants only Alice to be able to read his RSA message. What does he compute, if Alice's key pair is $(e,N)$ and $d$?", 'Which of these values does Bob have?', [
    [r`$M^{e}\bmod N$`, "Correct. Anyone can apply Alice's public key, and only she can undo it."],
    [r`$M^{d}\bmod N$`, "Bob does not have $d$. The result would also be readable by everyone."],
    [r`$e^{M}\bmod N$`, 'The message is the base, not the exponent.'],
    [r`$M^{N}\bmod e$`, 'The modulus is $N$ and the exponent is $e$.'],
  ]),

  tf('b-num-1', 'numberTheory', 'ch8:12-14,26', r`$6$ has a multiplicative inverse modulo $15$.`, false, r`$\gcd(6,15)=3$. Every multiple of $6$ modulo $15$ is a multiple of $3$, so it can never be $1$.`, r`Compute $\gcd(6,15)$.`, r`$6$ has **no** multiplicative inverse modulo $15$.`),
  tf('b-num-2', 'numberTheory', 'ch8:14', r`If $a\equiv b\pmod n$ and $c\equiv d\pmod n$, then $ac\equiv bd\pmod n$.`, true, 'This is why intermediate results can be reduced at every step of a long calculation.', 'Why are you allowed to reduce after each multiplication?'),
  mc('b-num-3', 'numberTheory', 'ch8:25', r`What is $\phi(21)$?`, r`$21=3\cdot7$.`, [
    ['$12$', r`Correct. $2\cdot6=12$, which matches the list in the slides.`],
    ['$20$', '$n-1$ works only for primes.'],
    ['$8$', r`This is $2+6$. The two factors are multiplied, not added.`],
    ['$6$', r`This is $\mathrm{lcm}(2,6)$.`],
  ]),
  mc('b-num-4', 'numberTheory', 'ch8:12-13', r`Which equality is a correct step of Euclid's algorithm for $\gcd(84,30)$?`, 'Replace the larger number by a remainder.', [
    [r`$\gcd(84,30)=\gcd(30,24)$`, r`Correct. $84=2\cdot30+24$.`],
    [r`$\gcd(84,30)=\gcd(30,2)$`, 'This uses the quotient 2 instead of the remainder 24.'],
    [r`$\gcd(84,30)=\gcd(84,24)$`, r`The larger number should be dropped. This gives $12$, but $\gcd(84,30)=6$.`],
    [r`$\gcd(84,30)=\gcd(24,2)$`, 'This uses the remainder and the quotient. The divisor 30 and the remainder 24 are needed.'],
  ]),

  tf('b-dh-1', 'dh', 'ch8:19-20', r`The Diffie–Hellman values $p$ and $g$ must be kept secret from eavesdroppers.`, false, 'They are constants known to all participants. Only the exponents and the shared key are secret.', 'Which values are called "non-secret" in the diagram?', r`The Diffie–Hellman values $p$ and $g$ are **public**.`),
  tf('b-dh-2', 'dh', 'ch8:18-20', 'An eavesdropper who can solve discrete logarithms can find the Diffie–Hellman shared key.', true, r`From $K_A=g^{k_A}\bmod p$ the eavesdropper finds $k_A$ and then computes $K_B^{k_A}$.`, 'What would the eavesdropper learn from $K_A$?'),
  mc('b-dh-3', 'dh', 'ch8:18,29', 'Which statement compares RSA and Diffie–Hellman correctly?', 'Match each system with its hard problem.', [
    ['RSA is based on factoring, and Diffie–Hellman on discrete logarithms', 'Correct.'],
    ['RSA is based on discrete logarithms, and Diffie–Hellman on factoring', 'This swaps the two.'],
    ['Both are based on factoring', 'Diffie–Hellman uses a public prime modulus, so there is nothing to factor.'],
    ['Both are based on finding hash collisions', 'Neither uses a hash function as its hard problem.'],
  ]),
  mc('b-dh-4', 'dh', 'ch8:17', r`Solve $2^x\equiv9\pmod{11}$ for the smallest positive $x$.`, 'List the powers of 2 modulo 11.', [
    ['$6$', r`Correct. The powers are $2,4,8,5,10,9$, so $x=6$.`],
    ['$5$', r`$2^5=32\equiv10\pmod{11}$.`],
    ['$4$', r`$2^4=16\equiv5\pmod{11}$.`],
    ['$9$', r`$2^9\equiv6\pmod{11}$.`],
  ]),

  tf('b-sym-1', 'symAsym', 'ch8:9', 'It should be computationally infeasible to derive the private key from the public key.', true, 'This is a basic requirement of every public-key system, because the public key is known to everyone.', 'What would happen if it were easy?'),
  tf('b-sym-2', 'symAsym', 'ch7:42,55', "Anyone can decrypt a message that was enciphered only with the sender's private key.", true, "The matching key is the sender's public key, which everyone has. Such a message is authenticated but not secret.", 'Which key is needed, and who has it?'),
  mc('b-sym-3', 'symAsym', 'ch8:8', 'Which three algorithms make up a public-key encryption scheme?', 'Before encrypting, you need keys.', [
    ['Key generation, encryption and decryption', 'Correct. The lecture calls them Gen, Enc and Dec.'],
    ['Hashing, signing and verification', 'These belong to digital signatures.'],
    ['Factoring, encryption and decryption', 'Factoring is what an attacker would want to do.'],
    ['Key exchange, hashing and encryption', 'A scheme needs decryption, and hashing is not part of the definition.'],
  ]),
  mc('b-sym-4', 'symAsym', 'ch8:9,18', 'Alice has a 2 GB file for Bob, and they share no key. What is the usual approach?', 'Combine the strengths of both kinds of system.', [
    ['Use public-key cryptography to set up a symmetric key, then encrypt the file with it', 'Correct. This needs no secret in advance and is fast for bulk data.'],
    ["Encrypt the whole file with Bob's RSA public key", 'This is far too slow for bulk data.'],
    ['Send a symmetric key in plain text, then encrypt the file', 'An eavesdropper would get the key.'],
    ["Encrypt the file with Alice's private key", 'Anyone could decrypt it with her public key.'],
  ]),

  tf('b-cip-1', 'ciphers', 'ch7:18-19', 'The one-time pad is unbreakable only if the pad is random, at least as long as the message and never reused.', true, 'If any of these conditions fails, the ciphertext gives the attacker something to work with.', 'List the conditions stated in the slides.'),
  tf('b-cip-2', 'ciphers', 'ch7:14,23', 'A large key space is enough to make a cipher secure.', false, 'The polyalphabetic cipher has many keys, but it encrypts the message in small pieces that can be attacked separately.', 'Think of the polyalphabetic cipher.', 'A large key space is **necessary but not enough** to make a cipher secure.'),
  mc('b-cip-3', 'ciphers', 'ch7:21', 'In the indistinguishability game, what must the adversary do?', 'The adversary picks $M_0$ and $M_1$ and receives one ciphertext.', [
    ['Guess which of its two messages was encrypted', 'Correct. Security means that its advantage is extremely small.'],
    ['Recover the secret key', 'Recovering the key would win, but the game asks for much less.'],
    ['Produce a second message with the same hash', 'This is a hash property.'],
    ['Factor the modulus', 'The game is defined for any encryption scheme, with or without a modulus.'],
  ]),
  mc('b-cip-4', 'ciphers', 'ch7:13', "Using the lecture's convention (a = 1, b = 2, …), encrypt `sup` with the keyword `cat`.", 'c = 3, a = 1, t = 20. Wrap past z.', [
    ['`vvj`', 'Correct. s + 3 = v, u + 1 = v, p + 20 = j. This is the start of the example in the slides.'],
    ['`uui`', 'This uses a = 0, the convention found in many other textbooks.'],
    ['`vxs`', 'This uses the first key letter for all positions.'],
    ['`ptv`', 'This subtracts the key, which is decryption.'],
  ]),

  tf('b-hash-1', 'hashAuth', 'ch7:35', 'A hash function produces an output of fixed length for messages of any size.', true, 'The message can have any size, and the hash has $k$ bits.', 'What changes when the message gets longer?'),
  tf('b-hash-2', 'hashAuth', 'ch7:38,40', 'A MAC keeps the content of a message secret.', false, 'A MAC lets the receiver check who created the message and whether it was changed. The message itself is not hidden.', 'Is the message encrypted when a MAC is attached?', 'A MAC protects the **integrity and authenticity** of a message, not its secrecy.'),
  mc('b-hash-3', 'hashAuth', 'ch7:35', 'Given $m_1$, an attacker looks for a different $m_2$ with $h(m_2)=h(m_1)$. Which property should prevent this?', 'One message is fixed.', [
    ['Second preimage resistance', 'Correct. The first message is given, and the attacker needs another one.'],
    ['First preimage resistance', 'There the attacker has only the hash value, not a message.'],
    ['Collision resistance, at a cost of $2^{k/2}$', 'In a collision search both messages are free. With one message fixed, the ideal cost is $2^k$.'],
    ['Key secrecy', 'A plain hash has no key.'],
  ]),
  mc('b-hash-4', 'hashAuth', 'ch7:38', 'Why can a server check passwords without storing them?', 'What does it store, and what does it compare?', [
    ['It stores a hash and compares it with the hash of the typed password', 'Correct. The lecture lists password verification as a hash application.'],
    ['It stores the passwords encrypted and decrypts them at each login', 'Then the passwords could be recovered with the key. Hashing avoids this.'],
    ['It uses a hash function that can be reversed', 'A secure hash cannot be reversed in practice.'],
    ['It asks for the password twice', 'The server still needs something to compare with.'],
  ]),
];

const mpcConcepts: Question[] = [
  tf('b-ot-1', 'ot', 'ch9:42', 'For 1-out-of-$k$ OT, the receiver prepares $k-1$ public keys without secret keys and one normal key pair.', true, 'The receiver can then decrypt exactly one of the $k$ ciphertexts.', 'How many ciphertexts may the receiver open?'),
  tf('b-ot-2', 'ot', 'ch9:38-41', 'In the semi-honest OT protocol, the sender encrypts only the message that the receiver chose.', false, 'The sender does not know the choice. It encrypts both messages, each under its own public key.', 'Could the sender do this without learning the choice?', 'In the semi-honest OT protocol, the sender encrypts **both** messages.'),
  mc('b-ot-3', 'ot', 'ch9:38-39', 'Why is the lecture’s OT protocol not enough against a malicious receiver?', 'What could the receiver do while generating keys?', [
    ['The receiver could generate two normal key pairs and decrypt both messages', 'Correct. The sender cannot tell a real public key from an oblivious one.'],
    ['The receiver could factor the choice bit', 'A bit cannot be factored. This has no meaning here.'],
    ['The receiver could read the sender’s secret key', 'The sender has no secret key in this protocol.'],
    ['The receiver could refuse to learn anything', 'Learning less is not an attack on the sender’s privacy.'],
  ]),
  mc('b-ot-4', 'ot', 'ch9:39', 'The receiver wants $b_0$. How does it assign its keys?', 'The real key goes where the wanted message will be encrypted.', [
    ['$pk_0$ is the key with a known secret key, and $pk_1$ is the oblivious key', 'Correct. Only $ct_0$ can then be decrypted.'],
    ['$pk_1$ is the key with a known secret key, and $pk_0$ is the oblivious key', 'This would reveal $b_1$.'],
    ['Both keys have known secret keys', 'The receiver could then read both messages, which breaks the sender’s privacy.'],
    ['Both keys are oblivious', 'The receiver could then read neither message.'],
  ]),

  tf('b-gar-1', 'garbled', 'ch9:45', 'Alice creates two random labels for every wire of the circuit.', true, 'One label stands for 0 and the other for 1, so a single two-input gate needs six labels.', 'A gate with two inputs and one output has three wires.'),
  tf('b-gar-2', 'garbled', 'ch9:51', 'Bob should send Alice the labels he obtained on all internal wires.', false, 'Alice knows what every label means, so she would learn the intermediate values. Bob reports only the final output label.', 'Who can translate labels into bits?', 'Bob should send Alice only the label of the **final output** wire.'),
  mc('b-gar-3', 'garbled', 'ch9:46', 'How many of the four garbled rows of an **OR** gate contain $k^1_z$?', 'Count the ones in the output column.', [
    ['$3$', 'Correct. OR is 1 for 01, 10 and 11.'],
    ['$1$', 'This is the count for AND.'],
    ['$2$', 'This is the count for XOR.'],
    ['$4$', 'OR of 0 and 0 is 0, so one row holds $k^0_z$.'],
  ]),
  mc('b-gar-4', 'garbled', 'ch9:49-50', 'What would go wrong if Bob received both labels for one of his input wires?', 'How many rows could he open?', [
    ['He could evaluate the function for both of his possible input bits', 'Correct. He would learn more than one output, which the ideal world does not allow.'],
    ['He could not open any row', 'More labels let him open more rows, not fewer.'],
    ['Alice would learn his input', 'Alice learns nothing from sending both. Bob is the one who gains too much.'],
    ['The circuit would give a wrong output', 'The correct output is still available to him, along with another one.'],
  ]),

  tf('b-smc-1', 'smc', 'ch9:17-22', 'One advantage of the real/ideal paradigm is that no list of separate security requirements is needed.', true, 'A protocol that emulates the trusted party inherits all its guarantees, so no requirement is forgotten.', 'Compare it with the property-based definition.'),
  tf('b-smc-2', 'smc', 'ch9:13,27', 'If all parties were honest and willing to share everything, secure computation would still be necessary.', false, 'The lecture notes that if all parties were honest, there would be no need for secure multiparty computation.', 'What problem does MPC solve?', 'If all parties were honest, secure computation would **not** be necessary.'),
  mc('b-smc-3', 'smc', 'ch9:2,44,52', 'Which statement about MPC building blocks is supported by the lecture?', 'Check the outline and what Yao’s protocol can compute.', [
    ['Yao’s garbled circuits can compute any function in the semi-honest model, and homomorphic encryption and secret sharing are other approaches', 'Correct. The outline lists oblivious transfer, garbled circuits, homomorphic encryption and secret sharing.'],
    ['Yao’s garbled circuits can compute only comparisons', 'Comparison is one example. Any function that can be written as a Boolean circuit works.'],
    ['Secret sharing means publishing the secret', 'It means splitting a secret so that the single shares do not reveal it.'],
    ['Homomorphic encryption requires decrypting the data before computing', 'The idea of homomorphic encryption is to compute on encrypted data.'],
  ], { note: 'The slides name homomorphic encryption and secret sharing in the outline but do not develop them, so this is the depth to expect.' }),
  mc('b-smc-4', 'smc', 'ch9:15,28', 'Two people securely compute the **sum** of their salaries. Each then subtracts their own salary and finds the other one. Did the protocol fail?', 'What would a trusted party have revealed?', [
    ['No, because this follows from the output and one’s own input', 'Correct. The same thing would happen in the ideal world.'],
    ['Yes, because the inputs must never be learnable in any way', 'MPC protects everything except what the output itself reveals.'],
    ['Yes, because sums cannot be computed securely', 'They can. The choice of function is the issue here.'],
    ['No, because salaries are public', 'The salaries are private inputs. The reason is the function that was chosen.'],
  ]),
];

const dpConcepts: Question[] = [
  tf('b-ml-1', 'dpml', 'ch6:26,43', 'The lecture prefers objective perturbation because the sensitivity of the optimal parameter is hard to analyze.', true, 'The coefficients of a polynomial objective have a simple sensitivity bound, while the optimal parameter does not.', 'Which quantity is easier to bound: a coefficient, or the location of a minimum?'),
  tf('b-ml-2', 'dpml', 'ch6:13-14', 'Predicting a house price is a classification task.', false, 'Prices are continuous and ordered, so this is regression.', 'Are the labels categories or numbers?', 'Predicting a house price is a **regression** task.'),
  mc('b-ml-3', 'dpml', 'ch6:17', 'Which pair names the two privacy attacks on machine learning shown in the lecture?', 'One asks "was this person in the data?"', [
    ['Membership inference and data reconstruction', 'Correct.'],
    ['Factoring and discrete logarithms', 'These are hard problems in cryptography.'],
    ['Skewness and similarity attacks', 'These target $l$-diversity.'],
    ['Cut-and-choose and oblivious transfer', 'These are tools of secure computation.'],
  ]),
  mc('b-ml-4', 'dpml', 'ch6:55-59', r`Age and Salary are rescaled to $[-1,1]$. Where does the bound $\Delta=8$ come from?`, r`Bound $|x^2|$, $|2xy|$ and $|y^2|$.`, [
    ['$2(1+2+1)$', 'Correct. Replacing a record can change the sum by at most twice the bound for one record.'],
    ['$2^3$, for three coefficients', 'The number matches, but the reason is wrong. The bound adds the maximum absolute values.'],
    ['$1+2+1$', 'This is 4. The factor 2 for replacing a record is missing.'],
    ['$2(1-2+1)$', 'This is 0. Sensitivity uses absolute values.'],
  ], { note: 'The slide formula doubles the per-record bound. This corresponds to neighbors that differ by replacing one record.' }),

  tf('b-mech-1', 'dpMech', 'ch4:28-31', 'A deterministic algorithm with at least two different outputs cannot satisfy differential privacy.', true, 'Some pair of neighboring inputs gives different outputs. One output then has probability 1 on one side and 0 on the other.', 'Compare the probabilities of one output on two neighbors.'),
  tf('b-mech-2', 'dpMech', 'ch4:55-56', 'Randomized response needs a trusted data collector.', false, 'Each user randomizes the answer before sending it. The Laplace mechanism is the one that assumes a trusted collector.', 'Where is the randomness added?', 'Randomized response does **not** need a trusted data collector.'),
  mc('b-mech-3', 'dpMech', 'ch4:40-43', r`Users answer truthfully with probability $p=0.8$ and flip otherwise. What is $\varepsilon$?`, r`Use $e^\varepsilon=p/(1-p)$.`, [
    [r`$\ln4$`, r`Correct. $0.8/0.2=4$.`],
    ['$4$', r`This is $e^\varepsilon$. Take the logarithm.`],
    ['$0.8$', r`This is $p$, not $\varepsilon$.`],
    [r`$\ln0.8$`, r`This is negative. The ratio $p/(1-p)$ is needed.`],
  ]),
  mc('b-mech-4', 'dpMech', 'ch5:15-17', r`Category A has 5 more people than category B. The score is the count with $\Delta=1$, and $\varepsilon=0.4$. How many times more likely is A than B in the exponential mechanism?`, r`Use $\exp(\varepsilon\cdot\text{difference}/(2\Delta))$.`, [
    ['$e^{1}$', r`Correct. $0.4\cdot5/2=1$.`],
    ['$e^{2}$', 'This leaves out the 2 in the denominator.'],
    ['$e^{0.2}$', 'This ignores the score difference of 5.'],
    ['$5$', 'The ratio is exponential in the score difference.'],
  ]),

  tf('b-comp-1', 'dpComp', 'ch5:26', r`Running the same $\varepsilon$-DP mechanism $k$ times on the same data satisfies $k\varepsilon$-DP.`, true, r`Sequential composition adds the budgets: $\varepsilon+\dots+\varepsilon=k\varepsilon$.`, 'Could an attacker average the answers?'),
  tf('b-comp-2', 'dpComp', 'ch5:34', 'An analyst who does more calculations on an already released private result weakens its privacy guarantee.', false, 'This is post-processing. The guarantee does not change as long as the private data are not used again.', 'Do the calculations read the database?', 'More calculations on an already released private result **do not change** its privacy guarantee.'),
  mc('b-comp-3', 'dpComp', 'ch5:44-46', r`A group total is computed as $\tilde c_1+\tilde c_2$, where each count has independent $\mathrm{Lap}(1/\varepsilon)$ noise. What is the variance of the total?`, 'Variances of independent variables add.', [
    [r`$4/\varepsilon^2$`, r`Correct. $2/\varepsilon^2+2/\varepsilon^2$.`],
    [r`$8/\varepsilon^2$`, r`This is the variance of $2\cdot\mathrm{Lap}(1/\varepsilon)$, one draw that is doubled. Here there are two independent draws.`],
    [r`$2/\varepsilon^2$`, 'This is the variance of a single count.'],
    [r`$1/\varepsilon^2$`, r`The variance of $\mathrm{Lap}(\lambda)$ is $2\lambda^2$.`],
  ]),
  mc('b-comp-4', 'dpComp', 'ch5:33', 'Counts of men and of women are released from the same table, each with a $0.5$-DP mechanism. Neighbors differ by adding or removing one person. What is the total guarantee?', 'Can one person be in both counts?', [
    ['$0.5$', 'Correct. The groups are disjoint, so parallel composition applies.'],
    ['$1.0$', 'This is the sequential bound. It is valid but not tight, because no person is in both groups.'],
    ['$0.25$', 'Budgets are never divided by composition.'],
    ['$0$', 'Every release has some privacy cost.'],
  ], { note: 'The question asks for the best guarantee the theorems give. If neighbors could change the sex of one record, both counts would change and the budgets would add.' }),

  tf('b-ldp-1', 'ldp', 'ch4:55;a2:1', 'In local differential privacy, each user perturbs the data before sending it to the server.', true, 'The server never sees the true value, so it does not have to be trusted.', 'Where does the randomization take place?'),
  tf('b-ldp-2', 'ldp', 'a2:1', 'In generalized randomized response, the probability of reporting one specific wrong value equals the total probability of reporting a wrong value (with $d>2$).', false, r`The total is $(d-1)$ times larger. For $d=100$ and $\varepsilon=\ln4$, one specific wrong value has $1/103$ and the total is $99/103$.`, 'How many wrong values are there?', r`The **total** probability of reporting a wrong value is $d-1$ times the probability of one specific wrong value.`),
  mc('b-ldp-3', 'ldp', 'a2:1', r`GRR is used with $d=7$ and $\varepsilon=\ln4$. What is the probability of reporting the true value?`, r`Use $p=e^\varepsilon/(e^\varepsilon+d-1)$.`, [
    [r`$\tfrac{4}{10}$`, r`Correct. $4/(4+6)$.`],
    [r`$\tfrac{4}{11}$`, r`The denominator is $e^\varepsilon+d-1$, not $e^\varepsilon+d$.`],
    [r`$\tfrac{1}{10}$`, 'This is the probability of one specific other value.'],
    [r`$\tfrac{4}{5}$`, 'This is the binary case, $d=2$.'],
  ]),
  mc('b-ldp-4', 'ldp', 'a2:1', r`Basic RAPPOR with unary encoding is used at $\varepsilon=\ln4$. What is the probability that a bit is **not** changed?`, 'Changing the value changes two bits of the encoding.', [
    [r`$\tfrac23$`, r`Correct. $e^{\varepsilon/2}=2$, so $2/(2+1)$.`],
    [r`$\tfrac45$`, r`This uses the full $\varepsilon$ for each bit, but two bits differ between two values.`],
    [r`$\tfrac12$`, 'This is the value for a 1-bit in optimized unary encoding.'],
    [r`$\tfrac13$`, 'This is the probability that the bit **is** changed.'],
  ]),
];

const anonConcepts: Question[] = [
  tf('b-anon-1', 'anon', 'ch2:12-13', 'ZIP code, birth date and sex together can act as a quasi-identifier.', true, 'The lecture cites that 87% of US citizens can be uniquely linked with these three attributes.', 'Does each attribute identify a person alone? And together?'),
  tf('b-anon-2', 'anon', 'ch3:40-41', 'In a 3-degree anonymous graph, every node has the same degree as at least two other nodes.', true, '$k$-degree anonymity requires $k-1$ other nodes with the same degree.', 'Replace $k$ by 3 in the definition.'),
  mc('b-anon-3', 'anon', 'ch2:41-45', 'An attacker knows that Bob’s class contains 4 records, and all 4 have cancer. Which model was designed to stop this?', 'The class lacks variety in the sensitive value.', [
    ['$l$-diversity', 'Correct. Each class must have at least $l$ well-represented sensitive values.'],
    ['4-anonymity', 'The table already satisfies it, and Bob’s disease is still disclosed.'],
    ['Degree anonymity', 'This protects nodes of a graph.'],
    ['Removing the ZIP column only', 'This does not add variety to the sensitive values in a class.'],
  ]),
  mc('b-anon-4', 'anon', 'ch3:41,44', 'Which degree sequence is 2-anonymous?', 'Every value must appear at least twice.', [
    ['$(4,4,3,3,3,3)$', 'Correct. 4 appears twice and 3 appears four times.'],
    ['$(4,3,3,2,2,2)$', 'The degree 4 appears only once.'],
    ['$(5,5,4,4,3,2)$', 'The degrees 3 and 2 appear only once.'],
    ['$(4,4,4,4,4,1)$', 'The degree 1 appears only once.'],
  ]),
];

export const concepts: Question[] = [...cryptoConcepts, ...mpcConcepts, ...dpConcepts, ...anonConcepts];
