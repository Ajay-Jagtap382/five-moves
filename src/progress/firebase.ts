// The only file that knows Firebase. It is loaded when somebody signs in, not before.
import { initializeApp } from 'firebase/app';
import { GoogleAuthProvider, getAuth, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { doc, getFirestore, onSnapshot, runTransaction, serverTimestamp } from 'firebase/firestore';
import type { CloudConfig } from './cloud-config';
import type { Cloud } from './sync';

/** Who can sign in, and where their record is. */
export interface Door {
  /** Tells the id of the player, or null when nobody is signed in. */
  watchPlayer(tell: (id: string | null) => void): void;
  signIn(): Promise<void>;
  signOut(): Promise<void>;
  cloudOf(id: string): Cloud;
}

export function openFirebase(config: CloudConfig): Door {
  const app = initializeApp(config);
  const auth = getAuth(app);
  const db = getFirestore(app);
  return {
    watchPlayer: (tell) => void onAuthStateChanged(auth, (user) => tell(user?.uid ?? null)),
    signIn: async () => void (await signInWithPopup(auth, new GoogleAuthProvider())),
    signOut: () => signOut(auth),
    cloudOf(id) {
      // Only the game's progress goes in here. No name and no email.
      const record = doc(db, 'players', id);
      const read = (data: Record<string, unknown> | undefined) =>
        typeof data?.progress === 'string' ? data.progress : null;
      return {
        watch: (tell, failed) => onSnapshot(record, (now) => tell(read(now.data())), failed),
        change: (edit) =>
          runTransaction(db, async (t) => {
            const next = edit(read((await t.get(record)).data()));
            if (next !== undefined) t.set(record, { progress: next, changed: serverTimestamp() });
          }),
      };
    },
  };
}
