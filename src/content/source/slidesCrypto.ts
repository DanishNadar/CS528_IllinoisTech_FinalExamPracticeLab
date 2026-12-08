import type { Exam } from '../../types';
import { expr, int, part, pick, quoted, r, say, self, step, text } from '../author';

const hello = ['H', 'E', 'L', 'L', 'O'];
// One field per letter of the lecture message
const letters = (prefix: string, values: number[]) => values.map((value, i) => int(`${prefix}${i}`, `Letter ${i + 1} (${hello[i]})`, value, 1));
const yesNo = ['Yes', 'No'];

export const chapter7: Exam = {
  id: 'ch7',
  kind: 'slides',
  number: 'Chapter 7',
  title: 'Basic cryptography',
  blurb: 'Questions asked on the slides: Caesar and Caligula ciphers, one-time pad, Feistel networks, hashes, and the three RSA examples with HELLO.',
  minutes: 60,
  questions: [
    quoted('s7-caesar', 'ciphers', 'ch7:4-6', 'The Caesar cipher replaces a by d, b by e, and so on, always with a shift of 3.', 'What does an attacker have to know, and what is secret?', [
      say('How can we break (cryptanalyze) Caesar cipher?', 'Breaking it', 'Shift every letter back by 3. The shift is fixed, so knowing the design is enough. `khoor` becomes `hello`.', [['Shifts every letter back by 3', 1]]),
      say('Why does the Caesar cipher fail so miserably?', 'Why it fails', 'There is no key. Everyone uses the same cipher, so anyone who knows the design can break it. Modern cryptology assumes that the complete design is known to adversaries.', [['Says that there is no secret key', 1], ['Says that the design must be assumed to be public', 1]]),
      say('Why not let the sender and the receiver agree on what shift to use?', 'An agreed shift', 'That is the Caligula cipher, and it is an improvement: the shift is the key, the design is public, and only the key is private. It is still weak, because there are only 26 possible keys to try.', [['Identifies the shift as the key', 1], ['Says that 26 keys are too few', 1]]),
    ]),
    quoted('s7-caligula', 'ciphers', 'ch7:7-9', 'The Caligula cipher shifts every letter by a secret amount. Only the ciphertext `dbmjhvmb` is known.', 'Try the shifts one by one, starting with 1.', [
      part('Decrypt dbmjhvmb', text('plain', 'Plaintext', 'caligula', 2), int('shift', 'Shift used for encryption', 1, 1, 26)),
      say('When does this analysis work?', 'When exhaustive search works', r`When #(plaintexts) · #(keys) is much smaller than #(possible ciphertexts). Then a wrong key almost never gives a meaningful text. For one letter, $26\cdot26>26$, so every plaintext is possible. For 7-letter words, the number of words times 26 is far below $26^7$, so only the right key gives a word.`, [['Compares plaintexts times keys with the possible ciphertexts', 2], ['Explains that wrong keys then give meaningless text', 1]]),
    ], { steps: [step('Shift back by 1', 'd→c, b→a, m→l, j→i, h→g, v→u, m→l, b→a')], mistakes: ['Shifting forward. Decryption goes back.'] }),
    quoted('s7-avoid', 'ciphers', 'ch7:11-12', 'Exhaustive search tries every key.', 'What could the attacker have besides the ciphertext?', [
      say('When can we avoid exhaustive search?', 'Attacks', `When the attacker has more information:

- **Known plaintext:** a plaintext and its ciphertext, for example \`caligula\` and \`dbmjhvmb\`
- **Chosen plaintext:** someone encrypts a message picked by the attacker
- **Chosen ciphertext:** someone decrypts a ciphertext picked by the attacker
- **Statistical attack:** only the ciphertext, but a long one. If the most common letter is h, it probably stands for e, so the shift is 3.`, [['Known plaintext attack', 1], ['Chosen plaintext attack', 1], ['Chosen ciphertext attack', 1], ['Statistical attack on letter frequencies', 1]]),
    ]),
    quoted('s7-poly', 'ciphers', 'ch7:13-14', 'The poly-alphabetic cipher uses the keyword `cat`. In the lecture, c is a shift of 3, a is a shift of 1 and t is a shift of 20.', 'Write the keyword under the message again and again, and shift each letter by its key letter.', [
      part('`supercalifragilistic` + `catcatcatcatcatcatca` =', text('cipher', 'Ciphertext', 'vvjhswdmcisujjfltnld', 4)),
      say('How do our attacks fare?', 'Attacks', 'Exhaustive search is still possible in principle if the plaintext is long enough, but it takes much more work. Known plaintext, chosen plaintext and chosen ciphertext attacks work very well: subtracting the plaintext from the ciphertext gives the keyword. A statistical attack has less structure to use, but letter frequencies still help, because every third letter has the same shift.', [['Exhaustive search is harder but possible', 1], ['Known and chosen text attacks still work', 1], ['Letter frequencies can still be used', 1]]),
    ], { steps: [step('First three letters', 's + 3 = v, u + 1 = v, p + 20 = j (past z)'), step('Continue', 'Repeat 3, 1, 20 until the end: `vvjhswdmcisujjfltnld`.')], mistakes: ['Starting with a = 0. This lecture example uses a = 1.'] }),
    quoted('s7-otp', 'ciphers', 'ch7:19-22', 'The one-time pad adds a random pad to the message with XOR. The pad is used only once.', 'XOR gives 1 exactly when the two bits are different.', [
      part('`01101010100101010100` ⊕ `10110101001011010101` =', text('cipher', 'Result', '11011111101110000001', 3)),
      say('How do we share a one-time pad? Especially if we never meet.', 'Sharing the pad', 'There is no easy way. The pad is as long as the message and must stay secret, so sending it is as hard as sending the message. People must meet or use a trusted courier in advance. In practice, a short shared key and a block cipher are used, and public-key cryptography or Diffie–Hellman sets up that key.', [['Says that the pad is as long as the message and must be sent secretly', 1], ['Names a practical way: meeting in advance, or a short key set up with public-key methods', 1]]),
    ]),
    quoted('s7-ind', 'ciphers', 'ch7:21', 'The lecture defines secure encryption with a game between an encryptor and an adversary.', 'Who picks the messages, who picks the random bit, and what has to be guessed?', [
      say('What is indistinguishability?', 'Definition', r`The adversary picks any two messages $M_0$ and $M_1$. The encryptor flips a random bit $r$ and encrypts $M_r$, which gives the ciphertext $C$. The adversary gets $C$ and tries to guess $r$. The advantage is Pr[guesses right] − Pr[guesses wrong]. The encryption is indistinguishable if this advantage is extremely small, so the ciphertext does not help to tell the messages apart.`, [['The adversary picks the two messages', 1], ['One of them is chosen at random and encrypted', 1], ['The adversary must guess which one, with extremely small advantage', 1]]),
    ]),
    quoted('s7-size', 'ciphers', 'ch7:23', 'Exhaustive search is not a viable option when the key size is large enough.', 'The slide compares 40, 56 and 128 bits.', [
      say('How large is large enough?', 'Key size', '40 bits is far too small. 56 bits, as in DES, can be searched, although it is expensive. 128 bits is considered out of reach.', [['Rejects 40 and 56 bits', 1], ['Names 128 bits', 1]]),
      say('What about the poly-alphabetic cipher?', 'Poly-alphabetic cipher', 'Its key can be large, but it is still easy to attack. It encrypts pieces of the message separately, so the large key acts like many tiny keys. A large key is necessary but not sufficient.', [['Says it is still easy to attack', 1], ['Explains that each piece depends on only a tiny part of the key', 1]]),
    ]),
    quoted('s7-code', 'ciphers', 'ch7:26-27', r`Someone designs a code that combines the bits of the message $M=M_1\dots M_m$ with each other, for example $q=M_1\wedge M_{37}$ and then $C_5=q\oplus M_8$. After many such steps, the output is $C=C_1\dots C_m$.`, 'Which of these steps depends on a secret?', [
      say("Where's the key?", 'The key', r`There is none. Every step uses only message bits, and the design must be assumed to be public. So whatever the receiver can do to decrypt, everyone else can do too. Key bits have to be mixed into the steps, for example $C_5=q\oplus M_8\oplus K_4$, so that the output is $E_K(M)$.`, [['Says that there is no key', 1], ['Says why a public design without a key is insecure', 1], ['Mixes key bits into the steps', 1]]),
    ]),
    quoted('s7-feistel', 'ciphers', 'ch7:29-30', r`Split the message into $M=LR$. One round gives $E_K(M)=F_K(L)\oplus R,\ L$.`, 'Look at what the output contains directly.', [
      part('Is this invertible?', pick('invertible', 'Answer', yesNo, 'Yes', 1), self('how', 'How or why not', r`$L$ is part of the output. With $L$ and $K$, compute $F_K(L)$. XOR it with the first half: $F_K(L)\oplus R\oplus F_K(L)=R$. $F$ itself does not have to be invertible.`, [['Reads $L$ from the output and computes $F_K(L)$', 1], ['Uses XOR to recover $R$', 1]])),
      part('Is this secure?', pick('secure', 'Answer', yesNo, 'No', 1), self('whySecure', 'Reason', 'An eavesdropper learns $L$ for free, which is half of the message. The solution is to repeat the round with the halves swapped.', [['Says that $L$ is visible', 1]])),
      say('How many times are needed?', 'Number of rounds', '1 round is clearly bad, and 2 rounds are also bad. 3 rounds are fine if the functions $F$ can really be trusted. DES uses 16.', [['Says that 1 and 2 are not enough', 1], ['Says 3 with strong functions, or 16 in DES', 1]]),
    ]),
    quoted('s7-random', 'ciphers', 'ch7:31-33', 'Martha sends two messages with a good block cipher. Sequence 1 is "buy", "buy". Sequence 2 is "buy", "sell". An eavesdropper sees `010100100` and then `101110101`.', 'What would the eavesdropper see if both messages were "buy"?', [
      say('Are we secure yet?', 'Security', 'No. With a deterministic cipher, equal messages give equal ciphertexts. The two ciphertexts here are different, so the eavesdropper knows that Martha sent sequence 2. The same message must look different each time it is encrypted.', [['Answers no, because equal messages give equal ciphertexts', 1], ['Concludes that it was sequence 2', 1]]),
      say('How do we add randomness?', 'Adding randomness', r`Use the one-time pad idea. Pick a new random $R$ for every message and send $R,\ E_K(M\oplus R)$. The receiver decrypts with $K$ and XORs the result with $R$ to get $M$. $R$ does not have to be secret, but it must be new each time.`, [[r`Sends $R$ and $E_K(M\oplus R)$`, 1], ['Explains how the receiver recovers $M$', 1]]),
    ]),
    quoted('s7-hash', 'hashAuth', 'ch7:36-37', r`A hash function $H$ maps $n$-bit strings to $k$-bit strings with $n>k$.`, 'Think about what a random function would look like, and about the birthday problem.', [
      say('What is a hash function anyway?', 'Definition', r`A cryptographic hash function $H$ maps $n$-bit numbers to $k$-bit numbers, where $k$ is a security parameter. It should be "completely unstructured".`, [['Maps long inputs to short outputs of fixed length', 1], ['Should be unstructured', 1]]),
      say('What does that mean?', 'Meaning of "unstructured"', 'It looks like a random function, and it is hard to find collisions.', [['Looks like a random function', 1], ['Collisions are hard to find', 1]]),
      part('But can we find two strings $x_1$ and $x_2$ that collide?',
        expr('tries', 'Tries needed by brute force, in terms of $k$', '2^(k/2)', ['k'], 2),
        self('exist', 'Do collisions exist, and can we find them', r`Collisions must exist, because there are more inputs than outputs: about $2^{n-k}$ strings share each value. Brute force finds one after about $2^{k/2}$ tries. For a collision-intractable hash function, $k$ is so large that this is not feasible.`, [['Collisions exist by counting', 1], ['Finding one should be infeasible', 1]])),
    ]),
    quoted('s7-conf', 'rsa', 'ch7:50-51', 'Take $p=7$, $q=11$, so $n=77$ and $\\phi(n)=60$. Alice chooses $e=17$, making $d=53$. Compute what Bob sends, one number per letter.', "Bob uses Alice's public key.", [
      part('Bob wants to send Alice secret message HELLO (07 04 11 11 14)', ...letters('c', [28, 16, 44, 44, 42])),
    ], {
      formula: r`$C=M^{e}\bmod n=M^{17}\bmod77$`,
      steps: [step('Example for H', r`$7^2=49$, $7^4\equiv14$, $7^8\equiv42$, $7^{16}\equiv70\pmod{77}$, so $7^{17}\equiv70\cdot7=490\equiv28$.`), step('All letters', r`$7\to28,\quad4\to16,\quad11\to44,\quad11\to44,\quad14\to42$`)],
      mistakes: ['Using $d$. Bob does not have it.'],
      transfer: 'Alice decrypts each number with $C^{53}\\bmod77$.',
      note: 'The two letters L give the same ciphertext 44. Encrypting letter by letter without randomness shows repeated letters.',
    }),
    quoted('s7-auth', 'rsa', 'ch7:52-53', 'Take $p=7$, $q=11$, so $n=77$ and $\\phi(n)=60$. Alice chooses $e=17$, making $d=53$. Compute what Alice sends, one number per letter.', 'Only Alice should be able to produce these numbers.', [
      part('Alice wants to send Bob message HELLO (07 04 11 11 14) so Bob knows it is what Alice sent (no changes in transit, and authenticated)', ...letters('s', [35, 9, 44, 44, 49])),
    ], {
      formula: r`$S=M^{d}\bmod n=M^{53}\bmod77$`,
      steps: [step('Split the exponent', r`$53=32+16+4+1$. Square repeatedly and multiply the powers you need.`), step('Example for E', r`$4^2=16$, $4^4\equiv25$, $4^{16}\equiv4$, $4^{32}\equiv16\pmod{77}$, so $4^{53}\equiv16\cdot4\cdot25\cdot4=6400\equiv9$.`), step('All letters', r`$7\to35,\quad4\to9,\quad11\to44,\quad11\to44,\quad14\to49$`)],
      mistakes: ["Using Bob's public key. That gives secrecy, not authentication."],
      transfer: 'Bob checks each number with $S^{17}\\bmod77$.',
    }),
    quoted('s7-both', 'rsa', 'ch7:54', "Alice's keys: public (17, 77); private (53, 77). Bob's keys: public (37, 77); private (13, 77). Compute what Alice sends, one number per letter.", "Alice first uses her own private key, then Bob's public key.", [
      part('Alice wants to send Bob message HELLO both enciphered and authenticated (integrity-checked)', ...letters('b', [7, 37, 44, 44, 14])),
    ], {
      formula: r`$(M^{53}\bmod77)^{37}\bmod77$`,
      steps: [step("Alice's private key", r`$7,4,11,11,14\to35,9,44,44,49$`), step("Bob's public key", r`$35^{37}\equiv7$, $9^{37}\equiv37$, $44^{37}\equiv44$ and $49^{37}\equiv14\pmod{77}$`)],
      mistakes: ["Using Alice's public key in the second step. Then Bob could not decrypt."],
      transfer: "Bob undoes the steps in reverse: first his private key 13, then Alice's public key 17.",
    }),
    quoted('s7-equal', 'smc', 'ch7:58', "Alice has a number $a$ and Bob has a number $b$. Each has an own key pair. They want to know whether $a=b$ without showing the numbers. Describe the lecture's protocol and say what the encryption must satisfy.", 'What happens if both encrypt both numbers?', [
      say('Finding if two numbers are equal', 'Protocol', r`Alice encrypts $a$ with $PK_a$, and Bob encrypts $b$ with $PK_b$. They exchange the results, and each encrypts the received value with their own key. Then they compare: if $PK_a(PK_b(b))=PK_b(PK_a(a))$, then $a=b$.

The encryption must be commutative, so that the order of the keys does not matter, and deterministic, so that equal numbers give equal results. The public keys must also stay hidden from the other party. Otherwise small numbers could be guessed and tested.`, [['Each encrypts their own number and they exchange the results', 1], ['Each encrypts the received value again', 1], ['Compares the doubly encrypted values', 1], ['Says that the encryption must commute', 1]]),
    ], { note: 'The slide writes the test as $PK_a(PK_b(a))=PK_b(PK_a(b))$. For commuting encryption both forms test the same thing.' }),
  ],
};

