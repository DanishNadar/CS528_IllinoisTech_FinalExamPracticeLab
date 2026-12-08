import { useEffect, useSyncExternalStore } from 'react';
import { Missing } from './components/ui';
import { updateStore, useSaveFailed, useStore } from './lib/storage';
import { AnswerKey } from './pages/AnswerKey';
import { Bank } from './pages/Bank';
import { ExamSetup } from './pages/ExamSetup';
import { Home } from './pages/Home';
import { Notes } from './pages/Notes';
import { ProgressPage } from './pages/ProgressPage';
import { Results } from './pages/Results';
import { SessionPage } from './pages/SessionPage';

const subscribeHash = (listener: () => void) => {
  window.addEventListener('hashchange', listener);
  return () => window.removeEventListener('hashchange', listener);
};
const useHash = () => useSyncExternalStore(subscribeHash, () => window.location.hash);

const links = [['#/', 'Exams'], ['#/bank', 'Question bank'], ['#/progress', 'Progress'], ['#/notes', 'Lecture corrections']];

function Page({ name, id }: { name: string; id: string }) {
  switch (name) {
    case '': return <Home />;
    case 'exam': return <ExamSetup key={id} examId={id} />;
    case 'session': return <SessionPage key={id} sessionId={id} />;
    case 'results': return <Results key={id} attemptId={id} />;
    case 'key': return <AnswerKey key={id} examId={id} />;
    case 'bank': return <Bank />;
    case 'progress': return <ProgressPage />;
    case 'notes': return <Notes />;
    default: return <Missing what="page" />;
  }
}

export function App() {
  const hash = useHash();
  const [name = '', id = ''] = hash.replace(/^#\/?/, '').split('/');
  const { theme } = useStore();
  const saveFailed = useSaveFailed();
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => { window.scrollTo(0, 0); }, [name, id]);
  const next = theme === 'dark' ? 'light' : 'dark';

  return (
    <>
      <header className="topBar">
        <a className="brand" href="#/"><span className="brandMark" aria-hidden="true">528</span> CS 528 Practice Lab</a>
        <nav aria-label="Main">
          {links.map(([href, label]) => {
            const active = href === `#/${name}`;
            return <a key={href} href={href} aria-current={active ? 'page' : undefined}>{label}</a>;
          })}
        </nav>
        <button className="quiet" onClick={() => updateStore(s => ({ ...s, theme: next }))}>{next === 'light' ? 'Light theme' : 'Dark theme'}</button>
      </header>
      {saveFailed && <p className="banner warning" role="alert">Your browser did not save the latest change. Its storage may be full or blocked. Export a backup on the Progress page before you close this tab.</p>}
      <Page name={name} id={id} />
    </>
  );
}
