// What a level is made of. Levels are plain data in src/levels, and the engine in this
// folder plays them. To add a level, write one file. Nothing here has to change.
import type { Place } from '../art/Scene';
import type { Stage } from '../art/Stage';
import type { Quality } from './toys';

/** The five moves, the same order in every design question. */
export const MOVES = ['Ask', 'Follow', 'Place', 'Break', 'Explain'] as const;
export type Move = (typeof MOVES)[number];

/** A small scene that is acted out in the picture. */
export type Play = (stage: Stage) => Promise<void> | void;

// ---------------------------------------------------------------- designs

/** One way a design breaks: in which test, what you see, and why. */
export interface Fail {
  wave: number;
  see: string;
  why: string;
  play?: Play;
}

/** A tiny version of the problem, with only one decision in it. */
export interface Smaller {
  story: string;
  options: { label: string; note: string; right?: boolean; says: string }[];
}

/**
 * One thing to decide. On a board it is a fact that goes on a card.
 * With `choices` it is a question with its own answers.
 */
export interface Fact {
  id: string;
  label: string;
  choices?: { id: string; label: string }[];
  good: string;
  alsoGood?: string[];
  /** What happens for each wrong place. A place that isn't named falls back to `*`. */
  wrong: Record<string, Fail>;
  hint: string;
  smaller: Smaller;
}

export interface Card {
  id: string;
  /** Empty when the player has to name the class. */
  name: string;
  note: string;
  /** What we would have called it. Shown on the answer. */
  ourName?: string;
}

export interface Wave {
  name: string;
  /** What the picture shows when the design holds. */
  play: Play;
}

export type Placed = Record<string, string>;
export interface Failure extends Fail {
  fact: string;
}

export interface Design {
  title: string;
  lead: string;
  place?: Place;
  /** The cards of a board. Leave it out when every fact has its own choices. */
  cards?: Card[];
  facts: Fact[];
  waves: Wave[];
  /** Runs before the first test, on a freshly drawn scene. */
  setup?: Play;
  /** Draws what the player has chosen so far. The picture follows each choice. */
  picture?: (placed: Placed) => Play;
  /** What the choices cost for a day, and what the client can pay. */
  coins?: { limit: number; count: (placed: Placed) => number };
  /** Only for boards where the player names the cards, so that any card may take any role. */
  judge?: (placed: Placed) => Failure[];
  passed: string;
  /** Other designs that are just as right, and what they cost. */
  others?: { name: string; text: string }[];
  /** What you would say about it in an interview. */
  say: SayLine[];
  /** The same decision again, with something new to decide. Opens after the answer. */
  again?: Design;
}

export interface SayLine {
  move: Move;
  claim: string;
  /** The part that starts with the reason. It is hidden when you practise. */
  reason?: string;
}

// ---------------------------------------------------------------- steps

interface StepBase {
  move?: Move;
  /** Acts out something when the step opens. */
  setup?: Play;
}

export interface ReadStep extends StepBase {
  type: 'read';
  title: string;
  text: string[];
  code?: string;
  /** The label of the button. */
  next?: string;
}

export interface AskStep extends StepBase {
  type: 'ask';
  title: string;
  lead: string;
  pick: number;
  questions: { ask: string; answer: string; useful: boolean; play?: Play }[];
  /** First write one question of your own. */
  own?: { lead: string; compare: string };
  /** With notes, the answers must cover enough, and one assumption is stated. */
  notes?: AskNotes;
}
export interface AskNotes {
  need: number;
  must: number;
  assumeLead: string;
  /** For each useful question, a sensible and a careless assumption. */
  assume: { question: number; sensible: string; careless: string }[];
  playGood: Play;
  playBad: Play;
  good: string;
  bad: string;
  hint: string;
  smaller: Smaller;
}

export interface FollowStep extends StepBase {
  type: 'follow';
  stops: {
    title: string;
    question: string;
    options: { label: string; right?: boolean; says?: string }[];
    /** False: the answer is no fact to write down. */
    note?: false;
    play?: Play;
  }[];
}

export interface DesignStep extends StepBase {
  type: 'design';
  design: Design;
}

/** One question with one right answer, and a reply to every wrong one. */
export interface PickStep extends StepBase {
  type: 'pick';
  title: string;
  lead?: string;
  code?: string;
  options: { label: string; right?: boolean; says: string; play?: Play }[];
}

