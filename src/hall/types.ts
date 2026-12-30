// What a question of the interview hall is made of. The rounds are played by src/hall/round.ts and
// src/pages/RoundPage.tsx. To add a question, add one entry to talk.ts, code.ts or systems.ts.
import type { Move } from '../engine/types';
import type { More } from '../levels/stage5/map';

export type Room = 'talk' | 'code' | 'system';

/** Something the interviewer asks. You answer in your own words, and compare afterwards. */
export interface Push {
  ask: string;
  /** Three things that a good reply says. */
  points: [string, string, string];
  good: string;
}

/** An attack on your design. You say which of the designs is yours. */
export interface Attack {
  ask: string;
  options: { label: string; /** What goes wrong. Without it, the design holds. */ breaks?: string }[];
}

interface Base {
  id: string;
  title: string;
  /** The one vague sentence at the start. */
  ask: string;
  /** What the interviewer knows: question, answer, and what it changes. */
  facts: [ask: string, answer: string, changes?: string][];
  /** The change halfway. */
  change: Push;
  /** Where they push. */
  push: Push;
  /** What a real interviewer may ask next, with one good reply each. */
  deeper: [ask: string, good: string][];
  /** One good answer: its parts, then the words. */
  parts: [name: string, what: string][];
  say: Record<Move, string>;
}
export interface TalkQuestion extends Base {
  room: 'talk';
  attacks: [Attack, Attack, Attack];
  java: string;
}
export interface CodeQuestion extends Base {
  room: 'code';
  /** The first file and its word, then the one with the late change. */
  first: { file: string; word: string };
  late: { file: string; word: string };
  java: string;
}
export interface SystemQuestion extends Base {
  room: 'system';
  attacks: [Attack, Attack, Attack];
  numbers: string;
  requests: string;
  tables: string;
  /** For a senior round. */
  senior: string[];
  /** Words that the interviewer may use. */
  words: string;
  /** Our own map. */
  map: More;
}
export type Question = TalkQuestion | CodeQuestion | SystemQuestion;
