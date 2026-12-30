// The parts of the map, what they cost, and how taps run over it.
import { SPOTS, type Spot } from '../../art/scenes-stage4';
import type { Stage } from '../../art/Stage';
import type { Design, Placed, Play } from '../../engine/types';

export interface Parts {
  servers?: number;
  /** A server that is stronger, for six coins. */
  strong?: boolean;
  db?: 'none' | 'small' | 'big';
  cache?: boolean;
  files?: boolean;
  cdn?: boolean;
  index?: number;
}
/** The price list. A load balancer comes with the second server. */
export const price = (p: Parts) =>
  (p.strong ? 6 : 3 * (p.servers ?? 1)) +
  { none: 0, small: 4, big: 10 }[p.db ?? 'small'] +
  (p.cache ? 1 : 0) +
  (p.files ? 1 : 0) +
  (p.cdn ? 2 : 0) +
  (p.index ?? 0);

export const build =
  (p: Parts): Play =>
  (s) => {
    const db = p.db ?? 'small';
    const two = (p.servers ?? 1) > 1;
    const set = (on: boolean | undefined, ...ids: string[]) => (on ? s.show(...ids) : s.hide(...ids));
    set(false, 'x1', 'xc', 'xdb');
    set(two, 's2', 'lb', 'wlb');
    set(!two, 'w1');
    set(two && db !== 'none', 'w2');
    set(db !== 'none', 'wdb');
    set(db === 'small', 'db');
    set(db === 'big', 'big');
    set(p.cache, 'cache', 'wcache');
    set(p.files, 'files', 'wfiles');
    set(p.cdn, 'cdn', 'wcdn');
    set(Boolean(p.index), 'index');
  };

/** A design whose choices are parts on the map, with a price for each day. */
export const onMap = (
  design: Omit<Design, 'picture' | 'coins'>,
  parts: (placed: Placed) => Parts,
  limit?: number,
): Design => ({
  ...design,
  picture: (placed) => build(parts(placed)),
  ...(limit && { coins: { limit, count: (placed: Placed) => price(parts(placed)) } }),
});

/** A tap, or a crowd of them, runs from place to place. */
export const run = async (s: Stage, way: Spot[], what: 'tap' | 'many' = 'tap', ms = 420) => {
  s.show(what);
  for (const spot of way) {
    s.move(what, SPOTS[spot][0] - SPOTS.home[0], SPOTS[spot][1] - SPOTS.home[1], 0.001, ms);
    await s.wait(ms + 30);
  }
};
export const back = async (s: Stage, what: 'tap' | 'many' = 'tap') => {
  s.hide(what);
  s.move(what, 0, 0, 0.001, 0);
  await s.wait(150);
};

/** One tap goes all the way and comes back. */
export const trip =
  (...way: Spot[]): Play =>
  async (s) => {
    await run(s, way);
    await run(s, [...way].reverse().slice(1).concat('home'));
    await back(s);
  };
export const crowd =
  (...way: Spot[]): Play =>
  async (s) => {
    await run(s, way, 'many', 380);
    await back(s, 'many');
  };
/** The crowd runs into a part, and the part gives up. */
export const flood =
  (cross: 'x1' | 'xc' | 'xdb' | 'xpart', what: string, ...way: Spot[]): Play =>
  async (s) => {
    await run(s, way, 'many', 380);
    s.bump(what);
    s.show(cross);
    await s.wait(700);
    await back(s, 'many');
  };
export const dies =
  (cross: 'x1' | 'xc' | 'xdb' = 'x1', what = 's1'): Play =>
  async (s) => {
    s.bump(what);
    s.show(cross);
    await s.wait(700);
  };
/** What the two phones show. */
export const phones =
  (a: string, b = a): Play =>
  async (s) => {
    s.text('pa', a);
    s.text('pb', b);
    await s.wait(500);
  };
/** One play after the other. (Not called `then`: a file that exports that name looks like a promise.) */
export const inTurn =
  (...plays: Play[]): Play =>
  async (s) => {
    for (const play of plays) await play(s);
  };
