import { describe, expect, it } from 'vitest';
import type { AreaId, McQuestion, Question } from '../src/types';
import { allQuestions as all, bankQuestions, exams, mocks } from '../src/content';
import { areas, docs, topicIds, topics } from '../src/content/catalog';
import { corrections } from '../src/content/corrections';
import { families } from '../src/content/families';
import { gradeQuestion } from '../src/lib/grading';
import { renderRich } from '../src/lib/richText';
import { answerFor, expectCleanText } from './helpers';

const points = (questions: Question[]) => questions.reduce((sum, q) => sum + q.points, 0);
const ofType = (questions: Question[], type: Question['type']) => questions.filter(q => q.type === type);

describe('exams', () => {
  it.each(mocks.map(m => [m.id, m] as const))('%s has 12 TF, 10 MC, 5 written and 100 points', (_, exam) => {
    expect(['tf', 'mc', 'written'].map(t => ofType(exam.questions, t as Question['type']).length)).toEqual([12, 10, 5]);
    expect(['tf', 'mc', 'written'].map(t => points(ofType(exam.questions, t as Question['type'])))).toEqual([12, 20, 68]);
  });

  it('keeps the Assignment 3 structure and points', () => {
    const { questions } = exams.find(e => e.id === 'a3')!;
    expect(['tf', 'mc', 'written'].map(t => points(ofType(questions, t as Question['type'])))).toEqual([2.25, 1.25, 6.5]);
    expect(ofType(questions, 'tf').map(q => (q as { answer: boolean }).answer)).toEqual([true, true, false, true, false, false, false, true, true]);
    expect(ofType(questions, 'mc').map(q => (q as McQuestion).answer)).toEqual(['C', 'B', 'C', 'C', 'B']);
  });

  it('matches the topic targets across the six mocks', () => {
    const share: Record<string, number> = {};
    for (const q of mocks.flatMap(m => m.questions)) share[topics[q.topic].area] = (share[topics[q.topic].area] ?? 0) + q.points / 6;
    for (const id of Object.keys(areas) as AreaId[]) expect(Math.abs(share[id] - areas[id].target), `${id}: ${share[id]}`).toBeLessThanOrEqual(2.5);
  });

  it('uses no written problem type in mock 6 that another mock uses', () => {
    const used = (exam: (typeof mocks)[number]) => exam.questions.flatMap(q => (q.type === 'written' && q.family ? [q.family] : []));
    const earlier = new Set(mocks.slice(0, 5).flatMap(used));
    expect(used(mocks[5]).filter(f => earlier.has(f))).toEqual([]);
  });

  it('mixes true and false in every mock', () => {
    for (const exam of mocks) {
      const trues = exam.questions.filter(q => q.type === 'tf' && q.answer).length;
      expect(trues).toBeGreaterThanOrEqual(4);
      expect(trues).toBeLessThanOrEqual(8);
    }
  });
});

describe('questions', () => {
  it('have unique ids and prompts', () => {
    const listed = [...mocks.flatMap(m => m.questions), ...bankQuestions];
    expect(all.length).toBe(listed.length);
    for (const exam of exams) for (const q of exam.questions) expect(all, q.id).toContain(q);
    const prompts = all.filter(q => q.type !== 'written').map(q => q.prompt);
    expect(new Set(prompts).size).toBe(prompts.length);
  });

  it.each(all.map(q => [q.id, q] as const))('%s is complete, renders and grades', (_, question) => {
    expectCleanText(question);
    expect(question.refs.length).toBeGreaterThan(0);
    for (const ref of question.refs) {
      expect(ref.pages.length).toBeGreaterThan(0);
      for (const page of ref.pages) {
        expect(page).toBeGreaterThanOrEqual(1);
        expect(page, `${question.id} ${ref.doc}`).toBeLessThanOrEqual(docs[ref.doc].pages);
      }
    }
    const result = gradeQuestion(question, answerFor(question));
    expect(result.autoEarned + result.selfEarned).toBe(question.points);
    expect(gradeQuestion(question).autoEarned).toBe(0);
  });

  it('give a corrected statement for every false TF, and only there', () => {
    for (const q of all) if (q.type === 'tf') expect(!!q.corrected, q.id).toBe(!q.answer);
  });

  it('explain four distinct MC options each, with one marked correct', () => {
    const mcs = all.filter((q): q is McQuestion => q.type === 'mc');
    for (const q of mcs) {
      expect(q.choices.map(c => c.id)).toEqual(['A', 'B', 'C', 'D']);
      expect(new Set(q.choices.map(c => c.text)).size).toBe(4);
      expect(q.choices.filter(c => c.why.split(' ')[0].startsWith('Correct') && !c.why.startsWith('Correctness')).map(c => c.id), q.id).toEqual([q.answer]);
    }
    const counts = ['A', 'B', 'C', 'D'].map(id => mcs.filter(q => q.answer === id).length);
    expect(Math.min(...counts) / mcs.length, String(counts)).toBeGreaterThan(0.15);
  });

  it('cover every topic with static questions and a drill', () => {
    for (const topic of topicIds) {
      expect(bankQuestions.filter(q => q.topic === topic).length, topic).toBeGreaterThanOrEqual(4);
      if (topic !== 'symAsym') expect(families.some(f => f.topic === topic), topic).toBe(true);
    }
  });
});

it('renders every lecture correction', () => {
  for (const c of corrections) {
    for (const text of [c.slide, c.verified]) renderRich(text, true);
    for (const ref of c.refs) for (const page of ref.pages) expect(page).toBeLessThanOrEqual(docs[ref.doc].pages);
  }
});

it('keeps asterisks inside code and still renders bold text', () => {
  expect(renderRich('`021**`, `*****` and **bold**')).toBe('<p><code>021**</code>, <code>*****</code> and <strong>bold</strong></p>');
});
