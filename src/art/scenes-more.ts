// Two places that only stage 1 uses: the gym desk and the tea stall with a second counter.
import {
  BL,
  G,
  NV,
  ORG,
  PINK,
  PUR,
  RED,
  TEAL,
  WOOD,
  YEL,
  at,
  awn,
  box,
  bush,
  cyl,
  desk,
  faceL,
  flat,
  glass,
  jar,
  kettle,
  lamp,
  pot,
  shd,
  slab,
  svg,
  tilesF,
  view,
  wtext,
} from './draw';
import { man } from './people';

const CREAM = '#f4f7fa';

/** One sheet of paper on the desk, with a coloured edge for each job. */
const paper = (x: number, color: string) =>
  box(x, 4.02, 1.14, 0.62, 0.62, 0.05, '#ffffff') + flat(x + 0.05, 4.07, 0.52, 0.14, color, 1.2);

const dumbbell = (x: number, y: number, z: number, c: string) =>
  box(x, y, z, 0.16, 0.3, 0.3, c) +
  box(x + 0.16, y + 0.1, z + 0.1, 0.3, 0.1, 0.1, '#c5ced8') +
  box(x + 0.46, y, z, 0.16, 0.3, 0.3, c);

export const gym = () => {
  view(22, 180, 78);
  let rack =
    shd(0.9, 0.7, 4.6, 0.8, 0.7) +
    box(0.9, 0.7, 0, 0.14, 0.8, 1.5, '#4a5672') +
    box(5.4, 0.7, 0, 0.14, 0.8, 1.5, '#4a5672');
  for (let row = 0; row < 2; row++) {
    rack += box(0.95, 0.7, 0.35 + row * 0.75, 4.55, 0.8, 0.1, '#7f8ea3');
    for (let i = 0; i < 5; i++)
      rack += dumbbell(1.15 + i * 0.86, 0.95, 0.46 + row * 0.75, [RED, BL, TEAL, ORG, PUR][(i + row) % 5]);
  }
  const jobs = [TEAL, YEL, BL, PINK, PUR];
  return svg(
    slab(8, 7.4, '#dfe6f2') +
      tilesF(8, 7.4, '#cdd7e6') +
      rack +
      pot(7.2, 0.9, 0, 1.3) +
      at(
        6.4,
        1.5,
        0,
        '<path d="M-8 0h16v-6h-16z" fill="#4a5672"/><path d="M-1-6h2v-40h-2z" fill="#7f8ea3"/><path d="M-22-60h44v18h-44z" fill="#14233a"/><text y="-46.500" text-anchor="middle" font-size="12.500" font-weight="800" fill="#ffc52e">GYM</text>',
      ) +
      G('owner', man(3.7, 2.9, RED, 1.3)) +
      desk(1.3, 3.8, 5) +
      jobs.map((c, i) => G('job' + i, paper(1.6 + i * 0.95, c))).join('') +
      G(
        'closed',
        at(
          3.9,
          4.9,
          0.75,
          `<rect x="-34" y="-13" width="68" height="25" rx="6" fill="${RED}"/><text y="5" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">CLOSED</text>`,
        ),
        0,
      ) +
      flat(1.2, 5.3, 5.6, 1.6, '#4f79d8', 0, 'opacity=".25"') +
      G('ravi', man(2, 5.9, ORG)) +
      G('asha', man(3.9, 6.1, TEAL)) +
      G('imran', man(6.2, 6, BL, 1.3, -2.6)),
    '24 2 310 252',
  );
};

/** One counter of the stall. The board above it shows the last token it gave. */
const counter = (x: number, name: string, color: string, tokenId: string) =>
  shd(x, 1.4, 3, 1.9, 0.8) +
  box(x, 1.4, 0, 0.14, 0.14, 3.5, '#8a5636') +
  box(x + 2.8, 1.4, 0, 0.14, 0.14, 3.5, '#8a5636') +
  G('maker' + name, man(x + 1.5, 2, name === 'A' ? CREAM : PUR, 1.2, name === 'A' ? 2.6 : -2.6)) +
  box(x + 0.05, 2.6, 0, 2.85, 0.75, 0.95, color) +
  box(x - 0.05, 2.5, 0.95, 3.05, 0.95, 0.14, '#d79a63') +
  (name === 'A' ? kettle(x + 0.5, 2.95, 1.09) : jar(x + 0.5, 2.9, 1.09, '#e0b068')) +
  glass(x + 2.4, 2.8, 1.09) +
  awn(x - 0.1, 1.3, 3.2, 1.2, 3.05, color, 6) +
  faceL(x + 1, 3.36, 0.18, 0.95, 0.62, '#fffaf0') +
  wtext(x + 1.47, 3.37, 0.33, '–', NV, 17, `id="${tokenId}"`);

export const counters = () => {
  view(21, 168, 92);
  return svg(
    slab(8.4, 7.6, '#f1d9b4') +
      tilesF(8.4, 7.6, '#e2c294') +
      counter(0.6, 'A', RED, 'boardA') +
      counter(4.7, 'B', TEAL, 'boardB') +
      G(
        'book',
        shd(3.75, 3.7, 0.9, 0.8, 0.3) +
          cyl(4.2, 4.1, 0.34, 0.95, WOOD, 1) +
          box(3.85, 3.75, 0.98, 0.72, 0.6, 0.13, YEL) +
          flat(3.93, 3.83, 0.56, 0.44, '#fffaf0', 1.12),
        0,
      ) +
      pot(7.9, 0.9, 0, 1) +
      bush(0.5, 6.9, 0.8, PINK) +
      lamp(4.2, 0.8, 3.1, 1) +
      G('meena', man(2.6, 6.6, PUR, 1.25)) +
      G('asha', man(1.7, 4.9, TEAL, 1.25)) +
      G('ravi', man(4.6, 6.7, ORG, 1.25, -2.6)) +
      G('imran', man(6.4, 5, BL, 1.25, -2.6)),
    '8 -8 330 268',
  );
};
