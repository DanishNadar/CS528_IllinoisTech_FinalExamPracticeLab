import { useState } from 'react';
import type { Mode } from '../types';
import { Missing } from '../components/ui';
import { examById } from '../content';
import { defaultTolerance } from '../lib/grading';
import { openSession } from '../lib/launch';
import { startExam } from '../lib/session';
import { useStore } from '../lib/storage';

function GradingRules() {
  return (
    <>
      <h2>How typed answers are graded</h2>
      <ul>
        <li>Fractions, decimals and expressions count as equal when their values are equal, for example <code>0.06</code>, <code>.06</code> and <code>6/100</code>. You can also type <code>ln(4)</code>, <code>sqrt(2)</code> or <code>e^(-3)</code>.</li>
        <li>Decimal answers may differ from the exact value by up to {defaultTolerance * 100}%, so keep three or four significant digits. Tail probabilities allow 1% and the randomized response variance allows 2%.</li>
        <li>Integers must be exact. A private exponent may be any integer that is correct modulo φ(N). The primes p and q can be in either order.</li>
        <li>Every value earns its own partial credit. You score explanations yourself against a rubric, and those points are reported separately.</li>
      </ul>
    </>
  );
}

export function ExamSetup({ examId }: { examId: string }) {
  const exam = examById(examId);
  const { sessions } = useStore();
  const [mode, setMode] = useState<Mode>(exam?.kind === 'slides' ? 'practice' : 'exam');
  const [timed, setTimed] = useState(true);
  const [minutes, setMinutes] = useState(String(exam?.minutes ?? 120));
  if (!exam) return <Missing what="exam" />;

  const limit = Number(minutes);
  const validLimit = Number.isInteger(limit) && limit >= 1 && limit <= 600;
  const useLimit = mode === 'exam' && timed;
  const open = Object.values(sessions).filter(s => s.examId === exam.id);
  const total = exam.questions.reduce((sum, q) => sum + q.points, 0);

  return (
    <main className="page narrow">
      <p className="meta">{exam.number}</p>
      <h1>{exam.title}</h1>
      <p className="lead">{exam.blurb}</p>
      <p>{exam.questions.length} questions, {total} points.</p>
      {open.length > 0 && (
        <div className="banner">
          <p>You already have this one in progress.</p>
          <div className="actions">{open.map(s => <a key={s.id} className="button" href={`#/session/${s.id}`}>Continue in {s.mode} mode</a>)}</div>
        </div>
      )}
      <fieldset className="modeChoice">
        <legend>Mode</legend>
        <label className={mode === 'exam' ? 'selected' : ''}>
          <input type="radio" name="mode" checked={mode === 'exam'} onChange={() => setMode('exam')} />
          <span><strong>Exam</strong>No hints or solutions until you submit. Optional time limit.</span>
        </label>
        <label className={mode === 'practice' ? 'selected' : ''}>
          <input type="radio" name="mode" checked={mode === 'practice'} onChange={() => setMode('practice')} />
          <span><strong>Practice</strong>Check each answer right away, with hints, formulas and full solutions. Retry as often as you like.</span>
        </label>
      </fieldset>
      {mode === 'exam' && (
        <fieldset className="timeChoice">
          <legend>Time</legend>
          <label className="check"><input type="checkbox" checked={timed} onChange={e => setTimed(e.target.checked)} /> Use a time limit</label>
          {timed && (
            <>
              <label className="check">Minutes <input type="number" min={1} max={600} value={minutes} onChange={e => setMinutes(e.target.value)} /></label>
              {!validLimit && <p className="problem">Enter a whole number from 1 to 600.</p>}
              <p className="note">The exam is submitted automatically when time runs out. The clock stops while the page is closed.</p>
            </>
          )}
        </fieldset>
      )}
      <div className="actions">
        <button className="primary" disabled={useLimit && !validLimit} onClick={() => openSession(startExam(exam, mode, useLimit ? limit : null))}>Start {mode}</button>
        <a className="button" href="#/">Back</a>
      </div>
      <section>
        <GradingRules />
        {exam.kind === 'mock' && <p className="note">This practice exam was written for this app from the course materials. It is not a past exam, and the split of 12, 20 and 68 points is a practice choice, not the professor&rsquo;s rubric.</p>}
        {exam.kind !== 'mock' && exam.id !== 'a3' && <p className="note">The numbered parts are quoted from the course materials, including their typos. The text above them gives the context, and the model answers were written for this app{exam.kind === 'slides' ? '. So were the points' : ''}.</p>}
      </section>
    </main>
  );
}
