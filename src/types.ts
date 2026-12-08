export type TopicId =
  | 'rsa' | 'numberTheory' | 'dh' | 'symAsym' | 'ciphers' | 'hashAuth'
  | 'ot' | 'garbled' | 'smc'
  | 'dpml'
  | 'dpMech' | 'dpComp' | 'ldp'
  | 'anon';

export type AreaId = 'crypto' | 'mpc' | 'dpml' | 'dp' | 'anon';
export type DocId = 'a1' | 'a2' | 'a3' | 'ch2' | 'ch3' | 'ch4' | 'ch5' | 'ch6' | 'ch7' | 'ch8' | 'ch9';

export interface SourceRef { doc: DocId; pages: number[] }
export interface RubricItem { text: string; points: number }
export interface Choice { id: string; text: string; why: string }
export interface Step { title: string; body: string }

interface FieldBase { key: string; label: string; points: number }
// Integer answer; with mod set, any congruent integer is accepted
export interface IntField extends FieldBase { kind: 'int'; answer: number; mod?: number }
// Real answer graded within a relative tolerance
export interface NumField extends FieldBase { kind: 'num'; answer: number; tol: number }
// Symbolic answer graded by evaluating both sides at several sample points
export interface ExprField extends FieldBase { kind: 'expr'; answer: string; vars: string[] }
export interface ChoiceField extends FieldBase { kind: 'choice'; answer: string; options: string[] }
export interface TextField extends FieldBase { kind: 'text'; answer: string }
// Open-ended answer that the student scores against a rubric
export interface SelfField extends FieldBase { kind: 'self'; model: string; rubric: RubricItem[] }
export type Field = IntField | NumField | ExprField | ChoiceField | TextField | SelfField;

export interface Part { prompt: string; fields: Field[]; unordered?: boolean }

// verbatim: quoted from the materials; choices: quoted question with added options; numbers: lecture example with its original values
export type Origin = 'verbatim' | 'choices' | 'numbers';

interface QuestionBase {
  id: string;
  // Missing for questions written for this app
  origin?: Origin;
  topic: TopicId;
  difficulty: 1 | 2 | 3;
  points: number;
  prompt: string;
  refs: SourceRef[];
  hint: string;
  formula?: string;
  note?: string;
}
export interface TfQuestion extends QuestionBase { type: 'tf'; answer: boolean; why: string; corrected?: string }
export interface McQuestion extends QuestionBase { type: 'mc'; answer: string; choices: Choice[] }
export interface WrittenQuestion extends QuestionBase {
  type: 'written';
  parts: Part[];
  steps: Step[];
  mistakes: string[];
  transfer: string;
  family?: string;
  params?: unknown;
}
export type QuestionType = 'tf' | 'mc' | 'written';
export type Question = TfQuestion | McQuestion | WrittenQuestion;

export interface Exam {
  id: string;
  kind: 'assignment' | 'slides' | 'mock';
  number: string;
  title: string;
  blurb: string;
  minutes: number;
  questions: Question[];
}

// A reference resolves to a fixed question, or to a seeded numerical variation
export type ItemRef = { qid: string } | { family: string; seed: number; origin?: string };

export interface Answer {
  value?: string;
  fields?: Record<string, string>;
  reasoning?: string;
  selfChecks?: Record<string, boolean[]>;
  // Auto-graded points from the first practice submission, which is what counts
  firstAuto?: number;
  submitted?: boolean;
}

export type Mode = 'practice' | 'exam';

export interface Session {
  id: string;
  examId?: string;
  title: string;
  mode: Mode;
  items: ItemRef[];
  answers: Record<number, Answer>;
  flags: number[];
  current: number;
  startedAt: string;
  elapsedMs: number;
  limitMs: number | null;
}

export interface Attempt extends Session { finishedAt: string }

export interface Store {
  version: 1;
  theme: 'dark' | 'light';
  sessions: Record<string, Session>;
  attempts: Attempt[];
}
