import { Inline, Rich, Sources } from '../components/ui';
import { corrections, type Correction } from '../content/corrections';

function CorrectionList({ items }: { items: Correction[] }) {
  return (
    <ul className="reviewList">
      {items.map(c => (
        <li key={c.title} className="card">
          <h3>{c.title}</h3>
          <p><strong>On the slide:</strong> <Inline text={c.slide} /></p>
          <div><strong>Checked:</strong><Rich text={c.verified} /></div>
          <Sources refs={c.refs} />
        </li>
      ))}
    </ul>
  );
}

export function Notes() {
  return (
    <main className="page narrow">
      <h1>Lecture corrections</h1>
      <p className="lead">Checking every calculation turned up these differences from the slides. The app always uses the checked version.</p>
      <p>If one of these comes up on the exam, show your calculation so the grader can follow it. It is also worth asking your instructor beforehand.</p>
      <h2>These can change an answer</h2>
      <CorrectionList items={corrections.filter(c => c.matters)} />
      <h2>Small slips</h2>
      <CorrectionList items={corrections.filter(c => !c.matters)} />
    </main>
  );
}
