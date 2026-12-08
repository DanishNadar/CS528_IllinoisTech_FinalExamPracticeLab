import type { Attempt, ItemRef, QuestionType, TopicId } from '../types';
import { examById, findQuestion } from '../content';
import { families } from '../content/families';
import { roundPoints } from './grading';
import { addTally, itemKey, percentOf, scoreSession, type SessionScore, type Tally } from './session';

export interface ExamRecord { count: number; best: number; last: number }
export interface Mistake { item: ItemRef; key: string; topic: TopicId; earned: number; max: number }
export interface Procedure { id: string; name: string; topic: TopicId; tries: number; streak: number; mastered: boolean }
export interface Stats {
  attempts: number;
  answered: number;
  timeMs: number;
  overall: Tally;
  byTopic: Partial<Record<TopicId, Tally>>;
  byType: Partial<Record<QuestionType, Tally>>;
  ranked: { topic: TopicId; percent: number }[];
  exams: Record<string, ExamRecord>;
  personalBest: { title: string; percent: number } | null;
  mistakes: Mistake[];
  procedures: Procedure[];
}

export const masteryStreak = 3;
export const mistakeDrillSize = 10;
// A topic needs a few answers before it is ranked as strong or weak
const minimumForRanking = 3;

const scoreCache = new WeakMap<Attempt, SessionScore>();
export function attemptScore(attempt: Attempt): SessionScore {
  let score = scoreCache.get(attempt);
  if (!score) {
    score = scoreSession(attempt);
    scoreCache.set(attempt, score);
  }
  return score;
}

export function computeStats(attempts: Attempt[]): Stats {
  const ordered = [...attempts].sort((a, b) => a.finishedAt.localeCompare(b.finishedAt));
  const overall: Partial<Record<'all', Tally>> = {};
  const byTopic: Stats['byTopic'] = {};
  const byType: Stats['byType'] = {};
  const exams: Stats['exams'] = {};
  const latest = new Map<string, Mistake>();
  const streaks = new Map<string, { tries: number; streak: number }>();
  let personalBest: Stats['personalBest'] = null;

  for (const attempt of ordered) {
    const score = attemptScore(attempt);
    if (attempt.examId) {
      const old = exams[attempt.examId];
      exams[attempt.examId] = { count: (old?.count ?? 0) + 1, best: Math.max(old?.best ?? 0, score.percent), last: score.percent };
      // Slide sets are mostly self-scored, so they do not count as an exam score
      const counts = examById(attempt.examId)?.kind !== 'slides';
      if (counts && (!personalBest || score.percent > personalBest.percent)) personalBest = { title: attempt.title, percent: score.percent };
    }
    for (const { item, question, outcome, earned, result } of score.items) {
      // A question skipped in practice says nothing about knowledge, but in an exam it costs points
      if (outcome === 'unanswered' && attempt.mode === 'practice') continue;
      const max = roundPoints(question.points - result.selfPending);
      if (max <= 0) continue;
      addTally(overall, 'all', earned, max);
      addTally(byTopic, question.topic, earned, max);
      addTally(byType, question.type, earned, max);
      const key = itemKey(item);
      latest.set(key, { item, key, topic: question.topic, earned, max });
      if (question.type === 'written' && question.family) {
        const old = streaks.get(question.family) ?? { tries: 0, streak: 0 };
        streaks.set(question.family, { tries: old.tries + 1, streak: earned >= max ? old.streak + 1 : 0 });
      }
    }
  }

  const ranked = (Object.entries(byTopic) as [TopicId, Tally][])
    .filter(([, t]) => t.count >= minimumForRanking)
    .map(([topic, t]) => ({ topic, percent: percentOf(t.earned, t.max) }))
    .sort((a, b) => a.percent - b.percent);

  return {
    attempts: attempts.length,
    answered: overall.all?.count ?? 0,
    timeMs: attempts.reduce((sum, a) => sum + a.elapsedMs, 0),
    overall: overall.all ?? { earned: 0, max: 0, count: 0 },
    byTopic, byType, ranked, exams, personalBest,
    mistakes: [...latest.values()].filter(m => m.earned < m.max).map(originalOf).reverse(),
    procedures: families.map(f => {
      const { tries, streak } = streaks.get(f.id) ?? { tries: 0, streak: 0 };
      return { id: f.id, name: f.name, topic: f.topic, tries, streak, mastered: streak >= masteryStreak };
    }),
  };
}

// Lists the original question when the latest miss was a variation of it
function originalOf(mistake: Mistake): Mistake {
  const { item } = mistake;
  if ('qid' in item || !item.origin || !findQuestion(item.origin)) return mistake;
  return { ...mistake, item: { qid: item.origin } };
}
