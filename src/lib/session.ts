import type { Answer, Attempt, Exam, ItemRef, Mode, Question, QuestionType, Session, TopicId } from '../types';
import { resolveItem } from '../content';
import { families } from '../content/families';
import { gradeQuestion, isComplete, roundPoints, type QuestionResult } from './grading';
import { makeRng, newSeed } from './rng';

const newId = (): string => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

export function createSession(title: string, items: ItemRef[], mode: Mode, limitMinutes: number | null, examId?: string): Session {
  return {
    id: newId(), examId, title, mode, items, answers: {}, flags: [], current: 0,
    startedAt: new Date().toISOString(), elapsedMs: 0, limitMs: limitMinutes ? limitMinutes * 60000 : null,
  };
}

export const examName = ({ number, title }: Exam): string => (title.startsWith(number) ? title : `${number}: ${title}`);

export const startExam = (exam: Exam, mode: Mode, limitMinutes: number | null): Session =>
  createSession(examName(exam), exam.questions.map(q => ({ qid: q.id })), mode, limitMinutes, exam.id);

export const finishSession = (session: Session): Attempt => ({ ...session, finishedAt: new Date().toISOString() });

export const withAnswer = (session: Session, index: number, patch: Partial<Answer>): Session =>
  ({ ...session, answers: { ...session.answers, [index]: { ...session.answers[index], ...patch } } });

// The first check is what counts in practice mode; later tries are for learning
export function submitAnswer(session: Session, index: number): Session {
  const answer = session.answers[index] ?? {};
  const { autoEarned } = gradeQuestion(resolveItem(session.items[index]), answer);
  return withAnswer(session, index, { submitted: true, firstAuto: answer.firstAuto ?? autoEarned });
}

// Written work stays in place for correction, while a TF or MC choice is cleared
export function retryAnswer(session: Session, index: number): Session {
  const isWritten = resolveItem(session.items[index]).type === 'written';
  return withAnswer(session, index, isWritten ? { submitted: false } : { submitted: false, value: undefined });
}

export type Progress = 'blank' | 'partial' | 'complete';

export function progressOf(session: Session, index: number): Progress {
  const question = resolveItem(session.items[index]);
  const answer = session.answers[index];
  if (isComplete(question, answer)) return 'complete';
  return gradeQuestion(question, answer).answered ? 'partial' : 'blank';
}

export type Outcome = 'correct' | 'partial' | 'incorrect' | 'unanswered' | 'pending';

export interface ScoredItem {
  index: number;
  item: ItemRef;
  question: Question;
  answer: Answer;
  result: QuestionResult;
  auto: number;
  earned: number;
  outcome: Outcome;
}

export function scoreItem(session: Session, index: number): ScoredItem {
  const item = session.items[index];
  const question = resolveItem(item);
  const answer = session.answers[index] ?? {};
  const result = gradeQuestion(question, answer);
  const auto = answer.firstAuto ?? result.autoEarned;
  const earned = roundPoints(auto + result.selfEarned);
  const answered = result.answered || answer.firstAuto !== undefined;
  const outcome: Outcome = !answered ? 'unanswered'
    : earned >= question.points ? 'correct'
      : auto >= result.autoMax && result.selfPending > 0 ? 'pending'
        : earned > 0 ? 'partial' : 'incorrect';
  return { index, item, question, answer, result, auto, earned, outcome };
}

export interface Tally { earned: number; max: number; count: number }
export interface SessionScore {
  items: ScoredItem[];
  earned: number;
  max: number;
  percent: number;
  autoEarned: number;
  autoMax: number;
  selfEarned: number;
  selfMax: number;
  selfPending: number;
  byType: Partial<Record<QuestionType, Tally>>;
  byTopic: Partial<Record<TopicId, Tally>>;
  outcomes: Record<Outcome, number>;
}

export function addTally<K extends string>(tallies: Partial<Record<K, Tally>>, key: K, earned: number, max: number): void {
  const old = tallies[key] ?? { earned: 0, max: 0, count: 0 };
  tallies[key] = { earned: roundPoints(old.earned + earned), max: roundPoints(old.max + max), count: old.count + 1 };
}