/** Java with gaps. In `code`, each gap is written as [[0]], [[1]] and so on. */
export interface CodeStep extends StepBase {
  type: 'code';
  title: string;
  lead: string;
  code: string;
  gaps: { options: { code: string; right?: boolean; says: string }[]; means: string }[];
  done: string;
  play?: Play;
}

/** Type a line of Java yourself. */
export interface WriteStep extends StepBase {
  type: 'write';
  title: string;
  lead: string;
  before: string;
  after: string;
  indent: string;
  /** Any of these forms is right. Spaces don't matter. */
  accept: RegExp[];
  /** Common slips, each with its own reply. */
  slips: { test: RegExp; says: string }[];
  hint: string;
  answer: string;
  means: string;
  play?: Play;
}

/** A design with too many parts. Take away what nobody needs. */
export interface TrimStep extends StepBase {
  type: 'trim';
  title: string;
  lead: string;
  parts: { name: string; note: string; needed: boolean; says: string }[];
  hint: string;
  done: string;
}

export interface SayStep extends StepBase {
  type: 'say';
  title: string;
  lines: SayLine[];
}

/** Finish the design in your own words, then compare. */
export interface ExplainStep extends StepBase {
  type: 'explain';
  title: string;
  lead: string;
  good: string;
}

/** What two workers share, by name. It is shown while they work. */
export type Shared = Record<string, string | number>;
/**
 * Two workers run code at the same time, and the player says who goes next.
 * It shows what a lock is for, without any Java running.
 */
export interface RaceStep extends StepBase {
  type: 'race';
  title: string;
  lead: string;
  workers: [{ name: string; lines: string[] }, { name: string; lines: string[] }];
  shared: Shared;
  /** Runs one line. Undefined means: this worker has to wait. `skip` ends this worker's work. */
  run: (worker: number, line: number, now: Shared) => { now: Shared; skip?: boolean } | undefined;
  /** Called when both are done, or when both wait. */
  end: (now: Shared, stuck: boolean) => { ok: boolean; says: string };
  /** One order that gets there, by worker. */
  way: number[];
  hint: string;
}

/** A Java file with tests, for the player's own editor. When all are green, it prints a word. */
export interface WorkStep extends StepBase {
  type: 'work';
  title: string;
  lead: string;
  /** The file as the player gets it, and our own version of the player's part. */
  file: string;
  answer: string;
  word: string;
}

/** Small sums. The player types a number, or a sum like 1000000 / 86400. */
export interface SumStep extends StepBase {
  type: 'sum';
  title: string;
  lead: string;
  sums: {
    ask: string;
    unit: string;
    answer: number;
    /** How far off is still fine: 0.1 is ten percent. */
    near: number;
    low: string;
    high: string;
    means: string;
  }[];
}

/** Find one card among many, by turning them. Sorted, it takes a handful of looks. */
export interface SearchStep extends StepBase {
  type: 'search';
  title: string;
  lead: string;
  names: string[];
  find: string;
  sorted: boolean;
  done: (looks: number) => string;
}

/** A film on the metro: choose the quality of each piece, with a signal that comes and goes. */
export interface FilmStep extends StepBase {
  type: 'film';
  title: string;
  lead: string;
  signals: number[];
  points: number;
  changes: number;
  way: Quality[];
  hint: string;
  done: string;
}

/** A crowd before a shop: how many may come in each second? */
export interface GateStep extends StepBase {
  type: 'gate';
  title: string;
  lead: string;
  fast: string;
  slow: string;
  hint: string;
  done: string;
}

export type Step =
  | FilmStep
  | GateStep
  | SumStep
  | SearchStep
  | RaceStep
  | WorkStep
  | ReadStep
  | AskStep
  | FollowStep
  | DesignStep
  | PickStep
  | CodeStep
  | WriteStep
  | TrimStep
  | SayStep
  | ExplainStep;

// ---------------------------------------------------------------- levels

export interface Level {
  id: string;
  title: string;
  place: Place;
  minutes: number;
  /** One line that says what is new. */
  fresh: string;
  steps: Step[];
  /** The next day: a new story and one decision that the level didn't have. */
  twin: Design;
}
