// The places of stage 3.
import {
  BL,
  G,
  NV,
  ORG,
  PINK,
  PUR,
  RED,
  TEAL,
  WH,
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
  lamp,
  line,
  pot,
  sh,
  shd,
  slab,
  svg,
  tilesF,
  tree,
  view,
  wtext,
} from './draw';
import { man } from './people';

const CREAM = '#f4f7fa';
const sign = (x: number, y: number, z: number, text: string, c: string, w: number, id = '') =>
  at(
    x,
    y,
    z,
    `<rect x="${-w / 2}" y="-20" width="${w}" height="20" rx="6" fill="${c}"/><text ${id && `id="${id}"`} y="-5.500" text-anchor="middle" font-size="12.500" font-weight="800" fill="${c === YEL || c === CREAM ? NV : '#fff'}">${text}</text>`,
  );

/** Three friends at a table, and one bill. */
export const cafe = () => {
  view(22, 180, 72);
  return svg(
    slab(8, 7.4, '#f1d9b4') +
      tilesF(8, 7.4, '#e2c294') +
      shd(1, 0.7, 5.8, 0.9, 0.6) +
      box(1, 0.7, 0, 5.8, 0.9, 1.1, TEAL) +
      box(0.9, 0.6, 1.1, 6, 1.1, 0.14, '#fffaf0') +
      [1.5, 2.3, 3.1, 5.2, 6].map((x) => glass(x, 1.1, 1.24)).join('') +
      cyl(4.2, 1.1, 0.3, 0.4, ORG, 1) +
      awn(0.8, 0.5, 6.2, 1, 2.7, TEAL, 10) +
      box(0.9, 0.6, 0, 0.12, 0.12, 2.8, '#8a5636') +
      box(6.8, 0.6, 0, 0.12, 0.12, 2.8, '#8a5636') +
      G('asha', man(2.1, 3.6, TEAL, 1.3)) +
      G('meena', man(5.6, 3.3, PUR, 1.3, -2.6)) +
      shd(2.6, 3.8, 2.6, 1.9, 0.5) +
      box(2.7, 3.9, 0, 0.14, 0.14, 0.95, '#8a5636') +
      box(5, 5.4, 0, 0.14, 0.14, 0.95, '#8a5636') +
      box(2.7, 5.4, 0, 0.14, 0.14, 0.95, '#8a5636') +
      box(2.5, 3.7, 0.95, 2.8, 2, 0.14, '#d79a63') +
      cyl(3.2, 4.3, 0.24, 0.1, WH, 1) +
      cyl(4.6, 4.4, 0.24, 0.1, WH, 1) +
      glass(3.9, 4.1, 1.09, 0.8) +
      G(
        'bill',
        at(
          3.9,
          5,
          1.09,
          `<path d="M-9-26h18v26l-3-2-3 2-3-2-3 2-3-2-3 2z" fill="#fff"/><path d="M-6-21h12M-6-17h9M-6-13h12" stroke="#a9b6c5" stroke-width="1.500"/><text id="sum" y="-4" text-anchor="middle" font-size="8.500" font-weight="800" fill="${NV}">₹100</text>`,
        ),
      ) + // prettier-ignore
      G(
        'paisa',
        at(
          4.9,
          5.3,
          1.09,
          '<ellipse rx="6" ry="3.500" cy="1" fill="#a86a2a"/><ellipse rx="6" ry="3.500" fill="#d9914a"/>',
        ),
        0,
      ) + // prettier-ignore
      pot(7.3, 3, 0, 1.2) +
      bush(0.7, 6.8, 0.9, PINK) +
      G('ravi', man(4.2, 6.6, ORG, 1.3, -2.6)),
    '24 6 310 254',
  );
};

/** Cards in a row, holding hands. */
export const cards = () => {
  view(22, 180, 76);
  const card = (i: number, n: string, c: string) =>
    G(
      'k' + i,
      box(0.9 + i * 1.6, 3.1, 1.14, 1.05, 0.12, 1.25, '#ffffff') +
        faceL(1.02 + i * 1.6, 3.23, 1.27, 0.8, 1, c) +
        wtext(1.42 + i * 1.6, 3.24, 1.58, n, '#fff', 17),
    );
  const hand = (i: number, o = 1) =>
    G('h' + i, line([[1.98 + i * 1.6, 3.35, 2], [2.48 + i * 1.6, 3.35, 2]], NV, 3) + line([[1.98 + i * 1.6, 3.35, 1.55], [2.48 + i * 1.6, 3.35, 1.55]], '#7f8ea3', 3), o); // prettier-ignore
  return svg(
    slab(8, 7.4, '#dfe6f2') +
      tilesF(8, 7.4, '#cdd7e6') +
      shd(1, 0.7, 5.4, 0.7, 0.6) +
      box(1, 0.7, 0, 5.4, 0.7, 2.6, WOOD) +
      [0, 1, 2]
        .map(
          (r) =>
            faceL(1.15, 1.41, 0.2 + r * 0.8, 5.1, 0.62, '#8a4f2a') +
            [0, 1, 2, 3, 4, 5, 6, 7]
              .map((i) =>
                faceL(
                  1.25 + i * 0.62,
                  1.42,
                  0.24 + r * 0.8,
                  0.42,
                  0.3 + ((i * 3 + r) % 3) * 0.1,
                  [RED, TEAL, ORG, BL, PUR][(i + r) % 5],
                ),
              )
              .join(''),
        )
        .join('') + // prettier-ignore
      desk(0.6, 2.9, 6.8) +
      [0, 1, 2].map((i) => hand(i)).join('') +
      card(0, '4', TEAL) +
      card(1, '1', ORG) +
      card(2, '3', BL) +
      card(3, '2', PUR) +
      pot(7.3, 1.1, 0, 1.3) +
      G('ravi', man(2.6, 5.8, ORG)) +
      G('asha', man(5.4, 5.9, TEAL, 1.3, -2.6)),
    '24 10 310 250',
  );
};

