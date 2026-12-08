import type { Exam } from '../../types';
import { mc, r, tf } from '../author';
import { fromFamily } from '../families';
import { garbledChain, garbledCost, otProtocol, simulation } from '../families/mpc';
import { rsaConfAuth } from '../families/rsa';

// The question is quoted from the materials, and the answer choices were added
const quoted = { origin: 'choices' } as const;

export const mock3: Exam = {
  id: 'mock3',
  kind: 'mock',
  number: 'Mock Final 3',
  title: 'Secure Computation Emphasis',
  blurb: 'Mostly Chapter 9: real and ideal worlds, oblivious transfer, garbled circuits and their cost, plus RSA with two services.',
  minutes: 120,
  questions: [
    tf('m3-t1', 'smc', 'ch9:18,25-28', 'In the ideal world, each party learns only its own input and its output.', true, 'The trusted party collects the inputs, computes $f$ and returns the results. Nothing else is revealed.', 'What messages does the trusted party send back?'),
    tf('m3-t2', 'smc', 'ch9:27', 'A malicious adversary must follow the protocol but may analyze all the messages afterward.', false, 'That describes a semi-honest adversary. A malicious one may lie about inputs, send wrong messages or quit.', 'Which adversary model is also called honest-but-curious?', 'A malicious adversary **may deviate from the protocol in any way**.'),
    tf('m3-t3', 'garbled', 'ch9:50-51', 'While evaluating a garbled circuit, Bob learns the 0/1 value on every internal wire.', false, 'Bob gets one random label per wire. He does not know which bit the label stands for.', 'What does Bob hold for each internal wire?', 'While evaluating a garbled circuit, Bob learns **one random label** per internal wire, but not its 0/1 value.'),
    tf('m3-t4', 'garbled', 'ch9:52', "The number of communication rounds in Yao's protocol grows with the depth of the circuit.", false, 'Yao’s protocol has a constant number of rounds. The tables are sent together and the OTs run in parallel.', 'Does Bob need new messages from Alice after each gate?', "The number of communication rounds in Yao's protocol is **constant**."),
    tf('m3-t5', 'ot', 'ch9:38-39', 'In the semi-honest OT protocol, the receiver sends two public keys but knows the secret key for only one of them.', true, 'The other public key is produced by oblivious key generation, so the receiver cannot decrypt the message it did not choose.', 'How many ciphertexts should the receiver be able to decrypt?'),
    tf('m3-t6', 'smc', 'ch9:14-15,28', 'A secure MPC protocol guarantees that the output reveals nothing about the inputs.', false, 'It guarantees that nothing **beyond** the output is revealed. The output can carry information. If two people compute a sum, each can find the other number.', 'Two people securely compute the sum of their salaries. What can each of them work out?', 'A secure MPC protocol guarantees that **nothing beyond the output** is revealed about the inputs.'),
    tf('m3-t7', 'symAsym', 'ch8:18,24,29', 'RSA and Diffie–Hellman are based on different hard problems.', true, 'RSA is based on factoring and Diffie–Hellman on discrete logarithms.', 'Name the hard problem behind each one.'),
    tf('m3-t8', 'hashAuth', 'ch7:35,40', 'A secure hash function and a MAC both require a secret key.', false, 'A hash function is public and has no key. A MAC is a keyed hash.', 'Can you compute SHA-256 of a file without a secret?', 'A MAC requires a secret key, but a hash function **does not**.'),
    tf('m3-t9', 'symAsym', 'ch7:54-55', "Applying Alice's private key and then Bob's public key to a message provides both authentication and confidentiality.", true, "Only Alice could apply her private key, and only Bob can remove the layer made with his public key.", 'What does each key contribute?'),
    tf('m3-t10', 'ciphers', 'ch7:23', 'A 56-bit key is considered too large for exhaustive search.', false, 'The lecture describes 56-bit keys (DES) as doable, though expensive. 128 bits is described as awfully difficult.', 'Which standard used a 56-bit key, and why was it replaced?', 'A 56-bit key **can be found** by exhaustive search. 128 bits is considered out of reach.'),
    tf('m3-t11', 'dpml', 'ch6:17', "A trained model can leak whether a person's record was in the training data.", true, 'This is membership inference, one of the two leakage examples in the lecture. The other is data reconstruction.', 'Recall the attack that asks "was this person in the data?"'),
    tf('m3-t12', 'anon', 'ch2:45,56', 'If every equivalence class has at least $l$ distinct sensitive values, the table is also $l$-anonymous.', true, 'A class with $l$ distinct sensitive values must contain at least $l$ records.', 'How many rows are needed to hold $l$ different values?'),

    mc('m3-m1', 'smc', 'ch9:29-30', 'How to argue that real protocol does not leak more useful information than ideal-world view?', 'What is a simulator allowed to see?', [
      ["Simulate the party's real-world view, using only that party's input and output", 'Correct. If the simulation is indistinguishable from the real view, the real messages reveal nothing more than the ideal world does.'],
      ["Compute the other party's private input from the messages", 'If this were possible, the protocol would not protect privacy.'],
      ['Show that the protocol is as fast as a trusted party', 'Speed says nothing about what the messages reveal.'],
      ["Simulate the real-world view, using both parties' inputs", 'With both inputs the task is trivial and proves nothing about privacy.'],
    ], quoted),
    mc('m3-m2', 'garbled', 'ch9:46-50', 'An AND gate is garbled. Alice has $x=1$ and Bob has $y=0$. Which row can Bob decrypt?', 'Which two input labels does Bob hold?', [
      [r`$E_{k^1_x}(E_{k^0_y}(k^0_z))$`, r`Correct. Bob holds $k^1_x$ and $k^0_y$, and $1\wedge0=0$.`],
      [r`$E_{k^1_x}(E_{k^0_y}(k^1_z))$`, 'The input labels match, but the output is wrong. This row would belong to a different gate.'],
      [r`$E_{k^0_x}(E_{k^1_y}(k^0_z))$`, 'This row needs $k^0_x$ and $k^1_y$. Bob has neither.'],
      [r`$E_{k^1_x}(E_{k^1_y}(k^1_z))$`, 'This row needs $k^1_y$, but Bob chose 0 in the OT.'],
    ]),
    mc('m3-m3', 'smc', 'ch9:14-15', 'In a sealed-bid auction, a bidder should not be able to bid exactly one dollar more than the highest honest bid. Which requirement is this?', 'One input should not be chosen as a function of another.', [
      ['Independence of inputs', "Correct. A party must not choose its input based on other parties' inputs."],
      ['Correctness', 'Correctness says the right winner is computed. The copied bid would win "correctly".'],
      ['Privacy', 'The attacker might raise an encrypted bid without learning its value, so privacy alone does not prevent this.'],
      ['Constant rounds', 'This is an efficiency property, not a security requirement.'],
    ]),
    mc('m3-m4', 'garbled', 'ch9:52', "A circuit has $40$ two-input gates and $12$ inputs. What is its cost in the lecture's model?", r`The model is $4m$ encryptions and $n$ OTs.`, [
      ['160 encryptions and 12 OTs', r`Correct. $4\cdot40=160$, with one OT per input.`],
      ['40 encryptions and 12 OTs', 'Each gate has four rows, so it needs four encryptions.'],
      ['160 encryptions and 40 OTs', 'OTs are counted per input, not per gate.'],
      ['48 encryptions and 160 OTs', 'This multiplies the number of inputs by 4. The factor 4 belongs to the gates.'],
    ], { note: "This is the lecture's simple count. If the garbler sends her own labels directly, only the evaluator's inputs need OT." }),
    mc('m3-m5', 'smc', 'ch9:31-34', "The functionality $f$ gives Alice a random bit and gives Bob nothing. In the proposed protocol, Alice draws $b'$ randomly, sends $b'$ to Bob and outputs $b'$. Intuitively, does this protocol securely implement the desired functionality $f$?", "Compare Bob's view with Alice's output.", [
      ["No. Bob's view contains Alice's output, which a simulator cannot reproduce", "Correct. In the ideal world the simulator knows nothing about Alice's bit."],
      ["No. Alice's output is not uniformly random", "It is uniform, so the protocol is correct. The problem is what Bob sees."],
      ['Yes. Bob outputs nothing, so he learns nothing', "Bob learns from the messages he receives, and he receives $b'$."],
      ["Yes. Alice's output has the right distribution, and that is enough", 'That shows correctness only. Security also limits what Bob learns.'],
    ], quoted),
    mc('m3-m6', 'symAsym', 'ch8:2', 'Alice sends Bob $c=E(m,k)$, and Bob decrypts with the same key $k$. Can Bob send Alice the secret key over the net?', 'Eve sees everything that is sent.', [
      ['No. Eve would read $k$ and could decrypt $c$', 'Correct. This is the key distribution problem of symmetric cryptography.'],
      ['Yes. Eve does not know the algorithm $D$', 'The algorithms are assumed to be public. Only the key is secret.'],
      ['Yes, if the key is longer than the message', 'Eve reads a long key as easily as a short one.'],
      ['No. Only Alice is allowed to choose the key', 'It does not matter who chooses it. Sending it in the open is the problem.'],
    ], quoted),
    mc('m3-m7', 'hashAuth', 'ch7:38;ch8:9', 'Why does Alice usually sign $h(P)$ instead of the whole message $P$?', 'Compare the lengths, and the speed of public-key operations.', [
      ['The hash is short, so the slow public-key operation is applied to less data', 'Correct. The lecture lists this as "faster digital signatures".'],
      ['The hash hides $P$ from Bob', 'Bob needs $P$ to check the signature, so it is sent along with it.'],
      ['The hash can be decrypted to recover $P$', 'A hash cannot be reversed.'],
      ['Signing $h(P)$ does not need a private key', 'A signature always needs the private key. Otherwise anyone could produce it.'],
    ]),
    mc('m3-m8', 'ot', 'ch9:38-41', 'Why must the encryption in the semi-honest OT protocol be randomized (CPA-secure)?', 'The receiver knows both public keys, and the messages are single bits.', [
      ['Otherwise the receiver could encrypt 0 and 1 under the other key and compare', 'Correct. With deterministic encryption, two trial encryptions reveal the bit that was not chosen.'],
      ['Otherwise the sender could not encrypt two messages', 'Deterministic encryption can encrypt two messages. The problem is privacy.'],
      ['Otherwise the receiver could not decrypt the chosen message', 'Decryption of the chosen message works in both cases.'],
      ["Otherwise the sender would learn the receiver's secret key", "The sender never sees the secret key or anything computed from the ciphertexts."],
    ]),
    mc('m3-m9', 'symAsym', 'ch8:9-10', 'Which description fits a trapdoor one-way function?', 'Consider the easy direction, the hard direction and the exception.', [
      ['Easy to compute, and hard to invert without a secret', 'Correct. In public-key encryption the private key is the trapdoor.'],
      ['Hard to compute, and easy to invert', 'This is backward. Encryption must be easy for everyone.'],
      ['Easy to compute, and impossible to invert for anyone', 'Then the owner could not decrypt either.'],
      ['Easy to compute and easy to invert for everyone', 'This gives no security.'],
    ]),
    mc('m3-m10', 'anon', 'ch3:8-9,21-25', 'Before a social network is released, an attacker creates fake accounts and links them to chosen victims. What kind of attack is this?', 'Does the attacker change the graph?', [
      ['An active attack', 'Correct. The attacker plants a recognizable structure before the release and looks for it afterward.'],
      ['A passive attack', 'A passive attacker uses only existing knowledge, such as node degrees, and does not change the graph.'],
      ['A homogeneity attack', 'This uses identical sensitive values in an equivalence class of a table.'],
      ['An unsorted matching attack', 'This uses the row order of released tables.'],
    ]),

    fromFamily('m3-w1', otProtocol, { c: 1, b0: 27, b1: 64 }, 'view'),
    fromFamily('m3-w2', garbledChain, { g1: 'OR', g2: 'AND', a: 0, b: 1, c: 1 }),
    fromFamily('m3-w3', simulation, { bits: 2 }),
    fromFamily('m3-w4', garbledCost, { m: 30, aliceBits: 8, bobBits: 5, copies: 6 }, 'rounds'),
    fromFamily('m3-w5', rsaConfAuth, { p: 5, q: 11, eA: 3, eB: 7, M: 2 }),
  ],
};
