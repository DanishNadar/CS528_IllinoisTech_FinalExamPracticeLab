import type { Answer, Field, Question, SelfField, WrittenQuestion } from '../types';
import { Inline, Rich, Sources } from './ui';

interface Props {
  question: Question;
  answer?: Answer;
  // Present when the student may score open-ended parts
  onSelfCheck?: (key: string, checks: boolean[]) => void;
}

function answerText(field: Field): string {
  switch (field.kind) {
    case 'int': return field.mod ? `$${field.answer}$ (or any integer congruent to it modulo $${field.mod}$)` : `$${field.answer}$`;
    case 'num': return `$${Number(field.answer.toPrecision(7))}$`;
    case 'expr': return `$${field.answer.replaceAll('*', '').replace(/\^\(([^()]*)\)/g, '^{$1}')}$`;
    case 'text': return `\`${field.answer}\``;
    case 'choice': return field.answer;
    case 'self': return 'See the model answer';
  }
}

function SelfAssessment({ field, answer, onSelfCheck }: { field: SelfField; answer?: Answer; onSelfCheck?: Props['onSelfCheck'] }) {
  const checks = answer?.selfChecks?.[field.key];
  const written = !!answer?.fields?.[field.key]?.trim();
  const earned = field.rubric.reduce((sum, item, i) => sum + (checks?.[i] ? item.points : 0), 0);
  const toggle = (index: number) => onSelfCheck?.(field.key, field.rubric.map((_, i) => (i === index ? !checks?.[i] : !!checks?.[i])));
  return (
    <section className="selfBox">
      <h4>Model answer: <Inline text={field.label} /></h4>
      <Rich text={field.model} />
      <h4>Rubric ({field.points} point{field.points === 1 ? '' : 's'}, self-assessed)</h4>
      <ul className="rubric">
        {field.rubric.map((item, i) => (
          <li key={item.text}>
            {onSelfCheck && written
              ? <label><input type="checkbox" checked={!!checks?.[i]} onChange={() => toggle(i)} /> <span><Inline text={item.text} /> ({item.points})</span></label>
              : <span><Inline text={item.text} /> ({item.points})</span>}
          </li>
        ))}
      </ul>
      {onSelfCheck && written && (checks
        ? <p className="note">You gave yourself {earned} of {field.points}.</p>
        : <p className="note">Compare your answer with the model and check each point you covered. <button className="link" onClick={() => onSelfCheck(field.key, field.rubric.map(() => false))}>I covered none of them</button></p>)}
      {onSelfCheck && !written && <p className="note">You left this part blank, so it scores 0.</p>}
    </section>
  );
}

function WrittenSolution({ question, answer, onSelfCheck }: Props & { question: WrittenQuestion }) {
  const fields = question.parts.flatMap(p => p.fields);
  return (
    <>
      {question.formula && <><h4>Formula</h4><Rich text={question.formula} /></>}
      {question.steps.length > 0 && (
        <>
          <h4>Worked solution</h4>
          <ol className="steps">
            {question.steps.map(step => (
              <li key={step.title}><strong><Inline text={step.title} /></strong><Rich text={step.body} /></li>
            ))}
          </ol>
        </>
      )}
      {fields.some(f => f.kind !== 'self') && (
        <>
          <h4>Final answers and partial credit</h4>
          <div className="tableWrap">
            <table>
              <thead><tr><th scope="col">Value</th><th scope="col">Answer</th><th scope="col">Points</th></tr></thead>
              <tbody>
                {fields.map(f => <tr key={f.key}><td><Inline text={f.label} /></td><td><Inline text={answerText(f)} /></td><td>{f.points}</td></tr>)}
              </tbody>
            </table>
          </div>
        </>
      )}
      {fields.filter((f): f is SelfField => f.kind === 'self').map(f => <SelfAssessment key={f.key} field={f} answer={answer} onSelfCheck={onSelfCheck} />)}
      {question.mistakes.length > 0 && <><h4>Common mistakes</h4><ul>{question.mistakes.map(m => <li key={m}><Inline text={m} /></li>)}</ul></>}
      {question.transfer && <><h4>If the question changes</h4><Rich text={question.transfer} /></>}
    </>
  );
}

export function Solution(props: Props) {
  const { question } = props;
  return (
    <div className="solution">
      {question.type === 'tf' && (
        <>
          <p><strong>Answer: {question.answer ? 'True' : 'False'}.</strong></p>
          <Rich text={question.why} />
          {question.corrected && <><h4>Corrected statement</h4><Rich text={question.corrected} /></>}
        </>
      )}
      {question.type === 'mc' && (
        <ul className="choiceReasons">
          {question.choices.map(c => (
            <li key={c.id} className={c.id === question.answer ? 'right' : ''}>
              <strong>{c.id}. <Inline text={c.text} /></strong>
              <Rich text={c.why} />
            </li>
          ))}
        </ul>
      )}
      {question.type === 'written' && <WrittenSolution {...props} question={question} />}
      {question.note && <div className="remark"><strong>Note</strong><Rich text={question.note} /></div>}
      <Sources refs={question.refs} />
    </div>
  );
}
