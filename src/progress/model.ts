// What we remember about a player. Two devices can both change it, so every field knows how to
// be merged. merge(a, b) gives the same result in any order and as often as you like, so an
// old phone can never wipe out what was done on the laptop.

/** After a level: ask again tomorrow, then three days later, then seven. */
export const CHECK_AFTER = [1, 3, 7];

export interface Check {
  /** When it was answered. */
  at: number;
  /** Right at the first test, without help. */
  alone: boolean;
}

export interface LevelProgress {
  /** The step the player is on. */
  step: number;
  /** When this was last changed. */
  changed: number;
  /** When the level was finished for the first time. */
  done?: number;
  /** An answer was opened on the way. */
  help: boolean;
  /** One entry for each check that was answered, by its number. */
  checks: Record<string, Check>;
}

export interface Note {
  text: string;
  changed: number;
}

export interface Progress {
  version: 1;
  /** When the player last started from zero. Only the newest start counts. */
  erased: number;
  levels: Record<string, LevelProgress>;
  /** The player's own words, by level and step. */
  notes: Record<string, Note>;
}

export const emptyProgress = (): Progress => ({ version: 1, erased: 0, levels: {}, notes: {} });

/** Picks by the higher score. When both are equal, by the text, so that the order never matters. */
function later<T>(a: T, b: T, score: (x: T) => number): T {
  const diff = score(a) - score(b);
  if (diff !== 0) return diff > 0 ? a : b;
  return JSON.stringify(a) >= JSON.stringify(b) ? a : b;
}

function mergeMaps<T>(
  a: Record<string, T>,
  b: Record<string, T>,
  both: (x: T, y: T) => T,
): Record<string, T> {
  const result: Record<string, T> = {};
  for (const key of [...new Set([...Object.keys(a), ...Object.keys(b)])].sort()) {
    result[key] = key in a && key in b ? both(a[key], b[key]) : (a[key] ?? b[key]);
  }
  return result;
}

/** A check that was passed alone wins. Otherwise the newest answer counts. */
const mergeCheck = (a: Check, b: Check) =>
  a.alone !== b.alone ? (a.alone ? a : b) : a.alone ? later(a, b, (c) => -c.at) : later(a, b, (c) => c.at);

function mergeLevel(a: LevelProgress, b: LevelProgress): LevelProgress {
  const newest = later(a, b, (l) => l.changed * 1000 + l.step);
  const finished = [a, b].filter((l) => l.done !== undefined);
  // "With help" belongs to the run that finished first.
  const first = finished.length === 2 ? later(a, b, (l) => -l.done!) : finished[0];
  const merged: LevelProgress = {
    step: newest.step,
    changed: newest.changed,
    help: first
      ? finished.length === 2 && a.done === b.done
        ? a.help && b.help
        : first.help
      : a.help || b.help,
    checks: mergeMaps(a.checks, b.checks, mergeCheck),
  };
  if (first) merged.done = first.done;
  return merged;
}

export function merge(a: Progress, b: Progress): Progress {
  // After "start from zero", everything from before that moment is gone, on both devices.
  if (a.erased !== b.erased) return a.erased > b.erased ? a : b;
  return {
    version: 1,
    erased: a.erased,
    levels: mergeMaps(a.levels, b.levels, mergeLevel),
    notes: mergeMaps(a.notes, b.notes, (m, n) => later(m, n, (note) => note.changed)),
  };
}

const inOrder = (value: unknown): unknown =>
  value && typeof value === 'object'
    ? Object.fromEntries(
        Object.entries(value)
          .filter(([, v]) => v !== undefined)
          .sort(([a], [b]) => (a < b ? -1 : 1))
          .map(([k, v]) => [k, inOrder(v)]),
      )
    : value;

/** The same content, whatever the order it was written in. */
export const same = (a: Progress, b: Progress) => JSON.stringify(inOrder(a)) === JSON.stringify(inOrder(b));

/** A day starts at 4 in the morning, so a late evening still belongs to the day before. */
export function dayStart(time: number, plusDays = 0): number {
  const d = new Date(time);
  if (d.getHours() < 4) d.setDate(d.getDate() - 1);
  d.setDate(d.getDate() + plusDays);
  d.setHours(4, 0, 0, 0);
  return d.getTime();
}

/** The next check of a finished level: its number, and from when it can be answered. */
export function nextCheck(level: LevelProgress | undefined): { number: number; due: number } | null {
  if (!level?.done) return null;
  let from = level.done;
  for (let i = 0; i < CHECK_AFTER.length; i++) {
    const check = level.checks[i];
    if (!check) return { number: i, due: dayStart(from, CHECK_AFTER[i]) };
    // Not yet alone: the same check comes back the next day.
    if (!check.alone) return { number: i, due: dayStart(check.at, 1) };
    from = check.at;
  }
  return null;
}

/** Reads saved text and refuses anything that isn't ours. */
export function parseProgress(text: string): Progress | null {
  try {
    const p = JSON.parse(text) as Progress;
    if (
      p?.version !== 1 ||
      typeof p.levels !== 'object' ||
      typeof p.notes !== 'object' ||
      !p.levels ||
      !p.notes
    )
      return null;
    for (const l of Object.values(p.levels)) {
      if (
        typeof l.step !== 'number' ||
        typeof l.changed !== 'number' ||
        typeof l.checks !== 'object' ||
        !l.checks
      )
        return null;
    }
    return {
      version: 1,
      erased: typeof p.erased === 'number' ? p.erased : 0,
      levels: p.levels,
      notes: p.notes,
    };
  } catch {
    return null;
  }
}
