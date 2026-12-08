import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import type { Origin, Question, SourceRef } from '../types';
import { formatRef } from '../content/catalog';
import { renderInlineOnly, renderRich } from '../lib/richText';

// Content comes from this repository only; typed answers are always shown as plain text
export function Rich({ text, className = '' }: { text: string; className?: string }) {
  const html = useMemo(() => renderRich(text), [text]);
  return <div className={`rich ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
}

export function Inline({ text }: { text: string }) {
  const html = useMemo(() => renderInlineOnly(text), [text]);
  return <span className="inlineRich" dangerouslySetInnerHTML={{ __html: html }} />;
}

export function Sources({ refs }: { refs: SourceRef[] }) {
  return (
    <p className="sources">
      <strong>Source:</strong> {refs.map(formatRef).join('; ')}
    </p>
  );
}

const originText: Record<Origin, (source: string) => string> = {
  verbatim: source => `Quoted from ${source}`,
  choices: source => `Quoted from ${source}. The answer choices were added.`,
  numbers: source => `Example with the original numbers from ${source}`,
};

// Tells quoted questions apart from those written for this app; the first reference is the quoted place
export function OriginNote({ question: { origin, refs } }: { question: Question }) {
  return origin ? <p className="meta origin">{originText[origin](formatRef(refs[0]))}</p> : null;
}

export function Bar({ value, label }: { value: number; label: string }) {
  return (
    <div className="bar" role="img" aria-label={`${label}: ${value}%`}>
      <span style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}

export function Stat({ value, label }: { value: ReactNode; label: string }) {
  return (
    <div className="stat">
      <span className="statValue">{value}</span>
      <span className="statLabel">{label}</span>
    </div>
  );
}

export function Missing({ what }: { what: string }) {
  return (
    <main className="page narrow">
      <h1>This {what} was not found</h1>
      <p>It may have been finished or deleted, or it was saved in another browser.</p>
      <p><a className="button primary" href="#/">Back to exams</a></p>
    </main>
  );
}

interface DialogProps { open: boolean; title: string; onClose: () => void; children: ReactNode; actions: ReactNode }

// The native dialog handles focus trapping and the Escape key
export function Dialog({ open, title, onClose, children, actions }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="dialogTitle">
      {open && (
        <>
          <h2 id="dialogTitle">{title}</h2>
          <div className="dialogBody">{children}</div>
          <div className="actions">{actions}</div>
        </>
      )}
    </dialog>
  );
}
