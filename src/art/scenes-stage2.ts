// The places of stage 2.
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
  faceR,
  flat,
  lamp,
  line,
  mini,
  pot,
  sh,
  shd,
  shelf,
  slab,
  svg,
  tilesF,
  tree,
  view,
  wtext,
} from './draw';
import { man } from './people';

const CREAM = '#f4f7fa';

/** A label that stands in the picture. */
const sign = (x: number, y: number, z: number, text: string, c: string, w = 44, id = '') =>
  at(
    x,
    y,
    z,
    `<rect x="${-w / 2}" y="-20" width="${w}" height="20" rx="6" fill="${c}"/><text ${id && `id="${id}"`} y="-5.500" text-anchor="middle" font-size="12.500" font-weight="800" fill="${c === YEL || c === CREAM ? NV : '#fff'}">${text}</text>`,
  );

/** Three children round a snake and ladder board. */
export const board = () => {
  view(22, 180, 70);
  const n = 6,
    q = 0.72,
    x0 = 1.9,
    y0 = 1.7;
  let squares = '';
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++)
      squares += flat(
        x0 + c * q,
        y0 + r * q,
        q,
        q,
        (r + c) % 2 ? '#fff6e6' : ['#ffd98a', '#a6e3d5', '#ffb9ad', '#bcd0ff'][(r * 2 + c) % 4],
        0.62,
      );
  const mid = (c: number, r: number) => [x0 + (c + 0.5) * q, y0 + (r + 0.5) * q, 0.66];
  const ladder = (a: number[], b: number[]) => {
    const [ax, ay, z] = mid(a[0], a[1]),
      [bx, by] = mid(b[0], b[1]);
    let o =
      line([[ax - 0.12, ay, z], [bx - 0.12, by, z]], '#8a4f2a', 3) + // prettier-ignore
      line([[ax + 0.16, ay, z], [bx + 0.16, by, z]], '#8a4f2a', 3); // prettier-ignore
    for (let i = 1; i < 7; i++) {
      const x = ax + ((bx - ax) * i) / 7,
        y = ay + ((by - ay) * i) / 7;
      o += line([[x - 0.12, y, z], [x + 0.16, y, z]], '#c98a58', 2.4); // prettier-ignore
    }
    return o;
  };
  const snake = (a: number[], b: number[], c: string) => {
    const [ax, ay, z] = mid(a[0], a[1]),
      [bx, by] = mid(b[0], b[1]),
      pts = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14,
        k = Math.sin(t * Math.PI * 3) * 0.22;
      pts.push([ax + (bx - ax) * t + k, ay + (by - ay) * t - k, z]);
    }
    return (
      line(pts, sh(c, -0.25), 7) +
      line(pts, c, 4.6) +
      at(ax, ay, z, `<circle r="5" fill="${c}"/><circle cx="-1.800" cy="-1.500" r="1.200" fill="#fff"/><circle cx="1.800" cy="-1.500" r="1.200" fill="#fff"/>`) // prettier-ignore
    );
  };
  const pawn = (id: string, c: number, r: number, col: string) =>
    G(
      id,
      at(
        mid(c, r)[0],
        mid(c, r)[1],
        0.64,
        `<ellipse rx="6" ry="2.800" fill="#16205a" opacity=".25"/><path d="M-5 0q1-9 3-11h4q2 2 3 11z" fill="${col}"/><circle cy="-13" r="4.200" fill="${sh(col, 0.15)}"/>`,
      ),
    );
  return svg(
    slab(8, 7.4, '#f1d9b4') +
      flat(0.7, 0.6, 6.6, 6.2, '#4f79d8', 0, 'opacity=".25"') +
      G('asha', man(1.1, 1.5, TEAL, 1.2)) +
      G('ravi', man(4.6, 1, ORG, 1.2, -2.6)) +
      shd(x0 - 0.2, y0 - 0.2, n * q + 0.4, n * q + 0.4, 0.5) +
      box(x0 - 0.2, y0 - 0.2, 0, n * q + 0.4, n * q + 0.4, 0.6, WOOD) +
      squares +
      ladder([1, 5], [3, 1]) +
      snake([5, 1], [4, 5], TEAL) +
      snake([1, 0], [0, 3], RED) +
      pawn('p1', 2, 5, TEAL) +
      pawn('p2', 0, 4, ORG) +
      pawn('p3', 3, 4, PUR) +
      G('die', at(6.7, 4.6, 0, `<path d="M0-14l9 4v9l-9 5-9-5v-9z" fill="#fff"/><path d="M0-5l9-5v9l-9 5z" fill="#d5dfec"/><circle cy="-9.500" r="1.700" fill="${NV}"/><circle cx="-4.500" cy="-3" r="1.500" fill="${NV}"/><circle cx="4.500" cy="-3" r="1.500" fill="${NV}"/>`)) + // prettier-ignore
      G('die2', at(7.1, 5.5, 0, `<path d="M0-14l9 4v9l-9 5-9-5v-9z" fill="${YEL}"/><path d="M0-5l9-5v9l-9 5z" fill="#e2a516"/><circle cy="-9.500" r="1.700" fill="${NV}"/><circle cx="-4.500" cy="-3" r="1.500" fill="${NV}"/>`), 0) + // prettier-ignore
      G('meena', man(3.1, 6.8, PUR, 1.2, -2.6)) +
      G('coin', at(6.2, 6.4, 0, '<ellipse rx="9" ry="5" cy="1.500" fill="#c98a12"/><ellipse rx="9" ry="5" fill="#ffc52e"/><text y="3" text-anchor="middle" font-size="8" font-weight="800" fill="#8a5a00">₹</text>'), 0), // prettier-ignore
    '24 8 310 252',
  );
};

