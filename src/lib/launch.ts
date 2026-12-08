import type { ItemRef, Mode, Session } from '../types';
import { createSession, freshVersion } from './session';
import { putSession } from './storage';

export function openSession(session: Session): void {
  putSession(session);
  window.location.hash = `#/session/${session.id}`;
}

export const openDrill = (title: string, items: ItemRef[], mode: Mode = 'practice'): void =>
  openSession(createSession(title, items, mode, null));

// Calculation problems return with new numbers
export const openMistakeDrill = (items: ItemRef[]): void => openDrill('Mistake drill', items.map(freshVersion));
