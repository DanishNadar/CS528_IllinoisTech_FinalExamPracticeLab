import { useEffect, useRef, useState } from 'react';
import type { Session } from '../types';
import { QuestionInput } from '../components/QuestionInput';
import { Solution } from '../components/Solution';
import { Dialog, Missing, OriginNote, Rich } from '../components/ui';
import { resolveItem } from '../content';
import { topics, typeNames } from '../content/catalog';
import { gradeQuestion } from '../lib/grading';
import { openDrill } from '../lib/launch';
import { finishSession, formatDuration, freshVersion, progressOf, retryAnswer, scoreItem, submitAnswer, withAnswer } from '../lib/session';
import { changeSession, deleteSession, getStore, saveAttempt, useStore } from '../lib/storage';

// A hidden tab ticks about once a minute; longer gaps mean the computer slept, and are not counted
const maxTickMs = 90000;
const saveEveryMs = 5000;

function finish(id: string): void {
  const session = getStore().sessions[id];
  if (!session) return;
  saveAttempt(finishSession(session));
  window.location.replace(`#/results/${id}`);
}

// Counts time only while the session page is open
function useTimer(session: Session | undefined): number {
  const [pending, setPending] = useState(0);
  const id = session?.id;
  const limitMs = session?.limitMs ?? null;
  const unsaved = useRef(0);
  useEffect(() => {
    if (!id) return;
    let last = Date.now();
    const save = () => {
      const extra = unsaved.current;
      if (!extra) return;
      unsaved.current = 0;
      setPending(0);
      changeSession(id, s => ({ ...s, elapsedMs: s.elapsedMs + extra }));
    };
    const tick = () => {
      const now = Date.now();
      const step = now - last;
      last = now;
      if (step > 0 && step <= maxTickMs) unsaved.current += step;
      setPending(unsaved.current);
      const saved = getStore().sessions[id];
      const expired = !!saved && limitMs !== null && saved.elapsedMs + unsaved.current >= limitMs;
      if (expired || unsaved.current >= saveEveryMs) save();
      if (expired) finish(id);
    };
    const timer = window.setInterval(tick, 1000);
    window.addEventListener('pagehide', save);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('pagehide', save);
      save();
    };
  }, [id, limitMs]);
  return (session?.elapsedMs ?? 0) + pending;
}

