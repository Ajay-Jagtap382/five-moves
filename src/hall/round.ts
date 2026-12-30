// One round: what the player did, and whether it counts. No screens here, only the rules.
import { MOVES } from '../engine/types';
import type { Move } from '../engine/types';
import { aboutClasses, aboutParts } from './rules';
import type { Part, Sheet } from './rules';
import type { Push, Question, Room } from './types';

export type Phase =
  | 'start'
  | 'ask'
  | 'follow'
  | 'numbers'
  | 'place'
  | 'attacks'
  | 'code'
  | 'board'
  | 'change'
  | 'late'
  | 'push'
  | 'explain'
  | 'mark'
  | 'moves'
  | 'report';

/** The way through each room. */
const WAY: Record<Room, Phase[]> = {
  talk: ['start', 'ask', 'follow', 'place', 'attacks', 'board', 'change', 'push', 'explain', 'mark', 'moves', 'report'], // prettier-ignore
  system: ['start', 'ask', 'follow', 'numbers', 'place', 'attacks', 'board', 'change', 'push', 'explain', 'mark', 'moves', 'report'], // prettier-ignore
  code: ['start', 'ask', 'follow', 'place', 'code', 'change', 'late', 'push', 'explain', 'mark', 'moves', 'report'], // prettier-ignore
};
/** Minutes that a real round gives to each part. */
export const PLAN: Record<Room, Partial<Record<Phase, number>>> = {
  talk: { ask: 5, follow: 5, place: 15, attacks: 5, board: 3, change: 4, push: 4, explain: 4 },
  system: { ask: 5, follow: 3, numbers: 5, place: 12, attacks: 6, board: 3, change: 4, push: 4, explain: 3 },
  code: { ask: 7, follow: 3, place: 15, code: 40, change: 3, late: 12, push: 5, explain: 5 },
};
export const minutesOf = (room: Room) => Object.values(PLAN[room]).reduce((sum, m) => sum + m, 0);

const MOVE_OF: Partial<Record<Phase, Move>> = {
  ask: 'Ask',
  follow: 'Follow',
  numbers: 'Follow',
  place: 'Place',
  code: 'Place',
  attacks: 'Break',
  board: 'Break',
  change: 'Break',
  late: 'Break',
  push: 'Break',
  explain: 'Explain',
};
export const moveOf = (phase: Phase) => MOVE_OF[phase];

export interface Asked {
  own: string;
  /** The number of the fact that was nearest. -1 means: something else. Undefined: not answered yet. */
  fact?: number;
  assume?: string;
}
export type Replies = 'board' | 'change' | 'push';
export type Grade = 0 | 1 | 2;

export interface Round {
  id: string;
  phase: Phase;
  clock: boolean;
  /** Seconds that were spent on each part. */
  spent: Partial<Record<Phase, number>>;
  asked: Asked[];
  follow: string;
  numbers: { number: string; request: string; table: string };
  sheets: Sheet[];
  parts: Part[];
  /** For each attack, the designs that were tried, in order. */
  tried: number[][];
  /** The words of the two files that were typed, or an empty text when it was left out. */
  words: { first?: string; late?: string };
  replies: Partial<Record<Replies | 'explain', string>>;
  /** The points that the player found in their own reply. */
  said: Partial<Record<Replies, number[]>>;
  grades: Partial<Record<Move, Grade>>;
}
export const newRound = (id: string, clock = false): Round => ({
  id,
  phase: 'start',
  clock,
  spent: {},
  asked: [],
  follow: '',
  numbers: { number: '', request: '', table: '' },
  sheets: [
    { name: '', text: '' },
    { name: '', text: '' },
  ],
  parts: [],
  tried: [],
  words: {},
  replies: {},
  said: {},
  grades: {},
});

export const after = (question: Question, phase: Phase): Phase => {
  const way = WAY[question.room];
  return way[Math.min(way.indexOf(phase) + 1, way.length - 1)];
};
/** How far we are, from 0 to 1. */
export const farOf = (question: Question, phase: Phase) =>
  WAY[question.room].indexOf(phase) / (WAY[question.room].length - 1);

/** Everything that the player answered in words, with the points to compare. */
export function pushes(question: Question, round: Round): [Replies, Push][] {
  const board = question.room === 'system' ? aboutParts(round.parts) : aboutClasses(round.sheets);
  return [
    ...(question.room === 'code' ? [] : ([['board', board]] as [Replies, Push][])),
    ['change', question.change],
    ['push', question.push],
  ];
}

export const holds = (question: Question, round: Round, attack: number) => {
  if (question.room === 'code') return false;
  const last = round.tried[attack]?.at(-1);
  return last !== undefined && !question.attacks[attack].options[last].breaks;
};

/** What is there can be checked. If it is good, only the player can say. */
export const hasNumber = (text: string) => /\d/.test(text);
export const hasRequest = (text: string) => /\b(GET|POST|PUT|PATCH|DELETE)\s+\/\w/i.test(text);
export const hasTable = (text: string) => /\w+\s*(\(|:)\s*[^,()]+,\s*[^,()]+/.test(text);

/** Why a round doesn't count yet. Empty means that it counts. */
export function missing(question: Question, round: Round): string[] {
  const out: string[] = [];
  if (question.room === 'code') {
    if (round.words.first !== question.first.word) out.push('The first tests are not all green.');
    if (round.words.late !== question.late.word) out.push('The tests after the change are not all green.');
  } else
    question.attacks.forEach((attack, i) => {
      if (!holds(question, round, i)) out.push(`This one broke your design: ${attack.ask}`);
    });
  for (const [key, push] of pushes(question, round))
    if ((round.said[key]?.length ?? 0) < 2)
      out.push(`Your reply had fewer than two of three points: ${push.ask}`);
  const weak = MOVES.filter((m) => !round.grades[m]);
  if (weak.length) out.push(`Marked as weak by you: ${weak.join(', ')}.`);
  return out;
}

const KEY = 'five-moves.round';
/** A round that was left halfway, so that a closed browser loses nothing. It stays on this device. */
export function openRound(id: string): Round | null {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Round | null;
    return saved?.id === id ? { ...newRound(id), ...saved } : null;
  } catch {
    return null;
  }
}
export function openId(): string | null {
  try {
    return (JSON.parse(localStorage.getItem(KEY) ?? 'null') as Round | null)?.id ?? null;
  } catch {
    return null;
  }
}
export function keepRound(round: Round | null) {
  try {
    if (round) localStorage.setItem(KEY, JSON.stringify(round));
    else localStorage.removeItem(KEY);
  } catch {
    // A private window: then the round lives only as long as the page.
  }
}
