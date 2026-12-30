import { CODE } from './code';
import { SYSTEMS } from './systems';
import { TALK } from './talk';
import type { Question, Room } from './types';

export const QUESTIONS: Question[] = [...TALK, ...CODE, ...SYSTEMS];
export const findQuestion = (id: string) => QUESTIONS.find((q) => q.id === id);

export const ROOMS: { id: Room; name: string; about: string; after: string }[] = [
  { id: 'talk', name: 'Classes, in words', about: 'Design with classes, at the board', after: '2.12' },
  { id: 'code', name: 'Classes, in code', about: 'Java that runs, in your own editor', after: '3.10' },
  { id: 'system', name: 'Big systems', about: 'Numbers, requests, tables, a map', after: '6.14' },
];

/** Questions that a real interviewer may hear, and that change nothing in the design. */
export const IDLE: [ask: string, answer: string][] = [
  ['Which colour shall it have?', 'Does that change your design?'],
  ['Which language shall I use?', 'The one you know best.'],
  ['Who has built the old one?', 'Nobody who is still here.'],
];