/** A drinks machine in a station. */
export const vending = () => {
  view(23, 178, 96);
  const cans = [RED, TEAL, ORG, BL, PUR, YEL];
  let rack = '';
  for (let r = 0; r < 3; r++) {
    rack += faceL(2.25, 3.62, 1.35 + r * 0.85, 1.75, 0.07, '#8fa3bd');
    for (let i = 0; i < 4; i++)
      rack += faceL(2.35 + i * 0.42, 3.63, 1.43 + r * 0.85, 0.28, 0.5, cans[(i + r * 2) % 6]);
  }
  return svg(
    slab(8, 7.4, '#dfe6f2') +
      tilesF(8, 7.4, '#cdd7e6') +
      line([[1.8, 2.6, 0.1], [0.9, 2.6, 0.1], [0.9, 1, 0.1]], '#33405c', 3) + // prettier-ignore
      shd(1.8, 2, 3.2, 1.6, 1) +
      box(1.8, 2, 0, 3.2, 1.6, 4.3, RED) +
      box(1.7, 1.9, 4.3, 3.4, 1.8, 0.2, '#c93a2a') +
      faceL(2.1, 3.61, 1.2, 2, 2.75, '#1c2f4c') +
      rack +
      faceL(2.1, 3.64, 1.2, 2, 2.75, 'url(#gw)', 'opacity=".22"') +
      faceL(4.25, 3.62, 2.9, 0.6, 0.62, '#0f1c30') +
      wtext(4.55, 3.63, 3.08, '₹0', '#8dffc4', 11, 'id="screen"') +
      faceL(4.32, 3.62, 2.2, 0.46, 0.42, '#5de0a0') +
      G('press', faceL(4.32, 3.63, 2.2, 0.46, 0.42, YEL), 0) +
      faceL(4.45, 3.62, 1.7, 0.2, 0.3, NV) +
      faceL(2.3, 3.62, 0.3, 1.6, 0.55, '#7a2118') +
      G('can', at(3, 3.9, 0.35, `<rect x="-5" y="-15" width="10" height="16" rx="2.500" fill="${TEAL}"/><rect x="-5" y="-11" width="10" height="4" fill="#fff" opacity=".7"/>`), 0) + // prettier-ignore
      G('can2', at(3.6, 4.2, 0.2, `<rect x="-5" y="-15" width="10" height="16" rx="2.500" fill="${ORG}"/><rect x="-5" y="-11" width="10" height="4" fill="#fff" opacity=".7"/>`), 0) + // prettier-ignore
      G('dark', box(1.8, 2, 0, 3.2, 1.6, 4.3, '#0f1c30'), 0) +
      G('plug', at(0.9, 0.9, 0.1, '<path d="M-7-14h14v12h-14z" fill="#33405c"/><path d="M-4-20v6M4-20v6" stroke="#a9b6c5" stroke-width="2.500"/>')) + // prettier-ignore
      pot(6.9, 1.2, 0, 1.3) +
      box(5.6, 2.4, 0, 0.9, 0.9, 1.1, '#4a5672') +
      G('ravi', man(3.4, 5.6, ORG, 1.3, -2.6)) +
      G('asha', man(6.3, 5.2, TEAL, 1.3, -2.6)) +
      G('coin', at(4.2, 4.6, 0.8, '<ellipse rx="7" ry="7" fill="#c98a12"/><ellipse rx="6" ry="6" fill="#ffc52e"/><text y="3.500" text-anchor="middle" font-size="9" font-weight="800" fill="#8a5a00">₹</text>'), 0), // prettier-ignore
    '24 6 310 262',
  );
};

