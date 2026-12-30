// Keeps this device and the cloud the same. It knows nothing about Firebase: a Cloud can read,
// change and watch one player's record, and that is all it needs. So it can be tested without one.
import { emptyProgress, merge, parseProgress, same } from './model';
import type { Progress } from './model';

/** One player's record, somewhere outside this device. */
export interface Cloud {
  /** Tells the text of the record now, and again after every change. Null: nothing saved yet. */
  watch(tell: (text: string | null) => void, failed: (error: unknown) => void): () => void;
  /** Changes the record in one step, so two devices can't overwrite each other. Undefined: leave it. */
  change(edit: (text: string | null) => string | undefined): Promise<void>;
}

/** The copy on this device. */
export interface Local {
  get(): Progress;
  join(other: Progress): void;
}

export type SyncState = 'joining' | 'saving' | 'saved' | 'waiting';

/** Ten quick steps cost one write and not ten. */
const PAUSE = 5000;

export function startSync(cloud: Cloud, local: Local, tell: (state: SyncState) => void, pause = PAUSE) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let known: Progress | null = null;
  let stopped = false;

  const isNew = () => !known || !same(merge(known, local.get()), known);

  const push = async () => {
    clearTimeout(timer);
    timer = undefined;
    if (stopped || !isNew()) return;
    tell('saving');
    try {
      let result = local.get();
      await cloud.change((text) => {
        const there = text === null ? emptyProgress() : parseProgress(text);
        // A newer version of the game may have saved something this one can't read. Leave it alone.
        if (!there) throw new Error('The saved progress can’t be read');
        result = merge(there, local.get());
        return text !== null && same(result, there) ? undefined : JSON.stringify(result);
      });
      if (stopped) return;
      known = result;
      local.join(result);
      // Something may have been played while this was on its way.
      if (isNew()) later();
      else tell('saved');
    } catch {
      // No connection. The copy on this device is safe, and the next change or "online" tries again.
      if (!stopped) tell('waiting');
    }
  };
  const later = () => {
    if (stopped) return;
    clearTimeout(timer);
    timer = setTimeout(() => void push(), pause);
  };

  tell('joining');
  const unwatch = cloud.watch(
    (text) => {
      if (stopped) return;
      const there = text === null ? null : parseProgress(text);
      if (text !== null && !there) return tell('waiting');
      known = there ?? emptyProgress();
      if (there) local.join(there);
      if (isNew()) later();
      else tell('saved');
    },
    () => {
      if (!stopped) tell('waiting');
    },
  );

  return {
    /** Call after every change on this device. */
    changed: later,
    /** Saves now, for example when the page is about to be hidden. */
    now: push,
    stop() {
      stopped = true;
      clearTimeout(timer);
      unwatch();
    },
  };
}
