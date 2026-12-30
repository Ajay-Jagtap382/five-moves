// A stand-in for the cloud, for tests with two browsers. It talks to tools/fake-cloud.mjs.
// It is only built in when VITE_FAKE_CLOUD is set, so it is never part of the real site.
import type { Door } from './firebase';

export function openFake(address: string): Door {
  let id = localStorage.getItem('fake-player');
  let tellPlayer: (id: string | null) => void = () => {};
  return {
    watchPlayer(tell) {
      tellPlayer = tell;
      tell(id);
    },
    async signIn() {
      id = localStorage.getItem('fake-next') ?? 'player-1';
      localStorage.setItem('fake-player', id);
      tellPlayer(id);
    },
    async signOut() {
      localStorage.removeItem('fake-player');
      id = null;
      tellPlayer(null);
    },
    cloudOf(player) {
      const url = `${address}/${player}`;
      const read = async () => {
        const answer = (await (await fetch(url)).json()) as { version: number; text: string | null };
        return answer;
      };
      return {
        watch(tell, failed) {
          let last = -1;
          const look = () =>
            read().then((r) => {
              if (r.version !== last) tell(r.text);
              last = r.version;
            }, failed);
          void look();
          const timer = setInterval(() => void look(), 200);
          return () => clearInterval(timer);
        },
        async change(edit) {
          for (;;) {
            const now = await read();
            const next = edit(now.text);
            if (next === undefined) return;
            const answer = await fetch(url, {
              method: 'PUT',
              body: JSON.stringify({ version: now.version, text: next }),
            });
            if (answer.ok) return; // otherwise somebody was faster: read again and try again
          }
        },
      };
    },
  };
}
