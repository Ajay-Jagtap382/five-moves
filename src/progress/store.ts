// Keeps the progress on this device. The rest of the app changes it only through this file.
import { useSyncExternalStore } from 'react';
import { emptyProgress, merge, parseProgress, same } from './model';
import type { Check, LevelProgress, Progress } from './model';

const KEY = 'five-moves.progress';

const OWNER = 'five-moves.owner';

function read(): Progress {
  try {
    return parseProgress(localStorage.getItem(KEY) ?? '') ?? emptyProgress();
  } catch {
    return emptyProgress();
  }
}

let current = read();
let onChange: (() => void) | null = null;
let saved = true;
const listeners = new Set<() => void>();

function write(next: Progress) {
  // Another tab may have saved since we last read, so join the two first.
  keep(merge(next, read()));
}

function keep(next: Progress) {
  current = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
    saved = true;
  } catch {
    saved = false; // private window or a full disk: the game goes on, and the page says so
  }
  listeners.forEach((tell) => tell());
}

const change = (next: Progress) => {
  write(next);
  onChange?.();
};

const fresh = (): LevelProgress => ({ step: 0, changed: 0, help: false, checks: {} });

function changeLevel(id: string, edit: (level: LevelProgress) => Partial<LevelProgress>) {
  const level = current.levels[id] ?? fresh();
  const next = { ...level, ...edit(level), changed: Date.now() };
  change({ ...current, levels: { ...current.levels, [id]: next } });
}

export const hallId = (question: string) => `hall/${question}`;

export const progress = {
  get: () => current,
  isSaved: () => saved,
  atStep: (id: string, step: number) => changeLevel(id, () => ({ step })),
  usedHelp: (id: string) => changeLevel(id, (l) => (l.done ? {} : { help: true })),
  finish: (id: string) => changeLevel(id, (l) => ({ step: 0, done: l.done ?? Date.now() })),
  check: (id: string, number: number, result: Check) =>
    changeLevel(id, (l) => ({ checks: { ...l.checks, [number]: result } })),
  /** A round in the interview hall. It is kept like a level, with one check for each round. */
  round: (id: string, counts: boolean) =>
    changeLevel(hallId(id), (l) => ({
      done: l.done ?? Date.now(),
      checks: { ...l.checks, [Object.keys(l.checks).length]: { at: Date.now(), alone: counts } },
    })),
  note: (id: string, text: string) =>
    change({ ...current, notes: { ...current.notes, [id]: { text, changed: Date.now() } } }),
  /** Joins progress from the cloud. Nothing on this device is lost. */
  join: (other: Progress) => {
    const both = merge(current, other);
    if (!same(both, current)) write(both);
  },
  /** Joins progress from a file. It is new to the cloud too. */
  open: (other: Progress) =>
    // Also after "start from zero": who opens a copy wants it back.
    change(
      merge(
        { ...current, erased: Math.max(other.erased, current.erased) },
        { ...other, erased: Math.max(other.erased, current.erased) },
      ),
    ),
  erase: () => change({ ...emptyProgress(), erased: Date.now() }),

  /** Whose progress this is, once somebody has signed in here. */
  owner: () => {
    try {
      return localStorage.getItem(OWNER);
    } catch {
      return null;
    }
  },
  setOwner: (id: string) => {
    try {
      localStorage.setItem(OWNER, id);
    } catch {
      // Without storage there is nothing here to mix up.
    }
  },
  /** Empties this device only, for another player. What the first one did is in the cloud. */
  clear: () => keep(emptyProgress()),
  onChange: (tell: (() => void) | null) => {
    onChange = tell;
  },
};

const subscribe = (tell: () => void) => {
  listeners.add(tell);
  return () => void listeners.delete(tell);
};
export const useProgress = () => useSyncExternalStore(subscribe, progress.get);

window.addEventListener('storage', (event) => {
  if (event.key !== KEY) return;
  current = merge(current, read());
  listeners.forEach((tell) => tell());
});
