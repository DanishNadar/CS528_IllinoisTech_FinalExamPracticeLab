import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Attempt, Session, WrittenQuestion } from '../src/types';
import { bankQuestions, examById, exams, mocks, resolveItem } from '../src/content';
import { families } from '../src/content/families';
import { buildDrill, createSession, finishSession, formatDuration, freshVersion, isMissed, progressOf, retryAnswer, scoreSession, startExam, submitAnswer, withAnswer } from '../src/lib/session';
import { computeStats } from '../src/lib/stats';
import { answerFor } from './helpers';

const a3 = examById('a3')!;
const fill = (session: Session, skip: number[] = []): Session =>
  session.items.reduce((s, item, i) => (skip.includes(i) ? s : withAnswer(s, i, answerFor(resolveItem(item)))), session);
const done = (session: Session, day = 1): Attempt => ({ ...finishSession(session), finishedAt: `2026-12-0${day}T10:00:00.000Z` });

describe('scoring a session', () => {
  it.each(exams.map(e => [e.id, e] as const))('%s: perfect answers earn full marks and blank answers earn none', (_, exam) => {
    const total = exam.kind === 'mock' ? 100 : exam.id === 'a3' ? 10 : exam.questions.reduce((sum, q) => sum + q.points, 0);
    const empty = startExam(exam, 'exam', null);
    const full = scoreSession(fill(empty));
    expect([full.earned, full.max, full.percent]).toEqual([total, total, 100]);
    expect(full.autoEarned + full.selfEarned).toBe(total);
    expect(full.outcomes.correct).toBe(exam.questions.length);
    const blank = scoreSession(empty);
    expect([blank.earned, blank.percent, blank.outcomes.unanswered]).toEqual([0, 0, exam.questions.length]);
  });

  it('separates wrong, partial and unanswered items', () => {
    let session = fill(startExam(a3, 'exam', 30), [1]);
    session = withAnswer(session, 0, { value: 'false' });
    session = withAnswer(session, 14, { fields: { p: '3', q: '13' } });
    const score = scoreSession(session);
    expect(score.outcomes).toEqual({ correct: 12, partial: 1, incorrect: 1, unanswered: 1, pending: 0 });
    expect(score.earned).toBe(10 - 0.25 - 0.25 - 4.5);
    expect(score.items.filter(isMissed).map(i => i.index)).toEqual([0, 1, 14]);
    expect(progressOf(session, 14)).toBe('partial');
    expect(progressOf(session, 1)).toBe('blank');
  });

  it('records the first practice check, whatever happens on a retry', () => {
    let session = withAnswer(startExam(a3, 'practice', null), 0, { value: 'false' });
    session = retryAnswer(submitAnswer(session, 0), 0);
    expect(session.answers[0].value).toBeUndefined();
    session = submitAnswer(withAnswer(session, 0, { value: 'true' }), 0);
    expect(scoreSession(session).items[0]).toMatchObject({ auto: 0, outcome: 'incorrect' });
  });

  it('marks open explanations as pending until the student scores them', () => {
    const index = mocks[0].questions.findIndex(q => q.id === 'm1-w3');
    const question = mocks[0].questions[index] as WrittenQuestion;
    const base = startExam(mocks[0], 'exam', null);
    const answered = withAnswer(base, index, { fields: answerFor(question).fields });
    expect(scoreSession(answered).items[index]).toMatchObject({ earned: 11, outcome: 'pending' });
    expect(scoreSession(answered).selfPending).toBe(3);
    const scored = withAnswer(answered, index, { selfChecks: { why: [true, true, false] } });
    expect(scoreSession(scored).items[index]).toMatchObject({ earned: 13, outcome: 'partial' });
  });

  it('formats times', () => {
    expect([0, 61000, 3725000].map(formatDuration)).toEqual(['0:00', '1:01', '1:02:05']);
  });
});

describe('drills', () => {
  it('builds valid sessions of the requested size without repeating fixed questions', () => {
    for (let seed = 1; seed < 40; seed++) {
      const items = buildDrill({ topics: ['rsa', 'ot', 'anon'], types: ['tf', 'mc', 'written'], count: 15, pool: bankQuestions }, seed);
      expect(items.length).toBe(15);
      expect(new Set(items.map(i => JSON.stringify(i))).size).toBe(15);
      for (const item of items) expect(['rsa', 'ot', 'anon']).toContain(resolveItem(item).topic);
    }
  });
  it('covers every chosen RSA type and respects the filter', () => {
    const rsa = families.filter(f => f.topic === 'rsa').map(f => f.id);
    const all = buildDrill({ topics: ['rsa'], types: ['written'], count: rsa.length, pool: [] }, 5);
    expect(new Set(all.map(i => ('family' in i ? i.family : ''))).size).toBe(rsa.length);
    const one = buildDrill({ topics: ['rsa'], types: ['written'], count: 5, pool: [], familyIds: ['rsaBreak'] }, 5);
    expect(one.length).toBe(5);
    expect(one.every(i => 'family' in i && i.family === 'rsaBreak')).toBe(true);
  });
  it('is shorter when too few questions match', () => {
    expect(buildDrill({ topics: ['dh'], types: ['tf'], count: 30, pool: bankQuestions }, 1).length).toBe(3);
  });
  it('can be limited to questions from the materials', () => {
    const pool = bankQuestions.filter(q => q.origin);
    const items = buildDrill({ topics: ['rsa', 'garbled'], types: ['tf', 'mc', 'written'], count: 30, pool, familyIds: [] }, 1);
    expect(items.length).toBeGreaterThan(10);
    for (const item of items) expect(resolveItem(item).origin).toBeTruthy();
  });
  it('is empty without topics', () => {
    expect(buildDrill({ topics: [], types: ['tf', 'written'], count: 5, pool: bankQuestions }, 1)).toEqual([]);
  });
  it('brings calculations back with new numbers and concepts unchanged', () => {
    const version = freshVersion({ qid: 'm1-w1' });
    expect(version).toMatchObject({ family: 'rsaBreak', origin: 'm1-w1' });
    expect(resolveItem(version).prompt).not.toBe(resolveItem({ qid: 'm1-w1' }).prompt);
    expect(freshVersion({ qid: 'm1-t1' })).toEqual({ qid: 'm1-t1' });
    expect(freshVersion(version)).toMatchObject({ family: 'rsaBreak', origin: 'm1-w1' });
  });
});

