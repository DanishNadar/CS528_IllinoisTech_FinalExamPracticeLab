import { useMemo, useState } from 'react';
import type { Mode, QuestionType, TopicId } from '../types';
import { ProcedureTable } from '../components/ProcedureTable';
import { bankQuestions, mocks } from '../content';
import { areas, topicIds, topics, typeNames } from '../content/catalog';
import { families } from '../content/families';
import { openDrill } from '../lib/launch';
import { buildDrill } from '../lib/session';
import { computeStats, masteryStreak } from '../lib/stats';
import { useStore } from '../lib/storage';

const counts = [5, 10, 15, 20, 30];
const rsaCount = 5;
const quotedCount = bankQuestions.filter(q => q.origin).length;
const rsaFamilies = families.filter(f => f.topic === 'rsa');

interface ChipsProps<T extends string> { label: string; options: { id: T; name: string }[]; chosen: T[]; onChange: (chosen: T[]) => void }

function Chips<T extends string>({ label, options, chosen, onChange }: ChipsProps<T>) {
  const toggle = (id: T) => onChange(chosen.includes(id) ? chosen.filter(x => x !== id) : [...chosen, id]);
  return (
    <div className="chips" role="group" aria-label={label}>
      {options.map(({ id, name }) => (
        <label key={id} className={chosen.includes(id) ? 'selected' : ''}><input type="checkbox" checked={chosen.includes(id)} onChange={() => toggle(id)} />{name}</label>
      ))}
    </div>
  );
}

function RsaDrill() {
  const [chosen, setChosen] = useState(rsaFamilies.map(f => f.id));
  const start = () => openDrill('RSA drill', buildDrill({ topics: ['rsa'], types: ['written'], count: rsaCount, pool: [], familyIds: chosen }));
  return (
    <section className="card featured">
      <h2>RSA drill</h2>
      <p>The highest-priority skill for this final. Each drill has {rsaCount} problems with new numbers. After you check one, choose &ldquo;Try new numbers&rdquo; to add as many more as you want.</p>
      <Chips label="RSA problem types" options={rsaFamilies} chosen={chosen} onChange={setChosen} />
      <div className="actions"><button className="primary" disabled={!chosen.length} onClick={start}>Start RSA drill</button></div>
    </section>
  );
}

function Generator() {
  const [chosen, setChosen] = useState<TopicId[]>(['rsa', 'dh', 'garbled', 'ot']);
  const [types, setTypes] = useState<QuestionType[]>(['tf', 'mc', 'written']);
  const [count, setCount] = useState(10);
  const [mode, setMode] = useState<Mode>('practice');
  const [withMocks, setWithMocks] = useState(false);
  const [onlyQuoted, setOnlyQuoted] = useState(false);
  const pool = useMemo(() => [...bankQuestions, ...(withMocks ? mocks.flatMap(m => m.questions) : [])].filter(q => !onlyQuoted || q.origin), [withMocks, onlyQuoted]);
  const unlimited = !onlyQuoted && types.includes('written') && families.some(f => chosen.includes(f.topic));
  const matching = pool.filter(q => chosen.includes(q.topic) && types.includes(q.type)).length;
  const start = () => {
    const title = chosen.length === 1 ? topics[chosen[0]].name : chosen.length === topicIds.length ? 'all topics' : `${chosen.length} topics`;
    openDrill(`Practice: ${title}`, buildDrill({ topics: chosen, types, count, pool, familyIds: onlyQuoted ? [] : undefined }), mode);
  };
  return (
    <section className="card">
      <h2>Build a session</h2>
      <fieldset>
        <legend>Topics</legend>
        {Object.entries(areas).map(([id, area]) => (
          <div key={id} className="topicRow">
            <h3>{area.name}</h3>
            <Chips label={area.name} options={topicIds.filter(t => topics[t].area === id).map(t => ({ id: t, name: topics[t].name }))} chosen={chosen} onChange={setChosen} />
          </div>
        ))}
        <div className="actions"><button className="quiet" onClick={() => setChosen(topicIds)}>Select all</button><button className="quiet" onClick={() => setChosen([])}>Clear</button></div>
      </fieldset>
      <fieldset>
        <legend>Question types</legend>
        <Chips label="Question types" options={(Object.keys(typeNames) as QuestionType[]).map(id => ({ id, name: typeNames[id] }))} chosen={types} onChange={setTypes} />
      </fieldset>
      <div className="selectRow">
        <label>Questions <select value={count} onChange={e => setCount(Number(e.target.value))}>{counts.map(c => <option key={c}>{c}</option>)}</select></label>
        <label>Mode <select value={mode} onChange={e => setMode(e.target.value as Mode)}><option value="practice">Practice: feedback after each question</option><option value="exam">Exam: feedback at the end</option></select></label>
      </div>
      <label className="check"><input type="checkbox" checked={onlyQuoted} onChange={e => setOnlyQuoted(e.target.checked)} /> <span>Only questions and examples taken directly from the slides and assignments</span></label>
      <label className="check"><input type="checkbox" checked={withMocks} onChange={e => setWithMocks(e.target.checked)} /> <span>Include mock exam questions. Leave this off to keep the mocks unseen.</span></label>
      {!unlimited && matching === 0 && <p className="problem">No questions match. Choose at least one topic and one question type.</p>}
      {!unlimited && matching > 0 && matching < count && <p className="note">Only {matching} questions match, so the session will be shorter. Add topics or question types for more.</p>}
      <div className="actions"><button className="primary" disabled={!unlimited && matching === 0} onClick={start}>Start session</button></div>
    </section>
  );
}

export function Bank() {
  const { attempts } = useStore();
  const stats = useMemo(() => computeStats(attempts), [attempts]);
  return (
    <main className="page">
      <h1>Question bank</h1>
      <p className="lead">{bankQuestions.length} fixed questions, including all {quotedCount} taken directly from the slides and assignments, plus {families.length} problem types that can be generated with new numbers.</p>
      <RsaDrill />
      <Generator />
      <section>
        <h2>Drill one procedure</h2>
        <p>Each drill has {masteryStreak} problems. A procedure is mastered after {masteryStreak} full scores in a row.</p>
        <ProcedureTable procedures={stats.procedures} />
      </section>
    </main>
  );
}
