import type { TopicId } from '../../types';
import type { Rng } from '../../lib/rng';
import type { WrittenBody } from '../author';

// A family turns parameters into a complete question; random() supplies valid parameters for drills
export interface Family<P = any> {
  id: string;
  name: string;
  topic: TopicId;
  refs: string;
  make(params: P): WrittenBody;
  random(rng: Rng): P;
}

export const defineFamily = <P>(family: Family<P>): Family<P> => family;

// Draws until a candidate passes every validity check
export function drawUntil<T>(rng: Rng, draw: (rng: Rng) => T, accept: (value: T) => boolean, limit = 5000): T {
  for (let i = 0; i < limit; i++) {
    const value = draw(rng);
    if (accept(value)) return value;
  }
  throw new Error('No valid parameters found');
}
