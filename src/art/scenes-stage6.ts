// The place of level 6.5: a town cut into squares, with drivers in it.
import { BL, G, NV, ORG, PUR, RED, TEAL, WH, YEL, at, box, bush, flat, line, shd, slab, svg, tree, view } from './draw'; // prettier-ignore
import { man } from './people';

const SIDE = 1.65;
/** Where each driver stands, in tiles. d1 is close to Asha, just across a line. */
const DRIVERS: [string, number, number, string][] = [
  ['d5', 1, 0.8, BL],
  ['d6', 7.3, 0.9, PUR],
  ['d2', 4.1, 2.2, BL],
  ['d1', 5.35, 3.8, YEL],
  ['d7', 7.6, 4.2, TEAL],
  ['d3', 2.1, 5.6, PUR],
  ['d8', 0.8, 7.4, RED],
  ['d4', 7.4, 7.5, BL],
];
const car = (x: number, y: number, c: string) =>
  shd(x - 0.35, y - 0.25, 0.7, 0.5, 0.2) +
  box(x - 0.38, y - 0.24, 0.08, 0.76, 0.48, 0.2, c) +
  box(x - 0.2, y - 0.2, 0.28, 0.42, 0.4, 0.18, c === WH ? BL : '#dff0fb');
const area = (from: [number, number], to: [number, number], c: string, o: number) =>
  flat(from[0] * SIDE, from[1] * SIDE, (to[0] - from[0]) * SIDE, (to[1] - from[1]) * SIDE, c, 0, `opacity="${o}"`); // prettier-ignore

export const squares = () => {
  view(21, 172, 76);
  const grid = [0, 1, 2, 3, 4, 5]
    .map(
      (i) =>
      line([[i * SIDE, 0, 0.01], [i * SIDE, 5 * SIDE, 0.01]], '#fff', 2, 'opacity=".8"') + // prettier-ignore
      line([[0, i * SIDE, 0.01], [5 * SIDE, i * SIDE, 0.01]], '#fff', 2, 'opacity=".8"'), // prettier-ignore
    )
    .join('');
  return svg(
    slab(5 * SIDE, 5 * SIDE) +
      G('all', area([0, 0], [5, 5], YEL, 0.5), 0) +
      G('nine', area([1, 1], [4, 4], YEL, 0.6), 0) +
      G('one', area([2, 2], [3, 3], YEL, 0.75), 0) +
      grid +
      G(
        'split',
        line(
          [
            [3.5 * SIDE, 4 * SIDE, 0.02],
            [3.5 * SIDE, 5 * SIDE, 0.02],
          ],
          RED,
          2.5,
        ) +
          line(
            [
              [3 * SIDE, 4.5 * SIDE, 0.02],
              [4 * SIDE, 4.5 * SIDE, 0.02],
            ],
            RED,
            2.5,
          ),
        0,
      ) + // prettier-ignore
      tree(0.5, 3.6, 0.7) +
      DRIVERS.slice(0, 4)
        .map(([id, x, y, c]) => G(id, car(x, y, c)))
        .join('') +
      G('asha', man(4.55, 3.75, TEAL, 1)) +
      DRIVERS.slice(4)
        .map(([id, x, y, c]) => G(id, car(x, y, c)))
        .join('') +
      G('ravi', man(2.9, 7.2, ORG, 1)) +
      G(
        'stadium',
        Array.from({ length: 9 }, (_, i) => car(5.25 + (i % 3) * 0.55, 6.9 + Math.floor(i / 3) * 0.5, [BL, YEL, PUR, TEAL][i % 4])).join('') + // prettier-ignore
          at(5.8, 7.3, 1.35, `<rect x="-31" y="-17" width="62" height="17" rx="8.500" fill="#fff"/><text y="-5" text-anchor="middle" font-size="10.500" font-weight="800" fill="${NV}">Stadium</text>`), // prettier-ignore
        0,
      ) +
      bush(0.6, 5.4, 0.8, RED),
    '0 30 340 256',
  );
};