export const chapter8: Exam = {
  id: 'ch8',
  kind: 'slides',
  number: 'Chapter 8',
  title: 'Public-key cryptography',
  blurb: 'Questions and worked examples from the slides: sending keys, gcd and mod, discrete logarithms, the Diffie–Hellman example, totients, the RSA proof and RSA security.',
  minutes: 45,
  questions: [
    quoted('s8-key', 'symAsym', 'ch8:2-4', r`Alice encrypts with $c=E(m,k)$ and Bob decrypts with $D(c,k)$. Eve listens on the network.`, 'What can Eve do with everything that is sent in the open?', [
      say('Can Bob send Alice the secret key over the net?', 'Sending the secret key', 'Of course not. Eve would read $k$ as well, and then she could decrypt $c$.', [['Answers no, because Eve could decrypt $c$', 1]]),
      say('What if Bob could send Alice a "crippled key" useful only for encryption but no help for decryption', 'The "crippled key"', r`That is the idea of public-key cryptography. Bob chooses two keys: a public key $e$ for encrypting and a secret key $d$ for decrypting. He sends $e$ in the open. Alice sends $c=E(m,e)$, and only Bob can compute $D(c,d)$. Eve may know $e$, because it does not help her to decrypt.`, [['Identifies it as a public key', 1], ['Says that Bob keeps a different key for decryption', 1], ['Says that Eve may know the public key', 1]]),
    ]),
    quoted('s8-numbers', 'numberTheory', 'ch8:12,14', 'These are the number theory examples of the lecture. For the first one, also write the gcd as $100x+36y$, with $x$ from 0 to 8.', r`Run Euclid's algorithm on 100 and 36. A result modulo 3 must be 0, 1 or 2.`, [
      part('$\\gcd(100, 36) =$', int('gcd', 'gcd', 4, 1), int('x', '$x$ from 0 to 8', 4, 1), int('y', '$y$', -11, 1)),
      part('$7 \\bmod 3 =$', int('plus', 'value', 1, 1)),
      part('$-7 \\bmod 3 =$', int('minus', 'value', 2, 1)),
    ], {
      steps: [
        step('Euclid', r`$100=2\cdot36+28$, $36=1\cdot28+8$, $28=3\cdot8+4$, $8=2\cdot4$. The gcd is 4.`),
        step('Go back', r`$4=28-3\cdot8=28-3(36-28)=4\cdot28-3\cdot36=4(100-2\cdot36)-3\cdot36=4\cdot100-11\cdot36$`),
        step('Modulo 3', r`$7=2\cdot3+1$ and $-7=-3\cdot3+2$.`),
      ],
      mistakes: [r`Writing $-7\bmod3=-1$. It is congruent, but the lecture uses the value from 0 to 2.`],
    }),
    quoted('s8-log', 'dh', 'ch8:16-17', 'The lecture compares ordinary logarithms with discrete logarithms.', r`$2^{30}=1073741824$. For the second one, list the powers of 2 modulo 11.`, [
      part('what is the base-2 logarithm of 8589934592?', int('real', 'logarithm', 33, 1)),
      part('$2^? = 9 \\bmod 11$', int('discrete', 'exponent', 6, 2, 10), self('why', 'Why can we not use the "high-low" game here', 'The game works for real numbers because the logarithm grows steadily, so "too large" and "too small" tell us where to look. Powers of 2 modulo 11 go up and down: 2, 4, 8, 5, 10, 9, 7, 3, 6, 1. A value that is too large says nothing about the exponent. No efficient non-quantum algorithm is known.', [['Says that modular powers are not monotonic', 1], ['Says that no efficient algorithm is known', 1]])),
    ], { steps: [step('Real logarithm', r`$2^{33}=8\cdot2^{30}=8589934592$`), step('Discrete logarithm', r`$2^4\equiv5$, $2^5\equiv10$, $2^6\equiv20\equiv9\pmod{11}$`)] }),
    quoted('s8-dh', 'dh', 'ch8:21-22', 'Alice and Bob use Diffie–Hellman with the public constants $p$ and $g$ and the private keys $k_A$ and $k_B$.', r`Compute $K_A=g^{k_A}\bmod p$ first.`, [
      part('Assume $p = 53$ and $g = 17$, $k_A = 5$, $k_B = 7$. What is the Shared key?', int('A', '$K_A$', 40, 1), int('B', '$K_B$', 6, 1), int('shared', 'Shared key', 38, 2)),
    ], {
      formula: r`$K_A=g^{k_A}\bmod p,\quad K_B=g^{k_B}\bmod p,\quad K=K_B^{k_A}=K_A^{k_B}\bmod p$`,
      steps: [
        step('Alice', r`$17^2=289\equiv24$, $17^4\equiv24^2=576\equiv46$, $17^5\equiv46\cdot17=782\equiv40\pmod{53}$`),
        step('Bob', r`$17^7=17^5\cdot17^2\equiv40\cdot24=960\equiv6\pmod{53}$`),
        step('Shared key', r`$6^5=7776\equiv38\pmod{53}$, and $40^7\equiv38\pmod{53}$ as well.`),
      ],
      mistakes: [r`Multiplying the public keys. The shared key is $g^{k_Ak_B}$, not $g^{k_A+k_B}$.`],
    }),
    quoted('s8-phi', 'numberTheory', 'ch8:25', r`$\phi(n)$ is the number of positive integers less than $n$ and coprime to $n$.`, 'For a prime, which smaller numbers share a factor with it?', [
      part('$\\phi(p) = ?$, where $p$ is a prime', expr('prime', 'In terms of $p$', 'p-1', ['p'], 1)),
      part('$\\phi(10) =$', int('ten', 'value', 4, 1)),
      part('$\\phi(21) =$', int('twentyOne', 'value', 12, 1)),
      part('$a=5$, $a^4 = 625 =$', int('euler', 'value modulo 12', 1, 1)),
    ], {
      formula: r`$\phi(pq)=(p-1)(q-1)$ for different primes, and $a^{\phi(n)}\equiv1\pmod n$ if $\gcd(a,n)=1$`,
      steps: [step('Prime', 'All $p-1$ smaller positive numbers are coprime to $p$.'), step('10 and 21', r`$\phi(10)=1\cdot4=4$ (1, 3, 7, 9) and $\phi(21)=2\cdot6=12$.`), step("Euler's theorem", r`$\phi(12)=4$ and $\gcd(5,12)=1$, so $5^4\equiv1\pmod{12}$. Check: $625=52\cdot12+1$.`)],
    }),
    quoted('s8-proof', 'rsa', 'ch8:27-28', r`RSA enciphers with $c=m^e\bmod n$ and deciphers with $c^d\bmod n$, where $ed=k\phi(n)+1$. When $\gcd(m,n)=1$, Euler's theorem shows that deciphering gives $m$.`, r`$n=pq$. Look at the result modulo $p$ and modulo $q$ separately.`, [
      say(r`What if $\gcd(m, n) \ne 1$?`, 'The remaining case', r`It still works. If $m=0$, the result is clearly 0. Otherwise assume $\gcd(m,n)=p$.

Modulo $p$: $m\equiv0$, so $m^{ed}\equiv0\equiv m$.

Modulo $q$: $q$ does not divide $m$, so $m^{q-1}\equiv1$. Since $\phi(n)=(p-1)(q-1)$, also $m^{k\phi(n)}\equiv1$, and $m^{ed}=m^{k\phi(n)}\cdot m\equiv m$.

$p$ and $q$ are different primes, so the Chinese Remainder Theorem gives $m^{ed}\equiv m\pmod{pq}$.`, [[r`Assumes $\gcd(m,n)=p$ and shows the result modulo $p$`, 2], ["Shows the result modulo $q$ with Euler's theorem", 2], ['Combines both with the Chinese Remainder Theorem', 1]]),
    ], { mistakes: ["Applying Euler's theorem modulo $n$. It needs $\\gcd(m,n)=1$."], difficulty: 3 }),
    quoted('s8-charlie', 'rsa', 'ch8:29', 'This is the question about RSA security in the lecture.', 'What would give Charlie the private key?', [
      say(r`Assume Charlie knows $e$, $n$, and receives $c = m^e \bmod n$, how to find $m$?`, 'Recovering m', r`The best known way is to factor $n$. With $p$ and $q$, Charlie computes $\phi(n)=(p-1)(q-1)$, then $d=e^{-1}\bmod\phi(n)$, and finally $m=c^d\bmod n$.

For large $n$ this is not feasible. No polynomial-time method for factoring large integers is known, although nobody has proved that none exists. The lecture recommends 1500 to 2000 bits.`, [['Factors $n$ into $p$ and $q$', 1], [r`Computes $\phi(n)$ and then $d$`, 2], [r`Computes $m=c^d\bmod n$`, 1], ['Says that factoring a large $n$ is infeasible with known methods', 1]]),
    ], { transfer: '"Break The RSA" in Assignment 3 asks for exactly these steps with small numbers.' }),
    quoted('s8-hello', 'rsa', 'ch8:30-31', r`Take $p=7$, $q=11$, so $n=77$ and $\phi(n)=60$. Find the private key and decrypt the message, one number per letter.`, r`Find $d$ with $17d\equiv1\pmod{60}$.`, [
      part('Alice chooses $e = 17$, making $d =$', int('d', '$d$', 53, 2, 60)),
      part('Alice receives 28 16 44 44 42', ...[7, 4, 11, 11, 14].map((m, i) => int(`m${i}`, `Letter ${i + 1}`, m, 1)), text('word', 'The word, with A = 0', 'HELLO', 1)),
    ], {
      formula: r`$ed\equiv1\pmod{\phi(n)}$ and $m=c^d\bmod n$`,
      steps: [step('Private key', r`$17\cdot53=901=15\cdot60+1$, so $d=53$.`), step('Decrypt', r`$28^{53}\equiv7,\quad16^{53}\equiv4,\quad44^{53}\equiv11,\quad42^{53}\equiv14\pmod{77}$`), step('Letters', '7 = H, 4 = E, 11 = L, 11 = L, 14 = O')],
      mistakes: ['Computing $d$ modulo $n$ instead of modulo $\\phi(n)$.', 'Starting with A = 1. This example uses A = 0.'],
    }),
  ],
};

