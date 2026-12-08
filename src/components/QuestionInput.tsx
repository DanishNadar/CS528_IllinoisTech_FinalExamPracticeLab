import { useId } from 'react';
import type { Answer, Field, Question, WrittenQuestion } from '../types';
import { inputProblem, type FieldResult, type QuestionResult } from '../lib/grading';
import { Inline, Rich } from './ui';

interface Props {
  question: Question;
  answer: Answer;
  // Present once the answer has been checked or the exam was submitted
  result?: QuestionResult;
  onChange?: (patch: Partial<Answer>) => void;
}

interface OptionProps { name: string; value: string; text: string; letter?: string; selected: boolean; mark?: 'right' | 'wrong'; locked: boolean; onPick?: () => void }

function Option({ name, value, text, letter, selected, mark, locked, onPick }: OptionProps) {
  return (
    <label className={`option ${selected ? 'selected' : ''} ${mark ?? ''}`}>
      <input type="radio" name={name} value={value} checked={selected} disabled={locked} onChange={onPick ?? (() => {})} />
      {letter && <span className="letter">{letter}</span>}
      <span className="optionText"><Inline text={text} /></span>
      {mark && <span className="mark">{mark === 'right' ? 'Correct answer' : 'Your answer'}</span>}
    </label>
  );
}

const markFor = (value: string, correct: string, picked: string | undefined, revealed: boolean) =>
  (!revealed ? undefined : value === correct ? 'right' as const : value === picked ? 'wrong' as const : undefined);

const placeholders: Record<string, string> = { int: 'integer', num: 'number or fraction', expr: 'expression', text: 'answer' };
const statusText: Record<string, string> = { correct: 'Correct', wrong: 'Incorrect', blank: 'Blank', self: 'Self-assessed' };

function FieldInput({ field, value, result, locked, onValue }: { field: Field; value: string; result?: FieldResult; locked: boolean; onValue?: (value: string) => void }) {
  const id = useId();
  const status = result && <span className={`fieldStatus ${result.status}`}>{statusText[result.status]}{field.kind !== 'self' && `, ${result.earned}/${result.max}`}</span>;

  if (field.kind === 'choice') {
    return (
      <fieldset className="field wide">
        <legend><Inline text={field.label} /> <Points value={field.points} /> {status}</legend>
        <div className="options compact">
          {field.options.map(option => (
            <Option key={option} name={id} value={option} text={option} selected={value === option} locked={locked} mark={markFor(option, field.answer, value, !!result)} onPick={() => onValue?.(option)} />
          ))}
        </div>
      </fieldset>
    );
  }
  if (field.kind === 'self') {
    return (
      <div className="field wide">
        <label htmlFor={id}><Inline text={field.label} /> <Points value={field.points} /> {status}</label>
        <textarea id={id} rows={5} value={value} readOnly={locked} placeholder="Write your answer. You will score it yourself against a rubric." onChange={e => onValue?.(e.target.value)} />
      </div>
    );
  }
  const problem = inputProblem(field, value);
  return (
    <div className="field">
      <label htmlFor={id}><Inline text={field.label} /> <Points value={field.points} /></label>
      <input
        id={id} type="text" value={value} readOnly={locked} autoComplete="off" autoCapitalize="off" spellCheck={false}
        className={result?.status ?? ''} placeholder={placeholders[field.kind]} aria-invalid={!!problem} aria-describedby={problem ? `${id}-problem` : undefined}
        onChange={e => onValue?.(e.target.value)}
      />
      {status}
      {problem && <span className="problem" id={`${id}-problem`}>{problem}</span>}
    </div>
  );
}

const Points = ({ value }: { value: number }) => <span className="points">{value} pt{value === 1 ? '' : 's'}</span>;

function WrittenInput({ question, answer, result, onChange }: Props & { question: WrittenQuestion }) {
  const reasoningId = useId();
  const locked = !onChange;
  const values = answer.fields ?? {};
  return (
    <>
      <ol className="parts">
        {question.parts.map((part, i) => (
          <li key={i}>
            <Rich text={part.prompt} />
            <div className="fields">
              {part.fields.map(field => (
                <FieldInput key={field.key} field={field} value={values[field.key] ?? ''} result={result?.fields[field.key]} locked={locked} onValue={value => onChange?.({ fields: { ...values, [field.key]: value } })} />
              ))}
            </div>
          </li>
        ))}
      </ol>
      {(!locked || answer.reasoning) && (
        <div className="field wide reasoning">
          <label htmlFor={reasoningId}>Your work <span className="points">optional, not graded</span></label>
          <textarea id={reasoningId} rows={3} value={answer.reasoning ?? ''} readOnly={locked} placeholder="Write out your steps as you would on paper." onChange={e => onChange?.({ reasoning: e.target.value })} />
        </div>
      )}
    </>
  );
}

export function QuestionInput(props: Props) {
  const { question, answer, result, onChange } = props;
  const name = useId();
  if (question.type === 'written') return <WrittenInput {...props} question={question} />;
  const choices = question.type === 'tf'
    ? [{ id: 'true', text: 'True' }, { id: 'false', text: 'False' }]
    : question.choices;
  return (
    <div className={`options ${question.type === 'tf' ? 'compact' : ''}`} role="radiogroup" aria-label="Answer choices">
      {choices.map(choice => (
        <Option
          key={choice.id} name={name} value={choice.id} text={choice.text} letter={question.type === 'mc' ? choice.id : undefined}
          selected={answer.value === choice.id} locked={!onChange} mark={markFor(choice.id, String(question.answer), answer.value, !!result)}
          onPick={() => onChange?.({ value: choice.id })}
        />
      ))}
    </div>
  );
}
