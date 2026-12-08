import type { Exam, ItemRef, Question } from '../types';
import { concepts } from './bank/concepts';
import { lectureExamples, proofs } from './bank/worked';
import { assignment3 } from './exams/assignment3';
import { mock1 } from './exams/mock1';
import { mock2 } from './exams/mock2';
import { mock3 } from './exams/mock3';
import { mock4 } from './exams/mock4';
import { mock5 } from './exams/mock5';
import { mock6 } from './exams/mock6';
import { variation } from './families';

export const mocks: Exam[] = [mock1, mock2, mock3, mock4, mock5, mock6];
export const exams: Exam[] = [assignment3, ...mocks];
export const bankQuestions: Question[] = [...concepts, ...lectureExamples, ...proofs];

const questionById = new Map<string, Question>([...exams.flatMap(e => e.questions), ...bankQuestions].map(q => [q.id, q]));
const variationCache = new Map<string, Question>();

export const examById = (id: string | undefined): Exam | undefined => exams.find(e => e.id === id);
export const findQuestion = (id: string): Question | undefined => questionById.get(id);

// Throws for unknown references, so callers validate saved data with isKnownItem first
export function resolveItem(item: ItemRef): Question {
  if ('qid' in item) {
    const question = questionById.get(item.qid);
    if (!question) throw new Error(`Unknown question ${item.qid}`);
    return question;
  }
  const key = `${item.family}:${item.seed}`;
  let question = variationCache.get(key);
  if (!question) {
    question = variation(item.family, item.seed);
    variationCache.set(key, question);
  }
  return question;
}

export function isKnownItem(item: ItemRef): boolean {
  try {
    return !!resolveItem(item);
  } catch {
    return false;
  }
}