export const chapter9: Exam = {
  id: 'ch9',
  kind: 'slides',
  number: 'Chapter 9',
  title: 'Secure multiparty computation',
  blurb: 'Questions asked on the slides, including every "why?" in the garbled circuit protocol, the real/ideal paradigm and the simulation example.',
  minutes: 50,
  questions: [
    quoted('s9-better', 'smc', 'ch9:11', 'Private dating, auctions and similar problems can all be solved by an external trusted third party. Trusting a third party is a very strong assumption.', 'What would an ideal replacement for the bartender look like?', [
      say('Can we do better?', 'Answer', 'Yes. With secure multiparty computation, the parties run a protocol among themselves. It gives the same security guarantees as the trusted party, without using any trusted party: everyone gets the correct output and learns nothing else.', [['Removes the trusted party', 1], ['Keeps the same security guarantees', 1]]),
    ]),
    quoted('s9-cover', 'smc', 'ch9:17', 'Security can be defined by a list of required properties, such as correctness, privacy and independence of inputs.', 'What does the second option on the slide compare the protocol with?', [
      say('How do we know if all concerns are covered?', 'Answer', 'With a list, we do not know. Something may be missing, and complex tasks are hard to analyze this way. The real/ideal paradigm avoids the list. A protocol is secure if whatever an adversary can achieve by attacking the real protocol can also be achieved by attacking an ideal computation with a trusted party. This is formalized with a simulator.', [['Says that a list can be incomplete', 1], ['Explains the comparison with an ideal computation', 2]]),
    ]),
    quoted('s9-ideal', 'smc', 'ch9:28-29', 'In the ideal model, a trusted third party receives the inputs, computes $f$ and returns the results. In the real world, the parties run a protocol.', 'One requirement is about honest parties, and one is about corrupt parties.', [
      say('How do we argue that the real protocol "emulates" the ideal protocol?', 'Emulating the ideal protocol', '**Correctness:** all honest parties receive the correct result of $f$, as a trusted third party would compute it. **Security:** corrupt parties learn no more from the protocol than they would learn in the ideal model.', [['Correctness for honest parties', 1], ['Corrupt parties learn no more than in the ideal model', 1]]),
      say('What does corrupt party learn in the ideal model?', 'Ideal-world view', 'Only its own input and the result of evaluating $f$.', [['Its own input', 0.5], ['The result of $f$', 0.5]]),
      say('How to argue that real protocol does not leak more useful information than ideal-world view?', 'Argument', 'With a simulator. It gets only the ideal-world view and must efficiently produce messages that are indistinguishable from the real-world view, which is the record of messages sent and received. If that is possible, the real messages contain nothing that the party could not have computed alone.', [['The simulator gets only the input and output of the corrupt party', 1], ['It produces a view that is indistinguishable from the real one', 1], ['Concludes that the real messages add no useful information', 1]]),
    ]),
    quoted('s9-sim', 'smc', 'ch9:31-34', r`The functionality $f$ gives Alice a random bit, and Bob gets nothing. The proposed protocol is: Alice draws $b'$ randomly, sends $b'$ to Bob and outputs $y_A=b'$. Bob outputs nothing.`, "Compare Bob's view with Alice's output.", [
      part('Intuitively, does this protocol securely implement the desired functionality $f$?',
        pick('secure', 'Answer', yesNo, 'No', 1),
        self('why', 'Reason', r`Bob sees $b'$, which is Alice's output. In the ideal world he learns nothing about it. Formally, the simulator for Bob gets no input and no output, so it can only guess a random bit. In the real world, the pair (Bob's view, Alice's output) is always $(b',b')$. In the ideal world, the two bits are equal only half of the time. The distributions can be told apart, so no simulator works.`, [["Says that Bob learns Alice's output", 1], ["Says that Bob's simulator can only guess the bit", 1], ['Compares the joint distributions: always equal versus equal half of the time', 2]])),
    ], { mistakes: ["Looking only at Bob's view. A single random bit is easy to simulate. The problem appears only together with Alice's output."] }),
    quoted('s9-gate', 'garbled', 'ch9:48-50', r`Alice garbles one AND gate. She made the keys $k_{0x},k_{1x}$ for her input wire, $k_{0y},k_{1y}$ for Bob's wire and $k_{0z},k_{1z}$ for the output. Her bit is $b'$ and Bob's bit is $b$.`, 'A key is just a random string. Only Alice knows which bit it stands for.', [
      say("Learns $K_{b'x}$ where $b'$ is Alice's input bit, but not $b'$ (why?)", "Alice's bit stays hidden", 'Both keys of the wire are random strings that look the same. Bob receives only one of them and does not know which bit it was chosen for. The rows of the garbled table are also in random order.', [['Keys are random and do not show their bit', 1]]),
      say('What does Alice learn?', 'What Alice learns from this step', "Nothing. Oblivious transfer hides Bob's choice $b$ from Alice, and Bob gets only the one key $k_{by}$.", [["Nothing about Bob's bit", 1]]),
      part("Suppose $b'=0$, $b=1$", pick('key', 'Output key that Bob learns', ['$k_{0z}$', '$k_{1z}$', 'Both keys', 'Neither key'], '$k_{0z}$', 1)),
      say('Bob does not learn if this key corresponds to 0 or 1. Why is this important?', 'Why Bob must not know whether the key means 0 or 1', "The output of one gate is usually an intermediate value of a larger circuit. If Bob knew its bit, he could learn about Alice's input. For example, with $b=1$ the output of the AND gate equals Alice's bit.", [['The wire may be an intermediate value', 1], ["Its bit could reveal Alice's input", 1]]),
    ], { steps: [step('The only row Bob can open', r`He has $k_{0x}$ and $k_{1y}$, which open $E_{k_{0x}}(E_{k_{1y}}(k_{0z}))$. This matches $0\wedge1=0$.`)] }),
    quoted('s9-circuit', 'garbled', 'ch9:51', 'Bob evaluates the whole garbled circuit gate by gate. At the end, he tells Alice the key of the final output wire, and she tells him whether it corresponds to 0 or 1.', 'Who knows the keys, and who knows their meaning?', [
      say('Therefore, Bob does not learn intermediate values (why?)', 'Bob', 'For each wire, Bob learns only one key, and he does not know whether it corresponds to 0 or 1. Only Alice knows the meaning of the keys.', [['One key per wire', 1], ['Its meaning is known only to Alice', 1]]),
      say('Bob does not tell her intermediate wire keys (why?)', 'Alice', "Alice made all keys, so she knows which bit each one stands for. She would learn the intermediate values, and from them she could learn about Bob's input. She should learn only the final output.", [['Alice could translate the keys into bits', 1], ["That could reveal Bob's input", 1]]),
    ]),
    quoted('s9-cost', 'garbled', 'ch9:52', "This is the cost of Yao's protocol in the lecture.", 'How many rows does one garbled table have?', [
      part('If $m$ gates in the circuit and $n$ inputs, then need', expr('enc', 'encryptions', '4*m', ['m'], 1), expr('ot', 'oblivious transfers', 'n', ['n'], 1)),
    ], { steps: [step('Encryptions', r`Each two-input gate has 4 rows, so $4m$.`), step('Oblivious transfers', 'One per input, so $n$. They can be done in parallel, and the number of rounds is constant.')], note: "Strictly, only Bob's input bits need OT, because Alice sends the keys for her own bits directly. The slide counts $n$ for all inputs." }),
    quoted('s9-compare', 'garbled', 'ch9:53', r`Write a Boolean circuit that tells whether $X$ is larger than $Y$.`, 'Compare the high bits first. The low bits matter only when the high bits are equal.', [
      say('$X > Y$ (?) for two-bit inputs $X=x_1x_0$, $Y= y_1y_0$', 'Circuit', r`$X>Y$ if $x_1>y_1$, or if $x_1=y_1$ and $x_0>y_0$. As a circuit:

- high bit larger: $x_1$ AND (NOT $y_1$)
- high bits equal: NOT ($x_1$ XOR $y_1$)
- low bit larger: $x_0$ AND (NOT $y_0$)

Output: (high bit larger) OR ((high bits equal) AND (low bit larger)).`, [['Term for the larger high bit', 1], ['Term for equal high bits', 1], ['Term for the larger low bit', 1], ['Combines them with AND and OR correctly', 1]]),
    ]),
    quoted('s9-active', 'garbled', 'ch9:54', 'In Secure Function Evaluation (SFE), Alice builds and encrypts the circuit, and Bob evaluates the encrypted circuit.', 'Think about one way to cheat for each party.', [
      say('What can an active adversary accomplish?', 'Attacks and defense', "**Alice** can encrypt a different circuit, for example one that outputs Bob's input. **Bob** can report a different output. Cut-and-choose helps against Alice: she prepares $m$ circuits, Bob picks one to execute, and Alice reveals the secrets of all others so that he can check them. With several evaluated circuits, Bob's inputs must be the same in all of them.", [['Alice: a different circuit', 1], ['Bob: a different output', 1], ['Describes cut-and-choose', 2]]),
    ]),
  ],
};
