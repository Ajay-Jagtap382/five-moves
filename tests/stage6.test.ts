import { describe, expect, it } from 'vitest';
import { BUS, METRO, RULES, evening, fetchPiece, ride, startTrip } from '../src/engine/toys';
import type { FilmStep } from '../src/engine/types';
import { LEVELS } from '../src/levels';

describe('the film in the metro', () => {
  const film = LEVELS.flatMap((l) => l.steps).find((s): s is FilmStep => s.type === 'film')!;
  it('our own way wins', () => {
    let trip = startTrip;
    film.way.forEach((q, i) => (trip = fetchPiece(trip, q, film.signals[i], film.way[i - 1])));
    expect(trip.stopped).toBe(false);
    expect(trip.points).toBeGreaterThanOrEqual(film.points);
    expect(trip.changes).toBeLessThanOrEqual(film.changes);
  });
  it('the rule that we call right survives both trips, the others none', () => {
    for (const signals of [METRO, BUS]) {
      expect(ride(signals, RULES.speed).stopped).toBe(false);
      expect(ride(signals, RULES.best, 'high').stopped).toBe(true);
      expect(ride(signals, RULES.tank, 'high').stopped).toBe(true);
    }
  });
});

describe('the gate', () => {
  it.each([19, 22, 28])('%i a second sells all and loses none', (rate) =>
    expect(evening(rate)).toEqual({ sold: 500, back: 0, empty: 0 }),
  );
  it('too slow leaves seats, too fast loses them', () => {
    expect(evening(15).empty).toBeGreaterThan(0);
    expect(evening(40).back).toBeGreaterThan(0);
  });
});
