import type { QuestionType, TopicId } from '../types';
import { topics, typeNames } from '../content/catalog';
import { percentOf, type Tally } from '../lib/session';
import { Bar } from './ui';

type Row = [name: string, tally: Tally];

export function TallyTable({ caption, rows }: { caption: string; rows: Row[] }) {
  return (
    <table className="tally">
      <caption>{caption}</caption>
      <tbody>
        {rows.map(([name, t]) => {
          const percent = percentOf(t.earned, t.max);
          return (
            <tr key={name}>
              <th scope="row">{name}</th>
              <td>{t.earned} / {t.max}</td>
              <td className="tallyBar"><Bar value={percent} label={name} /></td>
              <td>{percent}%</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export const topicRows = (byTopic: Partial<Record<TopicId, Tally>>): Row[] =>
  (Object.entries(byTopic) as [TopicId, Tally][]).map(([id, t]) => [topics[id].name, t]);

export const typeRows = (byType: Partial<Record<QuestionType, Tally>>): Row[] =>
  (Object.keys(typeNames) as QuestionType[]).flatMap((type): Row[] => {
    const tally = byType[type];
    return tally ? [[typeNames[type], tally]] : [];
  });
