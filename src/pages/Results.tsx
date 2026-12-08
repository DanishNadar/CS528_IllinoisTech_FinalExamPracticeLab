import { useState } from 'react';
import type { Attempt } from '../types';
import { QuestionInput } from '../components/QuestionInput';
import { Solution } from '../components/Solution';
import { TallyTable, topicRows, typeRows } from '../components/TallyTable';
import { Missing, OriginNote, Rich, Stat } from '../components/ui';
import { topics } from '../content/catalog';
import { openDrill, openMistakeDrill } from '../lib/launch';
import { formatDuration, isMissed, withAnswer, type Outcome, type ScoredItem } from '../lib/session';
import { attemptScore } from '../lib/stats';
import { changeAttempt, useStore } from '../lib/storage';

const outcomeNames: Record<Outcome, string> = { correct: 'Correct', partial: 'Partial', incorrect: 'Incorrect', unanswered: 'Not answered', pending: 'Needs your score' };

function ReviewItem({ attempt, scored }: { attempt: Attempt; scored: ScoredItem }) {
  const { question, answer, result, earned, outcome, index, auto } = scored;
  const [shown, setShown] = useState(false);
  const selfCheck = (key: string, checks: boolean[]) =>
    changeAttempt(attempt.id, a => ({ ...a, answers: withAnswer(a, index, { selfChecks: { ...a.answers[index]?.selfChecks, [key]: checks } }).answers }));
  return (
    <li className="card reviewItem">
      <div className="questionHead">
        <h3>Question {index + 1} <span className={`tag ${outcome}`}>{outcomeNames[outcome]}</span></h3>
        <span className="meta">{earned} of {question.points}, {topics[question.topic].name}</span>
      </div>
      <OriginNote question={question} />
      <Rich text={question.prompt} className="prompt" />
      <QuestionInput question={question} answer={answer} result={result} />
      {auto !== result.autoEarned && <p className="note">The recorded score is from your first check, {auto} of {result.autoMax} auto-graded points. The answers shown are from your last try.</p>}
      <div className="actions">
        <button aria-expanded={shown} onClick={() => setShown(!shown)}>{shown ? 'Hide solution' : 'Show solution'}</button>
        {result.selfPending > 0 && !shown && <button className="primary" onClick={() => setShown(true)}>Score my explanation</button>}
      </div>
      {shown && <Solution question={question} answer={answer} onSelfCheck={selfCheck} />}
    </li>
  );
}

export function Results({ attemptId }: { attemptId: string }) {
  const attempt = useStore().attempts.find(a => a.id === attemptId);
  const [onlyMissed, setOnlyMissed] = useState(false);
  if (!attempt) return <Missing what="result" />;

  const score = attemptScore(attempt);
  const { correct, partial, incorrect, unanswered, pending } = score.outcomes;
  const missed = score.items.filter(isMissed);
  const visible = onlyMissed ? missed : score.items;
  const timedOut = attempt.limitMs !== null && attempt.elapsedMs >= attempt.limitMs;

  return (
    <main className="page">
      <p className="meta">{attempt.mode === 'exam' ? 'Exam' : 'Practice'} results, {new Date(attempt.finishedAt).toLocaleString()}</p>
      <h1>{attempt.title}</h1>
      {timedOut && <p className="banner">Time ran out, so the exam was submitted with the answers you had.</p>}
      <section className="resultTop">
        <div className="bigScore"><span>{score.percent}%</span><span>{score.earned} of {score.max} points</span></div>
        <div className="stats">
          <Stat value={correct} label="Correct" />
          <Stat value={partial + pending} label={pending ? `Partial (${pending} need your score)` : 'Partial'} />
          <Stat value={incorrect + unanswered} label={unanswered ? `Incorrect (${unanswered} blank)` : 'Incorrect'} />
          <Stat value={formatDuration(attempt.elapsedMs)} label="Time" />
        </div>
      </section>
      <p>
        <strong>Graded by the app:</strong> {score.autoEarned} of {score.autoMax}.
        {score.selfMax > 0 && <> <strong>Scored by you:</strong> {score.selfEarned} of {score.selfMax}.</>}
      </p>
      {score.selfPending > 0 && <p className="banner">{score.selfPending} points are waiting for your own scoring and count as 0 for now. Choose &ldquo;Score my explanation&rdquo; on the questions below.</p>}
      <div className="actions">
        {missed.length > 0 && <button className="primary" onClick={() => openMistakeDrill(missed.map(m => m.item))}>Drill my mistakes</button>}
        {attempt.examId
          ? <><a className="button" href={`#/exam/${attempt.examId}`}>Retake</a><a className="button" href={`#/key/${attempt.examId}`}>Review answer key</a></>
          : <button onClick={() => openDrill(attempt.title, attempt.items, attempt.mode)}>Retake</button>}
        <button onClick={() => window.print()}>Print</button>
      </div>
      <div className="tallies">
        <TallyTable caption="By question type" rows={typeRows(score.byType)} />
        <TallyTable caption="By topic" rows={topicRows(score.byTopic)} />
      </div>
      <section>
        <div className="questionHead">
          <h2>Your answers</h2>
          <div className="actions" role="group" aria-label="Filter questions">
            <button aria-pressed={!onlyMissed} onClick={() => setOnlyMissed(false)}>All ({score.items.length})</button>
            <button aria-pressed={onlyMissed} onClick={() => setOnlyMissed(true)}>Missed ({missed.length})</button>
          </div>
        </div>
        {visible.length === 0 && <p>You did not miss any questions.</p>}
        <ol className="reviewList">{visible.map(s => <ReviewItem key={s.index} attempt={attempt} scored={s} />)}</ol>
      </section>
    </main>
  );
}
