import type { Answer, Field, Part, Question } from '../types';
import { evaluate, stripDecorations } from './expression';
import { mod } from './numberTheory';

export type FieldStatus = 'correct' | 'wrong' | 'blank' | 'self';
export interface FieldResult { status: FieldStatus; earned: number; max: number }
export interface QuestionResult {
  autoEarned: number;
  autoMax: number;
  selfEarned: number;
  selfMax: number;
  // Self-assessed points that were answered but not yet scored by the student
  selfPending: number;
  fields: Record<string, FieldResult>;
  answered: boolean;
}

const samplePoints = [0.37, 0.81, 1.43, 2.19, 3.7];
export const defaultTolerance = 0.005;

const normalizeText = (s: string) => stripDecorations(s).toLowerCase().replace(/[\s(),;[\]{}<>"']/g, '');

function sampleVariables(vars: string[], index: number): Record<string, number> {
  return Object.fromEntries(vars.map((name, i) => [name, samplePoints[(index + i * 2) % samplePoints.length]]));
}

const close = (a: number, b: number, tolerance: number) => Math.abs(a - b) <= tolerance * Math.max(Math.abs(b), 1e-12) + 1e-9;

// Returns a message when typed input cannot be read, without revealing whether it is right
export function inputProblem(field: Field, raw: string): string | null {
  if (!raw.trim()) return null;
  const text = stripDecorations(raw);
  if (field.kind === 'int') {
    if (/[\^*²³⁴⁵⁶⁷⁸⁹×·]/.test(text)) return 'Enter the evaluated integer, not a power or product.';
    return evaluate(text) === null ? 'Enter an integer, for example 27.' : null;
  }
  if (field.kind === 'num') return evaluate(text) === null ? 'Enter a number or fraction, for example 0.06, 6/100 or ln(4).' : null;
  if (field.kind === 'expr') {
    const readable = evaluate(text, sampleVariables(field.vars, 0)) !== null;
    return readable ? null : `Could not read this. Use ${field.vars.join(', ')} with + - * / ^ and parentheses.`;
  }
  return null;
}

export function isFieldCorrect(field: Field, raw: string): boolean {
  if (!raw.trim() || inputProblem(field, raw)) return false;
  const text = stripDecorations(raw);
  switch (field.kind) {
    case 'int': {
      const value = evaluate(text);
      if (value === null || !Number.isInteger(value)) return false;
      return field.mod ? mod(value, field.mod) === mod(field.answer, field.mod) : value === field.answer;
    }
    case 'num': {
      const value = evaluate(text);
      return value !== null && close(value, field.answer, field.tol);
    }
    case 'expr':
      return samplePoints.every((_, i) => {
        const variables = sampleVariables(field.vars, i);
        const actual = evaluate(text, variables);
        const expected = evaluate(field.answer, variables);
        return actual !== null && expected !== null && close(actual, expected, 1e-6);
      });
    case 'choice': return raw === field.answer;
    case 'text': return normalizeText(raw) === normalizeText(field.answer);
    case 'self': return false;
  }
}

function gradePart(part: Part, values: Record<string, string>, selfChecks: Record<string, boolean[]>): Record<string, FieldResult> {
  const results: Record<string, FieldResult> = {};
  // Order-free parts (such as the primes p and q) match each input to any unused answer
  const unused = [...part.fields];
  for (const field of part.fields) {
    const raw = values[field.key] ?? '';
    const blank = !raw.trim();
    if (field.kind === 'self') {
      const checks = selfChecks[field.key];
      const earned = checks && !blank ? field.rubric.reduce((sum, item, i) => sum + (checks[i] ? item.points : 0), 0) : 0;
      results[field.key] = { status: blank ? 'blank' : 'self', earned, max: field.points };
      continue;
    }
    let correct: boolean;
    if (part.unordered) {
      const match = unused.findIndex(candidate => isFieldCorrect(candidate, raw));
      correct = match >= 0;
      if (correct) unused.splice(match, 1);
    } else {
      correct = isFieldCorrect(field, raw);
    }
    results[field.key] = { status: blank ? 'blank' : correct ? 'correct' : 'wrong', earned: correct ? field.points : 0, max: field.points };
  }
  return results;
}

export const roundPoints = (x: number): number => Math.round(x * 100) / 100;

export function gradeQuestion(question: Question, answer: Answer = {}): QuestionResult {
  if (question.type !== 'written') {
    const answered = !!answer.value;
    const correct = answered && answer.value === String(question.answer);
    return {
      autoEarned: correct ? question.points : 0, autoMax: question.points,
      selfEarned: 0, selfMax: 0, selfPending: 0, fields: {}, answered,
    };
  }
  const fields: Record<string, FieldResult> = {};
  let [autoEarned, autoMax, selfEarned, selfMax, selfPending] = [0, 0, 0, 0, 0];
  for (const part of question.parts) {
    const graded = gradePart(part, answer.fields ?? {}, answer.selfChecks ?? {});
    Object.assign(fields, graded);
    for (const field of part.fields) {
      const result = graded[field.key];
      if (field.kind === 'self') {
        selfMax += result.max;
        selfEarned += result.earned;
        if (result.status === 'self' && !answer.selfChecks?.[field.key]) selfPending += result.max;
      } else {
        autoMax += result.max;
        autoEarned += result.earned;
      }
    }
  }
  return {
    autoEarned: roundPoints(autoEarned), autoMax: roundPoints(autoMax),
    selfEarned: roundPoints(selfEarned), selfMax: roundPoints(selfMax), selfPending: roundPoints(selfPending),
    fields, answered: Object.values(fields).some(f => f.status !== 'blank'),
  };
}

// True when every field has something in it
export function isComplete(question: Question, answer: Answer = {}): boolean {
  if (question.type !== 'written') return !!answer.value;
  return question.parts.every(p => p.fields.every(f => (answer.fields?.[f.key] ?? '').trim() !== ''));
}
