import { useMemo, useRef, useState } from 'react';
import type { Attempt } from '../types';
import { ProcedureTable } from '../components/ProcedureTable';
import { TallyTable, topicRows, typeRows } from '../components/TallyTable';
import { Dialog, Inline, Stat } from '../components/ui';
import { resolveItem } from '../content';
import { topics } from '../content/catalog';
import { openMistakeDrill } from '../lib/launch';
import { formatDuration, percentOf } from '../lib/session';
import { attemptScore, computeStats, mistakeDrillSize, type Mistake } from '../lib/stats';
import { clearProgress, deleteAttempt, exportText, importText, useStore } from '../lib/storage';

function History({ attempts }: { attempts: Attempt[] }) {
  const [removing, setRemoving] = useState<Attempt | null>(null);
  const ordered = [...attempts].sort((a, b) => b.finishedAt.localeCompare(a.finishedAt));
  const remove = () => {
    if (removing) deleteAttempt(removing.id);
    setRemoving(null);
  };
  return (
    <>
      <div className="tableWrap">
        <table>
          <thead><tr><th scope="col">Date</th><th scope="col">Session</th><th scope="col">Mode</th><th scope="col">Score</th><th scope="col">Time</th><th scope="col">Actions</th></tr></thead>
          <tbody>
            {ordered.map(a => (
              <tr key={a.id}>
                <td>{new Date(a.finishedAt).toLocaleDateString()}</td>
                <td>{a.title}</td>
                <td>{a.mode === 'exam' ? 'Exam' : 'Practice'}</td>
                <td>{attemptScore(a).percent}%</td>
                <td>{formatDuration(a.elapsedMs)}</td>
                <td className="rowActions"><a href={`#/results/${a.id}`}>Review</a> <button className="link" aria-label={`Delete ${a.title}`} onClick={() => setRemoving(a)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Dialog
        open={!!removing} title="Delete this result?" onClose={() => setRemoving(null)}
        actions={<><button onClick={() => setRemoving(null)}>Keep it</button><button className="danger" onClick={remove}>Delete</button></>}
      >
        <p>{removing?.title} will be removed from your history and statistics.</p>
      </Dialog>
    </>
  );
}

function MistakeList({ mistakes }: { mistakes: Mistake[] }) {
  if (!mistakes.length) return <p>No open mistakes.</p>;
  return (
    <>
      <div className="actions"><button className="primary" onClick={() => openMistakeDrill(mistakes.slice(0, mistakeDrillSize).map(m => m.item))}>Drill my mistakes</button></div>
      <ul className="rowList">
        {mistakes.map(m => (
          <li key={m.key}>
            <div><Inline text={resolveItem(m.item).prompt.split('\n')[0]} /><span className="meta">{topics[m.topic].name}, latest result {m.earned} of {m.max}</span></div>
            <button onClick={() => openMistakeDrill([m.item])}>Practice</button>
          </li>
        ))}
      </ul>
    </>
  );
}

function downloadBackup() {
  const url = URL.createObjectURL(new Blob([exportText()], { type: 'application/json' }));
  const link = Object.assign(document.createElement('a'), { href: url, download: `cs528-progress-${new Date().toISOString().slice(0, 10)}.json` });
  link.click();
  URL.revokeObjectURL(url);
}

function Backup() {
  const fileInput = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState('');
  const [clearing, setClearing] = useState(false);
  const load = async (file: File | undefined) => {
    if (!file) return;
    const result = importText(await file.text());
    setMessage(result ? `Imported ${result.attempts} results and ${result.sessions} open sessions.` : 'This file is not a backup from this app. Nothing was changed.');
    if (fileInput.current) fileInput.current.value = '';
  };
  const erase = () => {
    clearProgress();
    setClearing(false);
    setMessage('All progress was erased.');
  };
  return (
    <section>
      <h2>Backup</h2>
      <p>Your progress is stored only in this browser. Export a file to keep a copy or move to another device. Importing adds to what is already here.</p>
      <div className="actions">
        <button onClick={downloadBackup}>Export backup</button>
        <button onClick={() => fileInput.current?.click()}>Import backup</button>
        <button className="danger" onClick={() => setClearing(true)}>Erase all progress</button>
      </div>
      <input ref={fileInput} type="file" accept="application/json,.json" hidden aria-label="Backup file" onChange={e => void load(e.target.files?.[0])} />
      <p role="status">{message}</p>
      <Dialog
        open={clearing} title="Erase all progress?" onClose={() => setClearing(false)}
        actions={<><button onClick={() => setClearing(false)}>Keep it</button><button className="danger" onClick={erase}>Erase</button></>}
      >
        <p>This deletes every result and open session in this browser. Export a backup first if you may want it later.</p>
      </Dialog>
    </section>
  );
}

export function ProgressPage() {
  const { attempts } = useStore();
  const stats = useMemo(() => computeStats(attempts), [attempts]);
  const { ranked, personalBest } = stats;
  const describe = (entry: (typeof ranked)[number] | undefined) => (entry ? `${topics[entry.topic].name} (${entry.percent}%)` : 'not enough answers yet');

  return (
    <main className="page">
      <h1>Progress</h1>
      {stats.attempts === 0 ? (
        <p className="lead">Nothing to show yet. Finish an exam or a practice session and your results will appear here.</p>
      ) : (
        <>
          <div className="stats">
            <Stat value={`${percentOf(stats.overall.earned, stats.overall.max)}%`} label="Accuracy" />
            <Stat value={stats.answered} label="Questions answered" />
            <Stat value={personalBest ? `${personalBest.percent}%` : 'None yet'} label={personalBest ? `Personal best, ${personalBest.title}` : 'Personal best'} />
            <Stat value={formatDuration(stats.timeMs)} label="Time spent" />
          </div>
          <p><strong>Strongest topic:</strong> {describe(ranked.length > 1 ? ranked[ranked.length - 1] : undefined)}<br /><strong>Weakest topic:</strong> {describe(ranked[0])}</p>
          <div className="tallies">
            <TallyTable caption="Accuracy by question type" rows={typeRows(stats.byType)} />
            <TallyTable caption="Accuracy by topic" rows={topicRows(stats.byTopic)} />
          </div>
          <section><h2>Questions to fix</h2><MistakeList mistakes={stats.mistakes} /></section>
          <section><h2>History</h2><History attempts={attempts} /></section>
        </>
      )}
      <section><h2>Mathematical procedures</h2><ProcedureTable procedures={stats.procedures} /></section>
      <Backup />
    </main>
  );
}
