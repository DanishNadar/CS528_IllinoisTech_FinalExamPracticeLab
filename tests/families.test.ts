import { describe, expect, it } from 'vitest';
import { families, variation } from '../src/content/families';
import { gradeQuestion } from '../src/lib/grading';
import { answerAll, expectCleanText } from './helpers';

const seeds = Array.from({ length: 150 }, (_, i) => i * 7919 + 13);

describe.each(families.map(f => [f.id]))('family %s', id => {
  it('produces complete, renderable, fully gradable variations', () => {
    for (const [index, seed] of seeds.entries()) {
      const question = variation(id, seed);
      expect(question.points, `${id} ${seed}`).toBe(14);
      const fields = question.parts.flatMap(p => p.fields);
      expect(new Set(fields.map(f => f.key)).size).toBe(fields.length);
      const result = gradeQuestion(question, answerAll(question));
      expect(result.autoEarned + result.selfEarned, `${id} ${seed}`).toBe(14);
      for (const field of fields) {
        if (field.kind === 'choice') {
          expect(new Set(field.options).size).toBe(field.options.length);
          expect(field.options).toContain(field.answer);
        }
        if (field.kind === 'int') expect(Number.isSafeInteger(field.answer)).toBe(true);
        if (field.kind === 'num') expect(Number.isFinite(field.answer)).toBe(true);
      }
      if (index < 25) expectCleanText(question);
    }
  });

  it('is reproducible from its seed and varies between seeds', () => {
    expect(variation(id, 42)).toEqual(variation(id, 42));
    expect(new Set(seeds.map(s => JSON.stringify(variation(id, s).params))).size).toBeGreaterThan(3);
  });
});
