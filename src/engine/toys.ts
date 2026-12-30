// The sums behind the two toys of stage 6: a film in the metro (6.4) and a gate for a crowd (6.6).

/** What one second of film weighs, in megabits, and what a piece is worth. */
export const QUALITY = {
  low: { name: 'Low', weight: 1, points: 0 },
  medium: { name: 'Medium', weight: 2.5, points: 1 },
  high: { name: 'High', weight: 5, points: 2 },
};
export type Quality = keyof typeof QUALITY;
export const PIECE = 4;
const TANK = 16;
export const FIRST = 8;

export interface Trip {
  /** Seconds of film that are saved on the phone. */
  tank: number;
  points: number;
  changes: number;
  /** How long the last piece took to arrive. */
  took: number;
  stopped: boolean;
}
export const startTrip: Trip = { tank: FIRST, points: 0, changes: 0, took: 0, stopped: false };

/** Fetches one more piece, while the film goes on. */
export function fetchPiece(trip: Trip, quality: Quality, signal: number, last?: Quality): Trip {
  const took = (PIECE * QUALITY[quality].weight) / signal;
  const left = trip.tank - took;
  return {
    took,
    stopped: trip.stopped || left < 0,
    tank: Math.min(TANK, Math.max(0, left) + PIECE),
    points: trip.points + QUALITY[quality].points,
    changes: trip.changes + (last && last !== quality ? 1 : 0),
  };
}

/** A whole trip, by a rule that sees only what the phone knows. */
export function ride(
  signals: number[],
  rule: (trip: Trip, last: Quality) => Quality,
  first: Quality = 'medium',
) {
  let trip = startTrip;
  let last = first;
  signals.forEach((signal, i) => {
    const next = i ? rule(trip, last) : first;
    trip = fetchPiece(trip, next, signal, i ? last : undefined);
    last = next;
  });
  return trip;
}
const LADDER: Quality[] = ['low', 'medium', 'high'];
const step = (q: Quality, by: number) => LADDER[Math.min(2, Math.max(0, LADDER.indexOf(q) + by))];
export const RULES = {
  /** Looks at how long the last piece took. */
  speed: (trip: Trip, last: Quality) => step(last, trip.took > 4 ? -1 : trip.took < 2 ? 1 : 0),
  /** Always the best. */
  best: (): Quality => 'high',
  /** Looks only at the tank. */
  tank: (trip: Trip): Quality => (trip.tank < 4 ? 'low' : 'high'),
};
export const METRO = [8, 8, 6, 3, 1, 1, 2, 5, 8, 8];
export const BUS = [5, 2, 1, 1, 4, 8, 8, 3, 2, 6];

// ---------------------------------------------------------------- the gate

export interface Evening {
  sold: number;
  /** Seats that came back, because the bank was too slow. */
  back: number;
  /** Seats that nobody got. */
  empty: number;
}
/** Half of those who come in choose a seat, and pay five seconds later. The bank takes ten payments a second. */
export function evening(rate: number, seconds = 60, seats = 500, bank = 10): Evening {
  let line: { left: number; came: number }[] = [];
  let sold = 0;
  let back = 0;
  let held = 0;
  let rest = 0;
  for (let t = 0; t < seconds; t++) {
    if (t >= 5) {
      rest += rate / 2;
      const want = Math.floor(rest);
      rest -= want;
      const got = Math.min(want, seats - sold - held);
      if (got > 0) {
        line.push({ left: got, came: t });
        held += got;
      }
    }
    let can = bank;
    for (const group of line) {
      const paid = Math.min(can, group.left);
      group.left -= paid;
      can -= paid;
      sold += paid;
      held -= paid;
    }
    for (const group of line)
      if (group.left && t - group.came >= 15) {
        back += group.left;
        held -= group.left;
        group.left = 0;
      }
    line = line.filter((group) => group.left);
  }
  return { sold, back, empty: seats - sold };
}