/** A parking lot with one gate, four spaces and a price board. */
export const parking = () => {
  view(20, 178, 84);
  let bays = '';
  for (let i = 0; i < 5; i++) bays += line([[1 + i * 1.25, 0.8, 0.02], [1 + i * 1.25, 2.9, 0.02]], '#fff', 3); // prettier-ignore
  return svg(
    slab(9, 8.4) +
      box(0.6, 0.5, -0.02, 7.4, 6.4, 0.04, '#5b6b84') +
      bays +
      line(
        [
          [1.3, 4.4, 0.03],
          [7.4, 4.4, 0.03],
        ],
        '#ffd35c',
        2,
        'stroke-dasharray="9 8"',
      ) + // prettier-ignore
      [0, 1, 2, 3].map((i) => wtext(1.62 + i * 1.25, 2.95, 0.02, String(i + 1), '#ffffffb0', 11)).join('') +
      G('c1', mini(1.3, 1.2, RED)) +
      G('c2', mini(2.55, 1.2, TEAL)) +
      G('c3', mini(3.8, 1.2, ORG)) +
      G(
        'truck',
        shd(3.75, 1.1, 3.3, 1.3, 0.3) +
          box(3.75, 1.1, 0.12, 2.4, 1.3, 1.3, WH) +
          box(6.2, 1.1, 0.12, 0.8, 1.3, 0.95, PUR) +
          faceR(7.01, 1.25, 0.6, 1, 0.35, '#2b3d55'),
        0,
      ) + // prettier-ignore
      tree(7.9, 0.5, 1) +
      tree(0.1, 6.9, 0.9) +
      bush(8.5, 3, 0.9, YEL) +
      shd(6.2, 5.2, 1.3, 1.1, 0.5) +
      box(6.2, 5.2, 0, 1.3, 1.1, 1.5, CREAM) +
      faceL(6.4, 6.31, 0.75, 0.9, 0.5, 'url(#gw)') +
      awn(6.1, 5.1, 1.5, 1.2, 1.5, BL, 4) +
      G(
        'bar',
        box(5.1, 6.6, 0.55, 0.14, 0.14, 0.2, NV) +
          line(
            [
              [5.1, 6.7, 0.75],
              [2.4, 6.7, 0.75],
            ],
            '#fff',
            5,
          ) +
          line(
            [
              [4.6, 6.7, 0.75],
              [4, 6.7, 0.75],
            ],
            RED,
            5,
          ) +
          line(
            [
              [3.4, 6.7, 0.75],
              [2.8, 6.7, 0.75],
            ],
            RED,
            5,
          ),
      ) + // prettier-ignore
      box(5.1, 6.6, 0, 0.16, 0.16, 0.7, NV) +
      lamp(8.2, 5.2, 3) +
      sign(8.3, 6.4, 0.5, '₹40', YEL, 46, 'price') +
      G('new', mini(3.2, 7.1, BL)) +
      G('ravi', man(1.2, 7.6, ORG, 1.1)) +
      G('asha', man(6.9, 8.1, TEAL, 1.1, -2.6)) +
      G('open', sign(6.8, 5.4, 2.6, 'OPENED', RED, 62), 0),
    '10 14 334 262',
  );
};

