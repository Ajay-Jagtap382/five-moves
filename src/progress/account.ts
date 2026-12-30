// Signing in, and what it starts. The game works the same without it.
import { useSyncExternalStore } from 'react';
import { cloudConfig } from './cloud-config';
import type { Door } from './firebase';
import { progress } from './store';
import { startSync } from './sync';
import type { SyncState } from './sync';

const SIGNED_IN = 'five-moves.signed-in';
const fake = import.meta.env.VITE_FAKE_CLOUD as string | undefined;

export type Account =
  { state: 'off' } | { state: 'loading' | 'out' | 'failed' } | { state: 'in'; sync: SyncState };

export const hasCloud = Boolean(cloudConfig || fake);
let account: Account = { state: hasCloud ? 'out' : 'off' };
let door: Promise<Door> | null = null;
let sync: ReturnType<typeof startSync> | null = null;
const listeners = new Set<() => void>();
const set = (next: Account) => {
  account = next;
  listeners.forEach((tell) => tell());
};

const flag = {
  get: () => {
    try {
      return localStorage.getItem(SIGNED_IN);
    } catch {
      return null;
    }
  },
  set: (id: string | null) => {
    try {
      if (id) localStorage.setItem(SIGNED_IN, id);
      else localStorage.removeItem(SIGNED_IN);
    } catch {
      // Without storage, the player signs in again next time.
    }
  },
};

function stop() {
  sync?.stop();
  sync = null;
  progress.onChange(null);
}

function start(from: Door, id: string) {
  stop();
  // The progress on this device belongs to whoever signed in last. Another player starts from their own.
  if (progress.owner() && progress.owner() !== id) progress.clear();
  progress.setOwner(id);
  flag.set(id);
  sync = startSync(from.cloudOf(id), progress, (state) => set({ state: 'in', sync: state }));
  progress.onChange(sync.changed);
}

/** Loads the sign-in part. Call it before the button is pressed: a window may only open on a tap. */
export function prepare(): Promise<Door> | null {
  if (!hasCloud) return null;
  if (door) return door;
  if (account.state !== 'in') set({ state: 'loading' });
  door = (async () => {
    const opened = fake
      ? (await import('./fake-cloud')).openFake(fake)
      : (await import('./firebase')).openFirebase(cloudConfig!);
    opened.watchPlayer((id) => {
      if (id) return start(opened, id);
      stop();
      flag.set(null);
      set({ state: 'out' });
    });
    return opened;
  })();
  door.catch(() => {
    door = null; // no connection: the next visit tries again
    set({ state: 'failed' });
  });
  return door;
}

export const signIn = async () => (await prepare())?.signIn();

/** Saves what is left first, so nothing stays behind on this device alone. */
export async function leave() {
  await sync?.now();
  await (await prepare())?.signOut();
}

const subscribe = (tell: () => void) => {
  listeners.add(tell);
  return () => void listeners.delete(tell);
};
export const useAccount = () => useSyncExternalStore(subscribe, () => account);

if (hasCloud) {
  if (flag.get()) void prepare()?.catch(() => {});
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') void sync?.now();
  });
  window.addEventListener('online', () => {
    if (sync) void sync.now();
    else if (flag.get()) void prepare()?.catch(() => {});
  });
}
