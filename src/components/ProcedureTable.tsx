import { topics } from '../content/catalog';
import { openDrill } from '../lib/launch';
import { newSeed } from '../lib/rng';
import { masteryStreak, type Procedure } from '../lib/stats';

const statusOf = (p: Procedure): string => (p.mastered ? 'Mastered' : p.tries ? `${p.streak} of ${masteryStreak} in a row` : 'Not tried');
const drill = (p: Procedure) => openDrill(`Drill: ${p.name}`, Array.from({ length: masteryStreak }, () => ({ family: p.id, seed: newSeed() })));

export function ProcedureTable({ procedures }: { procedures: Procedure[] }) {
  return (
    <div className="tableWrap">
      <table className="procedures">
        <thead><tr><th scope="col">Procedure</th><th scope="col">Topic</th><th scope="col">Status</th><th scope="col">Practice</th></tr></thead>
        <tbody>
          {procedures.map(p => (
            <tr key={p.id}>
              <th scope="row">{p.name}</th>
              <td>{topics[p.topic].name}</td>
              <td><span className={`tag ${p.mastered ? 'correct' : p.tries ? 'partial' : ''}`}>{statusOf(p)}</span></td>
              <td><button aria-label={`Drill ${p.name}`} onClick={() => drill(p)}>Drill</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