/** An order counter, and the four ways in which it sends a message. */
export const post = () => {
  view(22, 178, 78);
  const box1 = (id: string, x: number, name: string, c: string, o = 1) =>
    G(
      id,
      shd(x, 1.1, 1.1, 0.9, 0.5) +
        box(x, 1.1, 0, 1.1, 0.9, 1.5, c) +
        faceL(x + 0.18, 2.01, 0.75, 0.74, 0.5, '#fffaf0') +
        wtext(x + 0.55, 2.02, 0.92, name, NV, 8.5) +
        box(x + 0.45, 1.45, 1.5, 0.12, 0.12, 0.6, '#4a5672') +
        at(
          x + 0.5,
          1.5,
          2.15,
          `<circle r="4" fill="${YEL}"/><path d="M-8-5q8-8 16 0" fill="none" stroke="${c}" stroke-width="2.500"/>`,
        ),
      o,
    );
  return svg(
    slab(8, 7.4, '#dfe6f2') +
      tilesF(8, 7.4, '#cdd7e6') +
      box1('mail', 0.7, 'MAIL', TEAL) +
      box1('sms', 2.5, 'SMS', ORG) +
      box1('push', 4.3, 'APP', BL) +
      box1('chat', 6.1, 'CHAT', PUR, 0) +
      G('owner', man(5.3, 3.2, RED, 1.25, -2.6)) +
      desk(1.6, 4, 4.4) +
      G(
        'order',
        box(3.2, 4.2, 1.14, 0.9, 0.7, 0.55, '#d6a06c') + flat(3.55, 4.2, 0.16, 0.7, '#fffaf0', 1.7),
        0,
      ) + // prettier-ignore
      G(
        'letter',
        at(
          2.1,
          4.6,
          1.14,
          `<path d="M-9-12h18v12h-18z" fill="#fff"/><path d="M-9-12l9 7 9-7" fill="none" stroke="${RED}" stroke-width="1.800"/>`,
        ),
      ) + // prettier-ignore
      pot(7.3, 4.3, 0, 1.2) +
      G('asha', man(3, 6.2, TEAL, 1.3)) +
      G('ravi', man(5.4, 6.3, ORG, 1.3, -2.6)),
    '24 6 310 254',
  );
};

/** A shelf with four boxes: patterns that somebody once put into the code. */
export const tools = () => {
  view(22, 180, 72);
  const NAMES = [
    ['b1', 'TokenBook', TEAL],
    ['b2', 'CurrentUser', RED],
    ['b3', 'TripBuilder', BL],
    ['b4', 'PairBuilder', ORG],
  ];
  return svg(
    slab(8, 7.4, '#f1d9b4') +
      tilesF(8, 7.4, '#e2c294') +
      shelf((r) =>
        r === 1
          ? NAMES.map(([id, , c], i) => G(id, box(1.15 + i * 1.35, 0.8, 1.13, 1.1, 0.6, 0.72, c) + faceL(1.3 + i * 1.35, 1.41, 1.32, 0.8, 0.32, '#fffaf0'))).join('') // prettier-ignore
          : [0, 1, 2, 3, 4, 5]
              .map((i) =>
                box(
                  1.15 + i * 0.9,
                  0.85,
                  0.18 + r * 0.95,
                  0.6,
                  0.5,
                  0.35 + ((i * 5 + r) % 3) * 0.1,
                  ['#8fa3bd', '#c98a58', '#a9b6c5'][(i + r) % 3],
                ),
              ) // prettier-ignore
              .join(''),
      ) +
      pot(7.2, 1, 0, 1.3) +
      desk(1.6, 3.7, 4.6) +
      box(2.3, 3.9, 1.14, 1.3, 0.8, 0.08, '#33405c') +
      faceL(2.3, 3.95, 1.22, 1.3, 0.85, '#14233a') +
      wtext(2.95, 3.96, 1.55, 'tests', '#8dffc4', 12, 'id="tests"') +
      cyl(5.2, 4.2, 0.2, 0.35, RED, 1) +
      G('owner', man(6.9, 3.4, RED, 1.25, -2.6)) +
      G('asha', man(2.6, 6, TEAL)) +
      G('ravi', man(5, 6.2, ORG, 1.3, -2.6)),
    '24 8 310 252',
  );
};

const shirt = (x: number, y: number, z: number, c: string) =>
  at(
    x,
    y,
    z,
    `<path d="M-6-18l-7 5 3 5 3-2v12h14v-12l3 2 3-5-7-5q-6 4-12 0z" fill="${c}"/><path d="M-3-17q3 3 6 0" fill="none" stroke="#fff" stroke-width="1.200"/><path d="M6-3h6v5h-6z" fill="${YEL}"/>`,
  );