function NavPanel({ session, onGo }: { session: Session; onGo: (index: number) => void }) {
  const groups = (['tf', 'mc', 'written'] as const)
    .map(type => ({ type, indices: session.items.map((_, i) => i).filter(i => resolveItem(session.items[i]).type === type) }))
    .filter(g => g.indices.length > 0);
  const practice = session.mode === 'practice';
  return (
    <nav className="navPanel" aria-label="Questions">
      {groups.map(({ type, indices }) => (
        <section key={type}>
          <h2>{typeNames[type]}</h2>
          <div className="navGrid">
            {indices.map(i => {
              const checked = practice && session.answers[i]?.submitted;
              const state = checked ? scoreItem(session, i).outcome : progressOf(session, i) === 'partial' ? 'started' : progressOf(session, i);
              const flagged = session.flags.includes(i);
              return (
                <button key={i} className={`navItem ${state}`} aria-current={i === session.current ? 'true' : undefined} aria-label={`Question ${i + 1}, ${state}${flagged ? ', flagged' : ''}`} onClick={() => onGo(i)}>
                  {i + 1}{flagged && <span className="flagDot" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </section>
      ))}
      <ul className="legend">
        <li><span className="key complete" />Answered</li>
        <li><span className="key started" />Incomplete</li>
        {practice && <><li><span className="key correct" />Correct</li><li><span className="key partial" />Partial</li><li><span className="key incorrect" />Incorrect</li></>}
        <li><span className="key flag" />Flagged</li>
      </ul>
    </nav>
  );
}

function FinishDialog({ session, open, onClose, onGo }: { session: Session; open: boolean; onClose: () => void; onGo: (index: number) => void }) {
  const indices = session.items.map((_, i) => i);
  const lists = [
    { title: 'Not answered', items: indices.filter(i => progressOf(session, i) === 'blank') },
    { title: 'Some parts are blank', items: indices.filter(i => progressOf(session, i) === 'partial') },
    { title: 'Flagged', items: session.flags },
  ].filter(l => l.items.length > 0);
  const exam = session.mode === 'exam';
  return (
    <Dialog
      open={open} title={exam ? 'Submit this exam?' : 'Finish this session?'} onClose={onClose}
      actions={<><button onClick={onClose}>Keep working</button><button className="primary" onClick={() => finish(session.id)}>{exam ? 'Submit exam' : 'Finish'}</button></>}
    >
      {lists.length === 0 && <p>Every question has an answer.</p>}
      {lists.map(list => (
        <div key={list.title}>
          <h3>{list.title} ({list.items.length})</h3>
          <div className="navGrid">
            {list.items.map(i => <button key={i} className="navItem" aria-label={`Go to question ${i + 1}`} onClick={() => { onGo(i); onClose(); }}>{i + 1}</button>)}
          </div>
        </div>
      ))}
      <p>{exam ? 'You cannot change answers after submitting. Solutions appear on the results page.' : 'Answers you have not checked will be graded now.'}</p>
    </Dialog>
  );
}

function PracticeTools({ hint, formula }: { hint: string; formula?: string }) {
  const [hintOpen, setHintOpen] = useState(false);
  const [formulaOpen, setFormulaOpen] = useState(false);
  return (
    <div className="practiceTools">
      <div className="actions">
        <button aria-expanded={hintOpen} onClick={() => setHintOpen(!hintOpen)}>{hintOpen ? 'Hide hint' : 'Show hint'}</button>
        {formula && <button aria-expanded={formulaOpen} onClick={() => setFormulaOpen(!formulaOpen)}>{formulaOpen ? 'Hide formula' : 'Show formula'}</button>}
      </div>
      {hintOpen && <div className="remark"><strong>Hint</strong><Rich text={hint} /></div>}
      {formulaOpen && formula && <div className="remark"><strong>Formula</strong><Rich text={formula} /></div>}
    </div>
  );
}

// In a drill the new version joins the session; from an exam it opens as its own drill
function addVariation(session: Session, index: number) {
  const item = freshVersion(session.items[index]);
  if (session.examId) openDrill(`New numbers: ${topics[resolveItem(item).topic].name}`, [item]);
  else changeSession(session.id, s => ({ ...s, items: [...s.items, item], current: s.items.length }));
}

function CheckedAnswer({ session, index }: { session: Session; index: number }) {
  const question = resolveItem(session.items[index]);
  const answer = session.answers[index];
  const { autoEarned, autoMax, selfEarned, selfMax, selfPending } = gradeQuestion(question, answer);
  const state = autoEarned >= autoMax ? 'correct' : autoEarned > 0 ? 'partial' : 'incorrect';
  const verdict = { correct: 'Correct', partial: 'Partly correct', incorrect: 'Not correct' }[state];
  const recorded = answer.firstAuto ?? autoEarned;
  const change = (update: (s: Session) => Session) => changeSession(session.id, update);
  return (
    <>
      <div className={`verdict ${autoMax > 0 ? state : ''}`} role="status">
        {autoMax > 0 && <strong>{verdict}: {autoEarned} of {autoMax}{selfMax > 0 ? ' auto-graded' : ''} points. </strong>}
        {selfMax > 0 && <span>{selfPending > 0 ? 'Score your written explanation with the rubric below. ' : `Scored by you: ${selfEarned} of ${selfMax}. `}</span>}
        {recorded !== autoEarned && <span>Your recorded score stays at the first check, {recorded}.</span>}
      </div>
      <div className="actions">
        <button onClick={() => change(s => retryAnswer(s, index))}>Try again</button>
        {question.type === 'written' && question.family && <button onClick={() => addVariation(session, index)}>Try new numbers</button>}
      </div>
      <Solution question={question} answer={answer} onSelfCheck={(key, checks) => change(s => withAnswer(s, index, { selfChecks: { ...s.answers[index]?.selfChecks, [key]: checks } }))} />
    </>
  );
}

function QuestionCard({ session, index }: { session: Session; index: number }) {
  const question = resolveItem(session.items[index]);
  const answer = session.answers[index] ?? {};
  const practice = session.mode === 'practice';
  const revealed = practice && !!answer.submitted;
  const flagged = session.flags.includes(index);
  const change = (update: (s: Session) => Session) => changeSession(session.id, update);
  const result = gradeQuestion(question, answer);
  const toggleFlag = () => change(s => ({ ...s, flags: flagged ? s.flags.filter(i => i !== index) : [...s.flags, index].sort((a, b) => a - b) }));

  return (
    <article className="card question">
      <header className="questionHead">
        <div>
          <h1>Question {index + 1}</h1>
          <p className="meta">{typeNames[question.type]}, {question.points} point{question.points === 1 ? '' : 's'}{practice && `, ${topics[question.topic].name}`}</p>
          <OriginNote question={question} />
        </div>
        <button aria-pressed={flagged} onClick={toggleFlag}>{flagged ? 'Flagged' : 'Flag for review'}</button>
      </header>
      <Rich text={question.prompt} className="prompt" />
      <QuestionInput question={question} answer={answer} result={revealed ? result : undefined} onChange={revealed ? undefined : patch => change(s => withAnswer(s, index, patch))} />
      {practice && !revealed && (
        <>
          <PracticeTools hint={question.hint} formula={question.formula} />
          <div className="actions">
            <button className="primary" disabled={!result.answered} onClick={() => change(s => submitAnswer(s, index))}>Check answer</button>
            {answer.firstAuto !== undefined && <span className="note">Your first check is the one that counts. Retries are for learning.</span>}
          </div>
        </>
      )}
      {revealed && <CheckedAnswer session={session} index={index} />}
    </article>
  );
}

export function SessionPage({ sessionId }: { sessionId: string }) {
  const { sessions, attempts } = useStore();
  const session = sessions[sessionId];
  const elapsed = useTimer(session);
  const [confirming, setConfirming] = useState(false);
  const [discarding, setDiscarding] = useState(false);

  // The back button can return to a session that was already submitted
  const alreadyFinished = !session && attempts.some(a => a.id === sessionId);
  useEffect(() => { if (alreadyFinished) window.location.replace(`#/results/${sessionId}`); }, [alreadyFinished, sessionId]);
  if (!session) return alreadyFinished ? null : <Missing what="session" />;

  const { current, items, limitMs } = session;
  const go = (index: number) => { changeSession(session.id, s => ({ ...s, current: index })); window.scrollTo(0, 0); };
  const answered = items.filter((_, i) => progressOf(session, i) === 'complete').length;
  const left = limitMs === null ? null : limitMs - elapsed;
  const isExam = session.mode === 'exam';
  const discard = () => { window.location.hash = '#/'; deleteSession(session.id); };

  return (
    <main className="sessionPage">
      <div className="sessionBar">
        <div className="sessionTitle">
          <strong>{session.title}</strong>
          <span className="meta">{isExam ? 'Exam mode' : 'Practice mode'}, {answered} of {items.length} answered</span>
        </div>
        <div className={`timer ${left !== null && left < 5 * 60000 ? 'low' : ''}`} role="timer">
          {left === null ? `${formatDuration(elapsed)} elapsed` : `${formatDuration(left)} left`}
        </div>
        <div className="actions">
          <a className="button" href={session.examId ? '#/' : '#/bank'}>Save and exit</a>
          <button className="primary" onClick={() => setConfirming(true)}>{isExam ? 'Submit exam' : 'Finish'}</button>
        </div>
        <progress value={answered} max={items.length} aria-label="Questions answered" />
      </div>
      <div className="sessionBody">
        <div>
          <QuestionCard key={current} session={session} index={current} />
          <div className="pager">
            <button disabled={current === 0} onClick={() => go(current - 1)}>Previous</button>
            <span>{current + 1} / {items.length}</span>
            {current < items.length - 1
              ? <button onClick={() => go(current + 1)}>Next</button>
              : <button onClick={() => setConfirming(true)}>{isExam ? 'Review and submit' : 'Review and finish'}</button>}
          </div>
        </div>
        <aside>
          <NavPanel session={session} onGo={go} />
          <p className="note">Answers are saved as you type. The timer pauses when you leave this page.</p>
          <button className="quiet" onClick={() => setDiscarding(true)}>Discard this session</button>
        </aside>
      </div>
      <FinishDialog session={session} open={confirming} onClose={() => setConfirming(false)} onGo={go} />
      <Dialog
        open={discarding} title="Discard this session?" onClose={() => setDiscarding(false)}
        actions={<><button onClick={() => setDiscarding(false)}>Keep it</button><button className="danger" onClick={discard}>Discard</button></>}
      >
        <p>Your answers will be deleted and no score will be recorded.</p>
      </Dialog>
    </main>
  );
}
