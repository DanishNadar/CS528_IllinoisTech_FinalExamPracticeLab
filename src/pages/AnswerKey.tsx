import { Solution } from '../components/Solution';
import { Missing, OriginNote, Rich } from '../components/ui';
import { examById } from '../content';
import { topics } from '../content/catalog';
import { examName } from '../lib/session';
import { useStore } from '../lib/storage';

export function AnswerKey({ examId }: { examId: string }) {
  const exam = examById(examId);
  const { sessions } = useStore();
  if (!exam) return <Missing what="exam" />;

  const running = Object.values(sessions).find(s => s.examId === exam.id && s.mode === 'exam');
  if (running) {
    return (
      <main className="page narrow">
        <h1>Finish your exam first</h1>
        <p>You have {exam.number} in progress in exam mode. The answer key opens after you submit or discard it.</p>
        <p className="actions"><a className="button primary" href={`#/session/${running.id}`}>Continue the exam</a><a className="button" href="#/">Back</a></p>
      </main>
    );
  }
  return (
    <main className="page narrow">
      <p className="meta">Answer key</p>
      <h1>{examName(exam)}</h1>
      <div className="actions"><a className="button" href={`#/exam/${exam.id}`}>Take it</a><button onClick={() => window.print()}>Print</button></div>
      <ol className="reviewList">
        {exam.questions.map((q, i) => (
          <li key={q.id} className="card reviewItem">
            <div className="questionHead"><h2>Question {i + 1}</h2><span className="meta">{q.points} point{q.points === 1 ? '' : 's'}, {topics[q.topic].name}</span></div>
            <OriginNote question={q} />
            <Rich text={q.prompt} className="prompt" />
            {q.type === 'written' && <ol className="parts">{q.parts.map((p, n) => <li key={n}><Rich text={p.prompt} /></li>)}</ol>}
            <Solution question={q} />
          </li>
        ))}
      </ol>
    </main>
  );
}