export const laundry = () => {
  view(22, 180, 76);
  return svg(
    slab(8, 7.4, '#dfe6f2') +
      tilesF(8, 7.4, '#cdd7e6') +
      [0, 1]
        .map(
          (i) =>
            shd(0.9 + i * 1.9, 0.7, 1.6, 1.4, 0.6) +
            box(0.9 + i * 1.9, 0.7, 0, 1.6, 1.4, 1.7, WH) +
            faceL(1.2 + i * 1.9, 2.11, 0.3, 1, 0.95, '#8fa3bd') +
            at(
              1.7 + i * 1.9,
              2.12,
              0.78,
              `<ellipse rx="9" ry="11" fill="url(#gw)"/><path d="M-6 2q6-6 12 1" stroke="${i ? RED : BL}" stroke-width="4" fill="none"/>`,
            ),
        )
        .join('') + // prettier-ignore
      line(
        [
          [4.9, 1.3, 2.6],
          [7.4, 1.3, 2.6],
        ],
        '#4a5672',
        2.5,
      ) + // prettier-ignore
      box(4.85, 1.25, 0, 0.12, 0.12, 2.6, '#4a5672') +
      box(7.35, 1.25, 0, 0.12, 0.12, 2.6, '#4a5672') +
      G('g1', shirt(5.4, 1.35, 1.9, TEAL)) +
      G('g2', shirt(6.15, 1.35, 1.9, PINK)) +
      G('g3', shirt(6.9, 1.35, 1.9, BL)) +
      G('owner', man(3.9, 3.1, RED, 1.25)) +
      desk(1.5, 4, 4.8) +
      box(2, 4.2, 1.14, 0.9, 0.6, 0.12, TEAL) +
      box(2.03, 4.22, 1.26, 0.85, 0.56, 0.12, YEL) +
      G('late', shirt(4.6, 4.5, 1.14, ORG)) +
      sign(5.6, 4.5, 1.14, '₹30', YEL, 40, 'price') +
      pot(7.3, 4.5, 0, 1.2) +
      G('asha', man(3, 6.3, TEAL, 1.3)) +
      G('ravi', man(5.3, 6.4, ORG, 1.3, -2.6)),
    '24 6 310 254',
  );
};

export const chess = () => {
  view(23, 180, 66);
  let sq = '';
  for (let r = 0; r < 6; r++)
    for (let c = 0; c < 6; c++)
      sq += flat(2.5 + c * 0.5, 2.4 + r * 0.5, 0.5, 0.5, (r + c) % 2 ? '#8a4f2a' : '#fff1d6', 1.16);
  const piece = (c: number, r: number, col: string) =>
    at(
      2.75 + c * 0.5,
      2.65 + r * 0.5,
      1.16,
      `<path d="M-4 0q1-6 2-7h4q1 1 2 7z" fill="${col}"/><circle cy="-9" r="3" fill="${sh(col, 0.2)}"/>`,
      0.95,
    );
  return svg(
    slab(8, 7.2, '#f1d9b4') +
      tilesF(8, 7.2, '#e2c294') +
      pot(0.8, 0.8, 0, 1.3) +
      pot(7.2, 0.8, 0, 1.3) +
      G('asha', man(3.9, 1.4, TEAL, 1.3)) +
      shd(2.1, 2, 3.8, 3.8, 0.8) +
      box(2.1, 2, 0, 3.8, 3.8, 1, WOOD) +
      box(2, 1.9, 1, 4, 4, 0.14, '#d79a63') +
      sq +
      [
        [0, 0],
        [2, 0],
        [3, 1],
        [5, 0],
        [4, 1],
      ]
        .map(([c, r]) => piece(c, r, NV))
        .join('') + // prettier-ignore
      [
        [1, 5],
        [2, 4],
        [4, 5],
        [5, 4],
      ]
        .map(([c, r]) => piece(c, r, '#f7f8fb'))
        .join('') + // prettier-ignore
      G(
        'clock',
        box(5.55, 3.1, 1.14, 0.4, 1.5, 0.7, BL) +
          faceR(5.96, 3.2, 1.3, 0.55, 0.4, '#fffaf0') +
          faceR(5.96, 3.95, 1.3, 0.55, 0.4, '#fffaf0') +
          G('on1', faceR(5.97, 3.2, 1.3, 0.55, 0.4, '#5de0a0')) +
          G('on2', faceR(5.97, 3.95, 1.3, 0.55, 0.4, '#5de0a0'), 0) +
          box(5.65, 3.3, 1.84, 0.2, 0.3, 0.1, RED) +
          box(5.65, 4.1, 1.84, 0.2, 0.3, 0.1, YEL),
      ) +
      sign(7.1, 5.2, 0.3, '5:00', CREAM, 48, 'time') +
      G('ravi', man(3.7, 6.7, ORG, 1.3, -2.6)),
    '20 2 320 252',
  );
};
