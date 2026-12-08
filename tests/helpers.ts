import { expect } from 'vitest';
import type { Answer, Question, WrittenQuestion } from '../src/types';
import { renderRich } from '../src/lib/richText';

// A perfect written answer, typed the way a student would
export function answerAll(question: WrittenQuestion): Answer {
  const fields: Record<string, string> = {};
  const selfChecks: Record<string, boolean[]> = {};
  for (const field of question.parts.flatMap(p => p.fields)) {
    if (field.kind === 'self') {
      fields[field.key] = 'My explanation';
      selfChecks[field.key] = field.rubric.map(() => true);
    } else {
      fields[field.key] = String(field.answer);
    }
  }
  return { fields, selfChecks };
}

export const answerFor = (question: Question): Answer =>
  (question.type === 'written' ? answerAll(question) : { value: String(question.answer) });

// Every string that the interface renders as rich text
export function richStrings(question: Question): string[] {
  const common = [question.prompt, question.hint, question.formula ?? '', question.note ?? ''];
  if (question.type === 'tf') return [...common, question.why, question.corrected ?? ''];
  if (question.type === 'mc') return [...common, ...question.choices.flatMap(c => [c.text, c.why])];
  const fieldText = question.parts.flatMap(p => [p.prompt, ...p.fields.flatMap(f => [
    f.label,
    ...(f.kind === 'choice' ? f.options : []),
    ...(f.kind === 'self' ? [f.model, ...f.rubric.map(i => i.text)] : []),
  ])]);
  return [...common, ...fieldText, ...question.steps.flatMap(s => [s.title, s.body]), ...question.mistakes, question.transfer];
}

// Catches template slips: undefined values, stray escapes, doubled signs, broken TeX
const suspicious = /undefined|NaN|Infinity|\[object|\\`|\\n(?![a-zA-Z])|[+-] -|\+\+|--(?!\|)|\\\$/;

export function expectCleanText(question: Question): void {
  for (const source of richStrings(question)) {
    const body = source.replace(/\|[\s|:-]+\|/g, '');
    if (suspicious.test(body)) throw new Error(`${question.id}: suspicious text: ${body}`);
    try {
      renderRich(source, true);
    } catch (error) {
      throw new Error(`${question.id}: ${(error as Error).message}\n${source}`);
    }
  }
  expect(question.hint.length).toBeGreaterThan(0);
}
