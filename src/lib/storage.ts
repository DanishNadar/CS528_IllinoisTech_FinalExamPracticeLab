import { useSyncExternalStore } from 'react';
import type { Attempt, Session, Store } from '../types';
import { isKnownItem } from '../content';

export const storageKey = 'cs528-lab-v1';
const emptyStore = (): Store => ({ version: 1, theme: 'dark', sessions: {}, attempts: [] });

const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);

function isSession(x: unknown): x is Session {
  return isObject(x) && typeof x.id === 'string' && typeof x.title === 'string' && (x.mode === 'practice' || x.mode === 'exam')
    && Array.isArray(x.items) && x.items.length > 0 && x.items.every(i => isObject(i) && isKnownItem(i as never))
    && isObject(x.answers) && Object.values(x.answers).every(isObject) && Array.isArray(x.flags)
    && typeof x.current === 'number' && x.current >= 0 && x.current < x.items.length
    && typeof x.startedAt === 'string' && typeof x.elapsedMs === 'number' && (x.limitMs === null || typeof x.limitMs === 'number');
}

const isAttempt = (x: unknown): x is Attempt => isSession(x) && typeof (x as Attempt).finishedAt === 'string';

// Drops damaged or outdated records instead of failing; returns null when the text is not a backup at all
export function parseStore(text: string): Store | null {
  try {
    const data: unknown = JSON.parse(text);
    if (!isObject(data) || data.version !== 1 || !isObject(data.sessions) || !Array.isArray(data.attempts)) return null;
    return {
      version: 1,
      theme: data.theme === 'light' ? 'light' : 'dark',
      sessions: Object.fromEntries(Object.entries(data.sessions).filter(([id, s]) => isSession(s) && s.id === id)) as Record<string, Session>,
      attempts: data.attempts.filter(isAttempt),
    };
  } catch {
    return null;
  }
}

function readStorage(): Store {
  try {
    return parseStore(localStorage.getItem(storageKey) ?? '') ?? emptyStore();
  } catch {
    return emptyStore();
  }
}

let current: Store | null = null;
let saveFailed = false;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach(listener => listener());

export function getStore(): Store {
  current ??= readStorage();
  return current;
}

export function updateStore(change: (store: Store) => Store): void {
  current = change(getStore());
  try {
    localStorage.setItem(storageKey, JSON.stringify(current));
    saveFailed = false;
  } catch {
    saveFailed = true;
  }
  notify();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// Another tab saved something, so reload it rather than overwrite it later
export function watchOtherTabs(): void {
  window.addEventListener('storage', event => {
    if (event.key !== storageKey && event.key !== null) return;
    current = readStorage();
    notify();
  });
}

export const useStore = (): Store => useSyncExternalStore(subscribe, getStore);
export const useSaveFailed = (): boolean => useSyncExternalStore(subscribe, () => saveFailed);

export const putSession = (session: Session): void =>
  updateStore(s => ({ ...s, sessions: { ...s.sessions, [session.id]: session } }));

// Applies to the latest saved session, so a timer tick never overwrites an answer
export const changeSession = (id: string, change: (session: Session) => Session): void =>
  updateStore(s => (s.sessions[id] ? { ...s, sessions: { ...s.sessions, [id]: change(s.sessions[id]) } } : s));

export const deleteSession = (id: string): void =>
  updateStore(s => ({ ...s, sessions: Object.fromEntries(Object.entries(s.sessions).filter(([key]) => key !== id)) }));

export function saveAttempt(attempt: Attempt): void {
  updateStore(s => ({
    ...s,
    sessions: Object.fromEntries(Object.entries(s.sessions).filter(([key]) => key !== attempt.id)),
    attempts: [...s.attempts.filter(a => a.id !== attempt.id), attempt],
  }));
}

export const changeAttempt = (id: string, change: (attempt: Attempt) => Attempt): void =>
  updateStore(s => ({ ...s, attempts: s.attempts.map(a => (a.id === id ? change(a) : a)) }));

export const deleteAttempt = (id: string): void => updateStore(s => ({ ...s, attempts: s.attempts.filter(a => a.id !== id) }));
export const clearProgress = (): void => updateStore(s => ({ ...emptyStore(), theme: s.theme }));
export const exportText = (): string => JSON.stringify(getStore());

// Adds the backup to what is here already; records with the same id are replaced
export function importText(text: string): { attempts: number; sessions: number } | null {
  const backup = parseStore(text);
  if (!backup) return null;
  const imported = new Set(backup.attempts.map(a => a.id));
  updateStore(s => ({
    ...s,
    sessions: { ...s.sessions, ...backup.sessions },
    attempts: [...s.attempts.filter(a => !imported.has(a.id)), ...backup.attempts],
  }));
  return { attempts: backup.attempts.length, sessions: Object.keys(backup.sessions).length };
}
