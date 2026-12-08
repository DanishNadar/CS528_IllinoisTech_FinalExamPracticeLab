import { useMemo } from 'react';
import type { AreaId, Exam, Session } from '../types';
import { Bar, Stat } from '../components/ui';
import { assignments, mocks, slideSets } from '../content';
import { areas, topics } from '../content/catalog';
import { openMistakeDrill } from '../lib/launch';
import { formatDuration, percentOf, progressOf } from '../lib/session';
import { computeStats, mistakeDrillSize, type ExamRecord } from '../lib/stats';
import { useStore } from '../lib/storage';

const difficultyNames = ['', 'introductory', 'moderate', 'hard'];

const pointsOf = (exam: Exam) => exam.questions.reduce((sum, q) => sum + q.points, 0);

// Weighted by points, so written problems count more
const difficultyOf = (exam: Exam) =>
  difficultyNames[Math.round(exam.questions.reduce((sum, q) => sum + q.difficulty * q.points, 0) / pointsOf(exam))];

function topicMix(exam: Exam): string {
  const points = new Map<AreaId, number>();
  for (const q of exam.questions) points.set(topics[q.topic].area, (points.get(topics[q.topic].area) ?? 0) + q.points);
  return [...points].sort((a, b) => b[1] - a[1]).map(([id, p]) => `${areas[id].name.replace(/ \(.*/, '')} ${Math.round(percentOf(p, pointsOf(exam)))}%`).join(', ');
}

function ExamCard({ exam, record, session }: { exam: Exam; record?: ExamRecord; session?: Session }) {
  return (
    <article className={`card examCard ${exam.id === 'a3' ? 'featured' : ''}`}>
      <p className="meta">{exam.number}</p>
      <h3>{exam.title}</h3>
      <p>{exam.blurb}</p>
      <p className="meta">{exam.questions.length} questions, {pointsOf(exam)} points, {exam.minutes} minutes, {difficultyOf(exam)} difficulty<br />{topicMix(exam)}</p>
      <dl className="record">
        <div><dt>Best</dt><dd>{record ? `${record.best}%` : 'Not taken'}</dd></div>
        <div><dt>Latest</dt><dd>{record ? `${record.last}%` : 'Not taken'}</dd></div>
        <div><dt>Attempts</dt><dd>{record?.count ?? 0}</dd></div>
      </dl>
      <div className="actions">
        {session && <a className="button primary" href={`#/session/${session.id}`}>Continue</a>}
        <a className={`button ${session ? '' : 'primary'}`} href={`#/exam/${exam.id}`}>{session ? 'Start new' : record ? 'Retake' : 'Start'}</a>
        <a className="button" href={`#/key/${exam.id}`}>Answer key</a>
      </div>
    </article>
  );
}

function OpenSessions({ sessions }: { sessions: Session[] }) {
  return (
    <section>
      <h2>In progress</h2>
      <ul className="rowList">
        {sessions.map(s => {
          const done = s.items.filter((_, i) => progressOf(s, i) === 'complete').length;
          return (
            <li key={s.id}>
              <div><strong>{s.title}</strong><span className="meta">{s.mode === 'exam' ? 'Exam' : 'Practice'} mode, {done} of {s.items.length} answered, {formatDuration(s.elapsedMs)} used</span></div>
              <a className="button primary" href={`#/session/${s.id}`}>Continue</a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function Home() {
  const { attempts, sessions } = useStore();
  const stats = useMemo(() => computeStats(attempts), [attempts]);
  const open = Object.values(sessions).sort((a, b) => b.startedAt.localeCompare(a.startedAt));
  const weakest = stats.ranked[0];
  const card = (exam: Exam) => <ExamCard key={exam.id} exam={exam} record={stats.exams[exam.id]} session={open.find(s => s.examId === exam.id)} />;

  return (
    <main className="page">
      <section className="hero">
        <div>
          <h1>CS 528 Practice Lab</h1>
          <p className="lead">Illinois Tech · Data Privacy &amp; Security · Final Preparation</p>
          <p>Work through the assignments and the questions asked on the slides first, then take the six mock finals. Every answer comes with a worked solution and the PDF pages it is based on.</p>
          <div className="actions">
            <a className="button primary" href="#/exam/a3">Start with Assignment 3</a>
            <a className="button" href="#/bank">Drill RSA</a>
          </div>
        </div>
        {stats.attempts > 0 && (
          <div className="stats">
            <Stat value={`${percentOf(stats.overall.earned, stats.overall.max)}%`} label="Accuracy" />
            <Stat value={stats.answered} label="Questions answered" />
            <Stat value={stats.personalBest ? `${stats.personalBest.percent}%` : 'None yet'} label="Best exam score" />
            <Stat value={formatDuration(stats.timeMs)} label="Time spent" />
          </div>
        )}
      </section>
      {open.length > 0 && <OpenSessions sessions={open} />}
      {stats.mistakes.length > 0 && (
        <section className="card weakSpot">
          <div>
            <h2>{stats.mistakes.length} question{stats.mistakes.length === 1 ? '' : 's'} to fix</h2>
            <p>Calculation problems come back with new numbers. A question leaves this list once you get it fully right.</p>
            {weakest && <><p className="meta">Weakest topic: {topics[weakest.topic].name}, {weakest.percent}%</p><Bar value={weakest.percent} label={topics[weakest.topic].name} /></>}
          </div>
          <button className="primary" onClick={() => openMistakeDrill(stats.mistakes.slice(0, mistakeDrillSize).map(m => m.item))}>Drill my mistakes</button>
        </section>
      )}
      <section>
        <h2>Assignments</h2>
        <p className="note">Quoted from the three assignments. Steps that need a computer are left out.</p>
        <div className="examGrid">{assignments.map(card)}</div>
      </section>
      <section>
        <h2>Questions asked on the slides</h2>
        <p className="note">Every question is quoted from the lecture slides, with the original numbers. The chapters that matter most for the final come first.</p>
        <div className="examGrid">{slideSets.map(card)}</div>
      </section>
      <section>
        <h2>Mock finals</h2>
        <p className="note">All six have the same format and similar difficulty. Some multiple choice questions are quoted from the materials and say so. The rest were written for this app from the slides and assignments. They are not past exams.</p>
        <div className="examGrid">{mocks.map(card)}</div>
      </section>
    </main>
  );
}