describe('statistics', () => {
  it('tracks best, latest and attempt count, and clears a mistake solved with new numbers', () => {
    const index = mocks[0].questions.findIndex(q => q.id === 'm1-w1');
    const first = done(fill(startExam(mocks[0], 'exam', null), [index]), 1);
    const before = computeStats([first]);
    expect(before.exams.mock1).toEqual({ count: 1, best: 86, last: 86 });
    expect(before.mistakes.map(m => m.key)).toEqual(['m1-w1']);
    const drill = done(fill(createSession('Mistake drill', before.mistakes.map(m => freshVersion(m.item)), 'practice', null)), 2);
    const after = computeStats([first, drill]);
    expect(after.mistakes).toEqual([]);
    expect(after.exams.mock1.count).toBe(1);
    const second = done(startExam(mocks[0], 'exam', null), 3);
    expect(computeStats([second, first]).exams.mock1).toEqual({ count: 2, best: 86, last: 0 });
  });
  it('calls a procedure mastered after three full scores in a row', () => {
    const run = (day: number, correct: boolean) => {
      const session = createSession('Drill', [{ family: 'dhShared', seed: day }], 'practice', null);
      return done(correct ? fill(session) : withAnswer(session, 0, { fields: { KA: '0' } }), day);
    };
    const status = (attempts: Attempt[]) => computeStats(attempts).procedures.find(p => p.id === 'dhShared')!;
    expect(status([run(1, true), run(2, true)])).toMatchObject({ streak: 2, mastered: false });
    expect(status([run(1, true), run(2, true), run(3, true)])).toMatchObject({ streak: 3, mastered: true });
    expect(status([run(1, true), run(2, true), run(3, true), run(4, false)])).toMatchObject({ tries: 4, streak: 0, mastered: false });
  });
  it('ignores questions skipped in practice', () => {
    expect(computeStats([done(startExam(a3, 'practice', null))])).toMatchObject({ answered: 0, mistakes: [] });
    expect(computeStats([done(startExam(a3, 'exam', null))])).toMatchObject({ answered: 15 });
  });
});

describe('storage', () => {
  const saved = new Map<string, string>();
  let full = false;
  beforeEach(() => {
    saved.clear();
    full = false;
    vi.resetModules();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => saved.get(key) ?? null,
      setItem: (key: string, value: string) => { if (full) throw new Error('quota'); saved.set(key, value); },
    });
  });
  // A fresh import behaves like reloading the page
  const reload = async () => { vi.resetModules(); return import('../src/lib/storage'); };

  it('restores answers, position and time after a reload', async () => {
    const storage = await reload();
    const session = withAnswer({ ...startExam(a3, 'exam', 30), current: 4, elapsedMs: 5000 }, 14, { fields: { p: '3' } });
    storage.putSession(session);
    expect((await reload()).getStore().sessions[session.id]).toEqual(JSON.parse(JSON.stringify(session)));
  });
  it('moves a finished session to the history once', async () => {
    const storage = await reload();
    const session = startExam(a3, 'exam', 30);
    storage.putSession(session);
    storage.saveAttempt(finishSession(session));
    storage.saveAttempt(finishSession(session));
    const store = (await reload()).getStore();
    expect([Object.keys(store.sessions).length, store.attempts.length]).toEqual([0, 1]);
  });
  it('survives damaged data and drops unknown questions', async () => {
    for (const text of ['', 'not json', '[]', '{"version":2}', 'null']) {
      saved.set('cs528-lab-v1', text);
      expect((await reload()).getStore()).toMatchObject({ sessions: {}, attempts: [] });
    }
    const storage = await reload();
    const good = done(fill(startExam(a3, 'exam', null)));
    const text = JSON.stringify({ version: 1, theme: 'light', sessions: { x: { id: 'x' } }, attempts: [good, { ...good, id: 'bad', items: [{ qid: 'gone' }] }, 5] });
    expect(storage.parseStore(text)).toMatchObject({ theme: 'light', sessions: {}, attempts: [{ id: good.id }] });
  });
  it('merges an imported backup and rejects other files', async () => {
    const storage = await reload();
    storage.saveAttempt(done(startExam(a3, 'exam', null)));
    const backup = storage.exportText();
    storage.clearProgress();
    storage.saveAttempt(done(startExam(a3, 'exam', null)));
    expect(storage.importText('{"a":1}')).toBeNull();
    expect(storage.importText(backup)).toEqual({ attempts: 1, sessions: 0 });
    expect(storage.importText(backup)).toEqual({ attempts: 1, sessions: 0 });
    expect(storage.getStore().attempts.length).toBe(2);
  });
  it('keeps working in memory when the browser cannot save', async () => {
    const storage = await reload();
    full = true;
    const session = startExam(a3, 'exam', 30);
    storage.putSession(session);
    expect(storage.getStore().sessions[session.id]).toBeDefined();
  });
});
