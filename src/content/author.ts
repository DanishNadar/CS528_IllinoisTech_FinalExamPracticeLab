import type {
  Choice, ChoiceField, ExprField, IntField, McQuestion, NumField, Origin, Part, RubricItem,
  SelfField, Step, TextField, TfQuestion, TopicId, WrittenQuestion,
} from '../types';
import { defaultTolerance } from '../lib/grading';
import { hashString, makeRng } from '../lib/rng';
import { parseRefs } from './catalog';

export const r = String.raw;

interface Extra { difficulty?: 1 | 2 | 3; points?: number; hint?: string; formula?: string; note?: string; origin?: Origin }

export function tf(
  id: string, topic: TopicId, refs: string, prompt: string, answer: boolean, why: string, hint: string,
  corrected?: string, extra: Extra = {},
): TfQuestion {
  return { type: 'tf', id, topic, refs: parseRefs(refs), prompt, answer, why, hint, corrected, difficulty: 1, points: 1, ...extra };
}

// The first option is the correct one; display order is a fixed shuffle derived from the id
export function mc(
  id: string, topic: TopicId, refs: string, prompt: string, hint: string,
  options: [text: string, why: string][], extra: Extra & { keepOrder?: number } = {},
): McQuestion {
  const { keepOrder, ...rest } = extra;
  const correctIndex = keepOrder ?? 0;
  const order = options.map((option, i) => ({ option, correct: i === correctIndex }));
  const arranged = keepOrder === undefined ? makeRng(hashString(id)).shuffle(order) : order;
  const choices: Choice[] = arranged.map(({ option: [text, why] }, i) => ({ id: 'ABCD'[i], text, why }));
  const answer = choices[arranged.findIndex(a => a.correct)].id;
  return { type: 'mc', id, topic, refs: parseRefs(refs), prompt, choices, answer, hint, difficulty: 2, points: 2, ...rest };
}

export const int = (key: string, label: string, answer: number, points: number, mod?: number): IntField =>
  ({ kind: 'int', key, label, answer, points, mod });
export const num = (key: string, label: string, answer: number, points: number, tol = defaultTolerance): NumField =>
  ({ kind: 'num', key, label, answer, points, tol });
export const expr = (key: string, label: string, answer: string, vars: string[], points: number): ExprField =>
  ({ kind: 'expr', key, label, answer, vars, points });
export const pick = (key: string, label: string, options: string[], answer: string, points: number): ChoiceField =>
  ({ kind: 'choice', key, label, options, answer, points });
export const text = (key: string, label: string, answer: string, points: number): TextField =>
  ({ kind: 'text', key, label, answer, points });
export const self = (key: string, label: string, model: string, rubric: [string, number][]): SelfField => {
  const items: RubricItem[] = rubric.map(([t, points]) => ({ text: t, points }));
  return { kind: 'self', key, label, model, rubric: items, points: items.reduce((sum, i) => sum + i.points, 0) };
};
export const part = (prompt: string, ...fields: Part['fields']): Part => ({ prompt, fields });
export const step = (title: string, body: string): Step => ({ title, body });

export interface WrittenBody {
  prompt: string;
  parts: Part[];
  steps: Step[];
  hint: string;
  formula: string;
  mistakes: string[];
  transfer: string;
  note?: string;
  difficulty?: 1 | 2 | 3;
}

export const totalPoints = (parts: Part[]): number =>
  Math.round(parts.flatMap(p => p.fields).reduce((sum, f) => sum + f.points, 0) * 100) / 100;

export function written(id: string, topic: TopicId, refs: string, body: WrittenBody): WrittenQuestion {
  return { type: 'written', id, topic, refs: parseRefs(refs), points: totalPoints(body.parts), ...body, difficulty: body.difficulty ?? 2 };
}

// A quoted question that the student answers in words
export const say = (prompt: string, label: string, model: string, rubric: [string, number][]): Part =>
  part(prompt, self(`self${hashString(prompt + label)}`, label, model, rubric));

type QuotedExtra = Partial<Pick<WrittenBody, 'formula' | 'steps' | 'mistakes' | 'transfer' | 'note' | 'difficulty'>>;

// The context is written for this app; every part prompt quotes the document named first in refs
export function quoted(id: string, topic: TopicId, refs: string, context: string, hint: string, parts: Part[], extra: QuotedExtra = {}): WrittenQuestion {
  const body = { prompt: context, hint, parts, formula: '', steps: [], mistakes: [], transfer: '', ...extra };
  return { ...written(id, topic, refs, body), origin: 'verbatim' };
}

// Trims floating-point noise for display
export const fmt = (x: number, digits = 5): string => String(Number(x.toPrecision(digits)));
// Writes a signed term such as "+ 4" or "- 4"
export const signed = (x: number): string => (x < 0 ? `- ${fmt(-x, 10)}` : `+ ${fmt(x, 10)}`);
