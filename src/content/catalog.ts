import type { AreaId, DocId, QuestionType, SourceRef, TopicId } from '../types';

export const areas: Record<AreaId, { name: string; target: number }> = {
  crypto: { name: 'Cryptography (Ch. 7–8)', target: 45 },
  mpc: { name: 'Secure computation (Ch. 9)', target: 25 },
  dpml: { name: 'Private ML (Ch. 6)', target: 15 },
  dp: { name: 'Differential privacy (Ch. 4–5)', target: 10 },
  anon: { name: 'Anonymization (Ch. 2–3)', target: 5 },
};

export const topics: Record<TopicId, { name: string; area: AreaId }> = {
  rsa: { name: 'RSA', area: 'crypto' },
  numberTheory: { name: 'Modular arithmetic and number theory', area: 'crypto' },
  dh: { name: 'Diffie–Hellman', area: 'crypto' },
  symAsym: { name: 'Symmetric and asymmetric cryptography', area: 'crypto' },
  ciphers: { name: 'Classical ciphers, one-time pad, block ciphers', area: 'crypto' },
  hashAuth: { name: 'Hashes and authentication', area: 'crypto' },
  ot: { name: 'Oblivious transfer', area: 'mpc' },
  garbled: { name: 'Garbled circuits', area: 'mpc' },
  smc: { name: 'Secure multiparty computation', area: 'mpc' },
  dpml: { name: 'Differentially private machine learning', area: 'dpml' },
  dpMech: { name: 'Differential privacy mechanisms', area: 'dp' },
  dpComp: { name: 'DP composition', area: 'dp' },
  ldp: { name: 'Local differential privacy', area: 'dp' },
  anon: { name: 'Data and graph anonymization', area: 'anon' },
};

export const typeNames: Record<QuestionType, string> = { tf: 'True or false', mc: 'Multiple choice', written: 'Written problem' };

export const topicIds = Object.keys(topics) as TopicId[];

export const docs: Record<DocId, { name: string; pages: number }> = {
  a1: { name: 'Assignment 1', pages: 2 },
  a2: { name: 'Assignment 2', pages: 2 },
  a3: { name: 'Assignment 3', pages: 3 },
  ch2: { name: 'Chapter 2, Data Anonymization', pages: 69 },
  ch3: { name: 'Chapter 3, Graph Anonymization', pages: 56 },
  ch4: { name: 'Chapter 4, Differential Privacy I', pages: 57 },
  ch5: { name: 'Chapter 5, Differential Privacy II', pages: 50 },
  ch6: { name: 'Chapter 6, Private Machine Learning', pages: 84 },
  ch7: { name: 'Chapter 7, Basic Cryptography', pages: 59 },
  ch8: { name: 'Chapter 8, Public-Key Cryptography', pages: 32 },
  ch9: { name: 'Chapter 9, Secure Multiparty Computation', pages: 63 },
};

// Parses compact references such as "ch7:49-51;a3:3" (PDF page numbers, not printed slide numbers)
export function parseRefs(text: string): SourceRef[] {
  return text.split(';').map(chunk => {
    const [doc, spec] = chunk.split(':') as [DocId, string];
    const pages = spec.split(',').flatMap(range => {
      const [from, to = from] = range.split('-').map(Number);
      return Array.from({ length: to - from + 1 }, (_, i) => from + i);
    });
    return { doc, pages };
  });
}

export function formatRef({ doc, pages }: SourceRef): string {
  const runs: string[] = [];
  for (let i = 0; i < pages.length; i++) {
    const start = pages[i];
    while (pages[i + 1] === pages[i] + 1) i++;
    runs.push(start === pages[i] ? `${start}` : `${start}–${pages[i]}`);
  }
  return `${docs[doc].name}, PDF p. ${runs.join(', ')}`;
}