/** A small cinema with two ticket windows. */
export const cinema = () => {
  view(21, 176, 80);
  let seats = '';
  for (let r = 0; r < 3; r++)
    for (let i = 0; i < 6; i++) {
      const x = 1.3 + i * 0.82,
        y = 2.3 + r * 0.95,
        c = (i * 5 + r) % 4 ? '#c9384a' : '#7f8ea3';
      const one = (k: string) =>
        box(x, y, 0, 0.62, 0.55, 0.32, sh(k, -0.1)) + box(x, y + 0.5, 0, 0.62, 0.14, 0.85, k);
      seats += r === 1 && i === 2 ? G('seat', one(YEL)) + G('sold', one('#7f8ea3'), 0) : one(c);
    }
  return svg(
    slab(8.4, 8, '#3b4a72') +
      tilesF(8.4, 8, '#46578a') +
      box(0.9, 0.5, 0, 5.6, 0.2, 3, '#22304f') +
      faceL(1.15, 0.71, 0.75, 5.1, 2, '#fffbe8') +
      faceL(1.15, 0.71, 0.75, 5.1, 0.6, '#ffb98a') +
      at(
        3.7,
        0.72,
        1.6,
        `<circle r="13" cy="-10" fill="${YEL}" opacity=".9"/><path d="M-40 14q18-22 34-6t40-14v28h-74z" fill="${PUR}" opacity=".55"/>`,
      ) + // prettier-ignore
      seats +
      shd(6.9, 1, 1, 2, 0.4) +
      box(6.9, 1, 0, 1, 2, 1.1, RED) +
      box(6.8, 0.9, 1.1, 1.2, 2.2, 0.14, '#fffaf0') +
      sign(7.4, 1.6, 1.3, 'TICKETS', YEL, 62) +
      G('w1', man(2, 6.6, TEAL, 1.25)) +
      G('w2', man(4.6, 6.8, ORG, 1.25, -2.6)) +
      G('clock', sign(6.9, 6.4, 0.6, '10:00', CREAM, 50, 'time')) +
      lamp(8, 4, 2.4, 1),
    '6 6 340 262',
  );
};

/** A kitchen that sends food out, with a rider at the door. */
export const kitchen = () => {
  view(22, 180, 76);
  const bike = (x: number, y: number) =>
    at(x, y, 0, `<ellipse cx="2" cy="1" rx="26" ry="6" fill="#16205a" opacity=".2"/><circle cx="-15" cy="-7" r="8" fill="none" stroke="${NV}" stroke-width="3"/><circle cx="18" cy="-7" r="8" fill="none" stroke="${NV}" stroke-width="3"/><path d="M-15-7l9-15h14l10 15M-6-22l6 15h18" fill="none" stroke="${RED}" stroke-width="3" stroke-linejoin="round"/><path d="M8-22l-2-7h7" fill="none" stroke="${NV}" stroke-width="2.500"/><rect x="-24" y="-36" width="19" height="16" rx="2.500" fill="${TEAL}"/><path d="M-11-25h9" stroke="${NV}" stroke-width="3.500" stroke-linecap="round"/>`); // prettier-ignore
  return svg(
    slab(8, 7.4, '#f1d9b4') +
      tilesF(8, 7.4, '#e2c294') +
      shd(0.8, 0.7, 5, 1.1, 0.8) +
      box(0.8, 0.7, 0, 5, 1.1, 1.05, '#c5ced8') +
      box(0.7, 0.6, 1.05, 5.2, 1.3, 0.12, WH) +
      cyl(1.7, 1.2, 0.36, 0.4, NV, 1) +
      cyl(3, 1.2, 0.3, 0.55, RED, 1) +
      cyl(4.6, 1.2, 0.38, 0.3, '#7f8ea3', 1) +
      at(
        1.7,
        1.2,
        1.7,
        '<g class="steam" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" opacity=".8"><path d="M-4 0q4-5 0-10t1-8"/><path d="M4-3q4-5 0-9"/></g>',
      ) + // prettier-ignore
      G('cook', man(3.6, 2.6, CREAM, 1.25)) +
      desk(1.3, 3.5, 4.6) +
      G('food', box(3.1, 3.75, 1.14, 0.8, 0.6, 0.45, ORG) + flat(3.4, 3.75, 0.16, 0.6, '#fffaf0', 1.6)) +
      box(4.6, 3.7, 1.14, 0.5, 0.5, 0.06, YEL) +
      pot(7.2, 1.2, 0, 1.3) +
      G('ravi', man(2.2, 5.6, ORG, 1.25)) +
      G('meena', man(4.1, 6.4, PUR, 1.25, -2.6)) +
      G('bike', bike(6.3, 5.6)),
    '24 6 310 254',
  );
};

