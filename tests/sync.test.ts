import { describe, expect, it } from 'vitest';
import { emptyProgress, merge, same } from '../src/progress/model';
import type { Progress } from '../src/progress/model';
import { startSync } from '../src/progress/sync';
import type { Cloud, SyncState } from '../src/progress/sync';

/** One record in a cloud, with slow lines and a way to pull the plug. */
function record() {
  let text: string | null = null;
  let version = 0;
  const watchers = new Set<(t: string | null) => void>();
  const line = { up: true, writes: 0 };
  const slow = () => new Promise((ok) => setTimeout(ok, 1 + Math.random() * 3));
  const cloud = (): Cloud => ({
    watch(tell) {
      watchers.add(tell);
      void slow().then(() => tell(text));
      return () => watchers.delete(tell);
    },
    async change(edit) {
      for (;;) {
        await slow();
        if (!line.up) throw new Error('offline');
        const seen = version;
        const next = edit(text);
        await slow();
        if (next === undefined) return;
        if (seen !== version) continue;
        text = next;
        version++;
        line.writes++;
        watchers.forEach((tell) => void slow().then(() => tell(text)));
        return;
      }
    },
  });
  return { cloud, line, read: () => text, put: (t: string) => (text = t) };
}

function device(cloud: Cloud, start: Progress = emptyProgress()) {
  let current = start;
  const states: SyncState[] = [];
  const sync = startSync(
    cloud,
    { get: () => current, join: (o) => (current = merge(current, o)) },
    (s) => states.push(s),
    5,
  );
  return {
    get: () => current,
    states,
    sync,
    play(id: string, step: number, changed: number, done?: number) {
      const old = current.levels[id];
      current = {
        ...current,
        levels: {
          ...current.levels,
          [id]: { step, changed, help: false, checks: {}, done: old?.done ?? done },
        },
      };
      sync.changed();
    },
    erase(at: number) {
      current = { ...emptyProgress(), erased: at };
      sync.changed();
    },
  };
}
const rest = (ms = 90) => new Promise((ok) => setTimeout(ok, ms));

describe('two devices and one cloud', () => {
  it('shows on the laptop what was played on the phone', async () => {
    const r = record();
    const phone = device(r.cloud());
    const laptop = device(r.cloud());
    phone.play('1.1', 3, 10);
    await rest();
    expect(laptop.get().levels['1.1'].step).toBe(3);
    expect(phone.states.at(-1)).toBe('saved');
  });

  it('joins what both played at the same moment', async () => {
    for (let i = 0; i < 10; i++) {
      const r = record();
      const phone = device(r.cloud());
      const laptop = device(r.cloud());
      phone.play('1.1', 0, 10, 10);
      laptop.play('1.2', 4, 11);
      await rest(70);
      expect(Object.keys(laptop.get().levels)).toEqual(['1.1', '1.2']);
      expect(same(phone.get(), laptop.get())).toBe(true);
    }
  });

  it('keeps what was played without a connection, and sends it later', async () => {
    const r = record();
    const phone = device(r.cloud());
    const laptop = device(r.cloud());
    await rest(20);
    r.line.up = false;
    phone.play('1.1', 0, 10, 10);
    await rest(40);
    expect(phone.states.at(-1)).toBe('waiting');
    expect(laptop.get().levels['1.1']).toBeUndefined();
    r.line.up = true;
    await phone.sync.now();
    await rest(30);
    expect(laptop.get().levels['1.1'].done).toBe(10);
  });

  it('takes along what was played before signing in', async () => {
    const r = record();
    r.put(JSON.stringify({ ...emptyProgress(), notes: { a: { text: 'mine', changed: 1 } } }));
    const phone = device(r.cloud(), {
      ...emptyProgress(),
      levels: { '1.1': { step: 0, changed: 5, done: 5, help: false, checks: {} } },
    });
    await rest();
    expect(phone.get().notes.a.text).toBe('mine');
    expect(JSON.parse(r.read()!).levels['1.1'].done).toBe(5);
  });

  it('erases on both, and the old device doesn’t bring it back', async () => {
    const r = record();
    const phone = device(r.cloud());
    const laptop = device(r.cloud());
    phone.play('1.1', 0, 10, 10);
    await rest();
    laptop.erase(20);
    await rest();
    expect(phone.get().levels).toEqual({});
    expect(JSON.parse(r.read()!).levels).toEqual({});
  });

  it('is quiet when nothing changes, and joins quick steps into one write', async () => {
    const r = record();
    const phone = device(r.cloud());
    device(r.cloud());
    await rest(30);
    for (let i = 1; i <= 10; i++) phone.play('1.1', i, i);
    await rest(120);
    expect(r.line.writes).toBe(1);
  });

  it('leaves a record alone that it can’t read', async () => {
    const r = record();
    r.put('{"version":2}');
    const phone = device(r.cloud());
    phone.play('1.1', 1, 1);
    await rest();
    expect(r.read()).toBe('{"version":2}');
    expect(phone.states.at(-1)).toBe('waiting');
  });
});