export const percentOf = (earned: number, max: number): number => (max > 0 ? Math.round((earned / max) * 1000) / 10 : 0);

export function scoreSession(session: Session): SessionScore {
  const items = session.items.map((_, i) => scoreItem(session, i));
  const total = (pick: (item: ScoredItem) => number) => roundPoints(items.reduce((sum, item) => sum + pick(item), 0));
  const byType: SessionScore['byType'] = {};
  const byTopic: SessionScore['byTopic'] = {};
  const outcomes: Record<Outcome, number> = { correct: 0, partial: 0, incorrect: 0, unanswered: 0, pending: 0 };
  for (const { question, earned, outcome } of items) {
    addTally(byType, question.type, earned, question.points);
    addTally(byTopic, question.topic, earned, question.points);
    outcomes[outcome]++;
  }
  const earned = total(i => i.earned);
  const max = total(i => i.question.points);
  return {
    items, earned, max, percent: percentOf(earned, max), byType, byTopic, outcomes,
    autoEarned: total(i => i.auto), autoMax: total(i => i.result.autoMax),
    selfEarned: total(i => i.result.selfEarned), selfMax: total(i => i.result.selfMax), selfPending: total(i => i.result.selfPending),
  };
}

// Variations of a missed question report back to the original through origin
export const itemKey = (item: ItemRef): string => ('qid' in item ? item.qid : item.origin ?? `family:${item.family}`);

const familyOf = (item: ItemRef): string | undefined => {
  if ('family' in item) return item.family;
  const question = resolveItem(item);
  return question.type === 'written' ? question.family : undefined;
};

// New numbers when the question has a family, otherwise the same question again
export function freshVersion(item: ItemRef): ItemRef {
  const family = familyOf(item);
  return family ? { family, seed: newSeed(), origin: itemKey(item) } : item;
}

export const isMissed = (scored: ScoredItem): boolean => ['partial', 'incorrect', 'unanswered'].includes(scored.outcome);

export interface DrillOptions { topics: TopicId[]; types: QuestionType[]; count: number; pool: Question[]; familyIds?: string[] }

// Spreads the session evenly over the chosen question types, then mixes the order
export function buildDrill({ topics, types, count, pool, familyIds }: DrillOptions, seed = newSeed()): ItemRef[] {
  const rng = makeRng(seed);
  const matching = rng.shuffle(pool.filter(q => topics.includes(q.topic) && types.includes(q.type)));
  const usable = rng.shuffle(families.filter(f => topics.includes(f.topic) && (!familyIds || familyIds.includes(f.id))));
  const queues = new Map(types.map(type => [type, matching.filter(q => q.type === type).map((q): ItemRef => ({ qid: q.id }))]));
  if (types.includes('written') && usable.length) {
    const fixed = queues.get('written')!;
    const generated = Array.from({ length: count }, (_, i): ItemRef => ({ family: usable[i % usable.length].id, seed: rng.int(1, 2 ** 31 - 1) }));
    // Alternates so that fixed lecture examples and proofs appear next to new variations
    queues.set('written', generated.flatMap((item, i) => (i % 3 === 2 && fixed[(i - 2) / 3] ? [fixed[(i - 2) / 3], item] : [item])));
  }
  const chosen: ItemRef[] = [];
  while (chosen.length < count && [...queues.values()].some(q => q.length)) {
    for (const queue of queues.values()) {
      const next = chosen.length < count ? queue.shift() : undefined;
      if (next) chosen.push(next);
    }
  }
  return rng.shuffle(chosen);
}

export function formatDuration(ms: number): string {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  const [h, m, s] = [Math.floor(seconds / 3600), Math.floor((seconds % 3600) / 60), seconds % 60];
  const two = (x: number) => String(x).padStart(2, '0');
  return h ? `${h}:${two(m)}:${two(s)}` : `${m}:${two(s)}`;
}