/** A gate that lets people in one after the other, and a robot in the line. */
export const gate = () => {
  view(21, 178, 78);
  const robot = (x: number, y: number) =>
    at(x, y, 0, `<ellipse cy="1" rx="13" ry="4.500" fill="#16205a" opacity=".25"/><path d="M-6 0v-9M6 0v-9" stroke="#33405c" stroke-width="4"/><rect x="-11" y="-32" width="22" height="24" rx="5" fill="#8fa3bd"/><rect x="-7" y="-26" width="14" height="9" rx="2" fill="${NV}"/><circle cx="-3" cy="-21.500" r="1.600" fill="#8dffc4"/><circle cx="3" cy="-21.500" r="1.600" fill="#8dffc4"/><rect class="hd" x="-10" y="-50" width="20" height="16" rx="5" fill="#a9b6c5"/><circle cx="-4" cy="-42" r="2.300" fill="${RED}"/><circle cx="4" cy="-42" r="2.300" fill="${RED}"/><path d="M0-50v-6" stroke="#33405c" stroke-width="2"/><circle cy="-58" r="2.500" fill="${YEL}"/>`, 1.05); // prettier-ignore
  return svg(
    slab(8.4, 8) +
      flat(3.2, 0, 1.9, 8, '#e6d6bd') +
      shd(1, 0.7, 6.2, 1.9, 1) +
      box(1, 0.7, 0, 6.2, 1.9, 3, BL) +
      box(0.9, 0.6, 3, 6.4, 2.1, 0.18, '#9cc0ff') +
      [1.4, 2.2, 5.5, 6.3].map((x) => faceL(x, 2.61, 1, 0.55, 1.1, 'url(#gw)')).join('') +
      faceL(3.4, 2.61, 0, 1.5, 2.1, '#14305f') +
      box(2.9, 3.5, 0, 0.3, 0.5, 1.2, NV) +
      box(5.1, 3.5, 0, 0.3, 0.5, 1.2, NV) +
      G(
        'bar',
        line(
          [
            [3.2, 3.8, 0.95],
            [5.1, 3.8, 0.95],
          ],
          RED,
          5,
        ),
      ) + // prettier-ignore
      shd(6, 3.9, 0.9, 0.9, 0.3) +
      cyl(6.4, 4.3, 0.42, 1, '#8fa3bd', 1) +
      [0, 1, 2, 3]
        .map((i) =>
          G(
            'c' + i,
            at(
              6.3 + (i % 2) * 0.22,
              4.2 + (i > 1 ? 0.2 : 0),
              1 + i * 0.09,
              '<ellipse rx="7" ry="4" cy="1.500" fill="#c98a12"/><ellipse rx="7" ry="4" fill="#ffc52e"/>',
            ),
          ),
        )
        .join('') + // prettier-ignore
      G('asha', man(4.1, 5.3, TEAL, 1.2)) +
      G('ravi', man(3.7, 6.6, ORG, 1.2)) +
      G('bot', robot(4.9, 7.2)) +
      tree(0.5, 4.6, 1.1) +
      tree(7.2, 6.2, 1) +
      bush(1.5, 6.8, 1, YEL),
    '10 -2 336 266',
  );
};

/** A hospital desk with a number board and people who wait. */
export const clinic = () => {
  view(22, 180, 76);
  const chair = (x: number) =>
    box(x, 5.2, 0, 0.75, 0.65, 0.4, BL) + box(x, 5.15, 0.4, 0.75, 0.12, 0.6, sh(BL, 0.15));
  return svg(
    slab(8, 7.4, '#dfe6f2') +
      tilesF(8, 7.4, '#cdd7e6') +
      box(0.7, 0.5, 0, 6.2, 0.2, 3, '#f7f8fb') +
      faceL(3, 0.71, 1.6, 0.35, 1.05, RED) +
      faceL(2.65, 0.71, 1.95, 1.05, 0.35, RED) +
      box(4.6, 0.72, 1.7, 1.7, 0.1, 0.95, NV) +
      wtext(5.45, 0.84, 1.95, '4', '#8dffc4', 20, 'id="board"') +
      G('nurse', man(3, 2.1, WH, 1.3)) +
      desk(1.4, 2.9, 4) +
      box(4.4, 3.1, 1.14, 0.6, 0.5, 0.3, YEL) +
      chair(1.1) +
      chair(2.3) +
      chair(3.5) +
      pot(7.2, 1.2, 0, 1.4) +
      G('asha', man(1.9, 6.2, TEAL, 1.2)) +
      G('meena', man(3.4, 6.3, PUR, 1.2)) +
      G('ravi', man(5.7, 5, ORG, 1.3, -2.6)),
    '24 6 310 254',
  );
};
