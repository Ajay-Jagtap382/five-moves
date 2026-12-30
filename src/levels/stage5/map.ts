// The map of stages 5 and 6: the town of stage 4 with copies, a queue, a worker and other companies.
import type { Design, Placed, Play } from '../../engine/types';
import { build as base, price as basePrice, type Parts } from '../stage4/map';

export { back, crowd, dies, flood, inTurn, phones, run, trip } from '../stage4/map';

export interface More extends Parts {
  /** Copies of the database. */
  copies?: 0 | 1 | 2;
  queue?: boolean;
  worker?: boolean;
  /** The worker takes its jobs from a table in the database. */
  jobs?: boolean;
  side?: boolean;
  /** Another company, outside our map: a bank, for example. */
  bank?: string;
  /** Another part of our own: reviews, for example. */
  part?: string;
  /** Other words on the labels, by the id of the label. */
  names?: Record<string, string>;
  /** The price, for maps with more parts than the picture can show. */
  coins?: number;
}
export const price = (p: More) => basePrice(p) + 4 * (p.copies ?? 0) + (p.queue ? 1 : 0) + (p.worker ? 1 : 0);

export const build =
  (p: More): Play =>
  async (s) => {
    await base(p)(s);
    const set = (on: unknown, ...ids: string[]) => (on ? s.show(...ids) : s.hide(...ids));
    const two = (p.servers ?? 1) > 1;
    const copies = p.copies ?? 0;
    set(false, 'xpart', 'xworker');
    set(copies > 0, 'c1', 'wc1');
    set(copies > 1, 'c2', 'wc2');
    set(p.queue, 'queue');
    set(p.worker, 'worker');
    set(p.queue && p.worker, 'wqueue');
    set(p.jobs, 'wjobs');
    set(p.side, 'side');
    set(p.side && p.queue, 'wside');
    set(p.bank, 'bank', 'wbank');
    set(p.bank && two, 'wbank2');
    set(p.part, 'part', 'wpart');
    for (const [id, text] of Object.entries({
      ...(p.bank && { tbank: p.bank }),
      ...(p.part && { tpart: p.part }),
      ...p.names,
    }))
      s.text(id, text);
  };

/** A design whose choices are parts on the map. With a limit, each part costs coins. */
export const onMap = (
  design: Omit<Design, 'picture' | 'coins'>,
  parts: (placed: Placed) => More,
  limit?: number,
): Design => ({
  ...design,
  picture: (placed) => build(parts(placed)),
  ...(limit && { coins: { limit, count: (placed: Placed) => price(parts(placed)) } }),
});

/** For a step without a design: the map as it stands, then a play on it. */
export const scene =
  (parts: More, play?: Play): Play =>
  async (s) => {
    await build(parts)(s);
    await play?.(s);
  };
/** A part of the map gives up. */
export const stops =
  (what: 'part' | 'worker'): Play =>
  async (s) => {
    s.bump(what);
    s.show(what === 'part' ? 'xpart' : 'xworker');
    await s.wait(700);
  };
/** Labels change while a play runs. */
export const names =
  (texts: Record<string, string>): Play =>
  async (s) => {
    for (const [id, text] of Object.entries(texts)) s.text(id, text);
    await s.wait(300);
  };
