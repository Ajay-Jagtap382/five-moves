// The places. Parts with a name (G) can be moved, shown and hidden by the Stage.
import {
  BL,
  G,
  NV,
  ORG,
  P,
  PINK,
  PUR,
  RED,
  TEAL,
  WH,
  YEL,
  at,
  awn,
  bld,
  box,
  bush,
  cyl,
  desk,
  dog,
  faceL,
  faceR,
  flat,
  glass,
  jar,
  kettle,
  lamp,
  line,
  mini,
  poly,
  pot,
  sh,
  shd,
  shelf,
  shoe,
  slab,
  svg,
  tilesF,
  tree,
  view,
  wtext,
} from './draw';
import { man } from './people';
/** The tea stall. With `coffee` it is the cart next door. */
export const tea = (coffee = false) => {
  const again = coffee;
  view(22, 178, 98);
  const T = P(3.1, 5.6);
  let dia = '',
    bulbs = '';
  for (let i = 0; i < 8; i++) {
    const x = 1.05 + i * 0.62,
      q = [P(x, 3.46, 0.5), P(x + 0.26, 3.46, 0.18), P(x + 0.52, 3.46, 0.5), P(x + 0.26, 3.46, 0.82)];
    dia += poly(q, [YEL, TEAL, PINK, '#fff'][i % 4]);
  }
  for (let i = 0; i <= 8; i++) {
    const a = P(0.99 + i * 0.62, 2.1, 3.57 - Math.sin((i / 8) * 3.14) * 0.35);
    bulbs += `<circle cx="${a[0]}" cy="${a[1]}" r="7" fill="url(#gl)" opacity=".8"/><circle cx="${a[0]}" cy="${a[1]}" r="2.300" fill="#fff3bd"/>`;
  }
  return svg(
    slab(7.6, 7.6, '#f1d9b4') +
      tilesF(7.6, 7.6, '#e2c294') +
      shd(0.9, 0.7, 5.4, 2.8, 1.1) +
      box(0.9, 0.7, 0, 0.18, 0.18, 4.35, '#8a5636') +
      box(5.9, 0.7, 0, 0.18, 0.18, 4.35, '#8a5636') +
      box(1.1, 0.75, 0.9, 4.8, 0.12, 1.5, '#c98a58') +
      [1.5, 2.3, 3.1, 4.1, 4.9]
        .map((x, i) => jar(x, 0.95, 1.55, [YEL, '#a86b3f', PINK, TEAL, ORG][i]))
        .join('') +
      G('maker', man(3.5, 1.7, '#f4f7fa', 1.3, -2.6)) +
      box(1, 2.5, 0, 5, 0.95, 1, RED) +
      dia +
      box(0.86, 2.36, 1, 5.3, 1.2, 0.15, '#d79a63') +
      kettle(1.75, 3, 1.15) +
      glass(5, 2.75, 1.15) +
      jar(2.75, 3.05, 1.15, '#e0b068') +
      G('cup', glass(3.45, 3.15, 1.15, 1.7), 0) +
      G('cup2', glass(4.3, 3.15, 1.15, 1.25), 0) +
      awn(0.7, 0.6, 5.5, 1.6, 3.95, again ? TEAL : RED, 8) +
      faceL(2.05, 0.62, 4.65, 2.8, 0.95, '#8a5636') +
      faceL(2.13, 0.64, 4.72, 2.64, 0.81, NV) +
      wtext(3.45, 0.64, 4.9, again ? 'Coffee' : 'Chai', YEL, again ? 17 : 19) +
      at(
        5.65,
        3.2,
        1.15,
        `<path d="M-15-27h30v24h-30z" fill="#8a5636"/><path d="M-13-25h26v20h-26z" fill="#fffaf0"/><text id="pr" y="-9.500" text-anchor="middle" font-size="16" font-weight="800" fill="${NV}">₹10</text><path d="M-9-3l-3 4M9-3l3 4" stroke="#8a5636" stroke-width="2.500"/>`,
      ) +
      bulbs +
      pot(6.7, 1.2, 0, 1.1) +
      pot(0.45, 3.9, 0, 0.9) +
      dog(1.15, 6.7) +
      `<g id="ppl">` +
      G('meena', man(5, 6.2, PUR)) +
      G(
        'asha',
        man(3.1, 5.6, TEAL) +
          `<g id="tok" opacity="0" transform="translate(${T[0] - 36} ${T[1] - 66})"><path d="M5 0h17a4 4 0 0 1 4 4v13a4 4 0 0 1-4 4H5l-6-10.500z" fill="${YEL}" stroke="#fff" stroke-width="1.500"/><circle cx="4" cy="10.500" r="1.800" fill="#fff"/><text id="tn" x="14.500" y="16.500" text-anchor="middle" font-size="16" font-weight="800" fill="${NV}">7</text></g><g id="hc" opacity="0">${glass(3.1, 5.6, 0, 1.7)}</g>`,
      ) +
      G('imran', man(6.6, 5.2, BL, 1.3, -2.6)) +
      '</g>',
    '22 -12 312 288',
  );
};
export const plug = () => {
  view(22, 180, 60);
  const cb = (id: string, x: number, y: number, c: string, t: string) =>
    G(
      id,
      shd(x, y, 1.35, 1.35, 0.4) +
        box(x, y, 0, 1.35, 1.35, 1, c) +
        box(x + 0.42, y + 0.42, 1, 0.5, 0.5, 0.18, sh(c, 0.35)) +
        at(
          x + 0.68,
          y + 0.68,
          1.3,
          `<rect x="-23" y="-23" width="46" height="22" rx="11" fill="#fff"/><text y="-6.500" text-anchor="middle" font-size="16" font-weight="800" fill="${NV}">${t}</text>`,
        ),
    );
  return svg(
    slab(8.2, 8.2, '#ffe7cf') +
      tilesF(8.2, 8.2, '#f4d2ae') +
      shd(1.9, 0.9, 3.8, 3.8, 1.1) +
      box(1.9, 0.9, 0, 3.8, 3.8, 1.75, '#2c4f8a') +
      faceR(5.72, 1.4, 0.35, 0.9, 1, '#3f69ac') +
      faceR(5.72, 2.6, 0.35, 1.6, 0.16, '#8dffc4') +
      faceR(5.72, 2.6, 0.75, 1.6, 0.16, '#1f3963') +
      G('slot', flat(3, 2, 1.6, 1.6, YEL, 1.76) + flat(3.12, 2.12, 1.36, 1.36, NV, 1.77), 0) +
      G(
        'lid',
        flat(2.3, 1.3, 3, 3, '#3f69ac', 1.76) +
          line(
            [
              [2.6, 1.6, 1.77],
              [5, 4, 1.77],
            ],
            '#2c4f8a',
            2,
          ) +
          line(
            [
              [5, 1.6, 1.77],
              [2.6, 4, 1.77],
            ],
            '#2c4f8a',
            2,
          ),
        1,
      ) +
      faceL(2.3, 4.7, 0.4, 3, 0.9, '#0e1a2c') +
      faceL(2.36, 4.7, 0.46, 2.88, 0.78, '#123a3a') +
      wtext(3.8, 4.7, 0.65, 'ready', '#8dffc4', 16, 'id="amt"') +
      G(
        'smoke',
        flat(2.45, 1.45, 2.7, 2.7, '#0e1a2c', 1.76) +
          [[2.7, TEAL] as const, [3.5, BL] as const, [4.3, ORG] as const]
            .map(([x, c]) => box(x, 2, 1.3, 0.5, 1.5, 0.62, c))
            .join('') +
          poly([P(2.3, 1.3, 1.75), P(5.3, 1.3, 1.75), P(5.3, 1.3, 3.4), P(2.3, 1.3, 3.4)], '#3f69ac') +
          at(
            3.8,
            1.3,
            2.5,
            `<rect x="-54" y="-2" width="108" height="26" rx="13" fill="${RED}"/><text y="16" text-anchor="middle" font-size="14.500" font-weight="800" fill="#fff">machine open</text>`,
          ),
        0,
      ) +
      cb('p1', 0.6, 6.3, TEAL, 'Cash') +
      cb('p2', 3.3, 6.3, BL, 'Card') +
      cb('p3', 6, 6.3, ORG, 'UPI') +
      pot(7.2, 1.3, 0, 1.1),
    '28 8 304 264',
  );
};
export const lift = () => {
  view(17, 176, 136);
  const fl = (i: number) =>
    box(2, 2, i * 1.05, 4.4, 3.4, 1, i % 2 ? '#fff6e6' : '#ffe9c9') +
    faceL(4.1, 5.4, i * 1.05 + 0.28, 0.55, 0.5, 'url(#gw)') +
    faceL(5.2, 5.4, i * 1.05 + 0.28, 0.55, 0.5, 'url(#gw)') +
    box(4, 5.4, i * 1.05 + 0.1, 1.9, 0.22, 0.16, '#ff9f7a') +
    [2.4, 3.4, 4.4].map((y) => faceR(6.4, y, i * 1.05 + 0.28, 0.6, 0.5, '#7dbbe6')).join('');
  const shaft = (x: number, h: number, c: string, id: string) =>
    faceL(x, 5.4, 0.05, 0.75, h * 1.05 - 0.15, '#24436e') +
    faceL(x + 0.05, 5.4, 0.05, 0.65, h * 1.05 - 0.2, 'url(#gw)', 'opacity=".35"') +
    `<g class="mv cab" id="${id}">${faceL(x + 0.08, 5.4, 0.12, 0.59, 0.78, c) + faceL(x + 0.34, 5.4, 0.12, 0.05, 0.78, sh(c, -0.3))}</g>`;
  let a = shd(2, 2, 4.4, 3.4, 1.4),
    b = '';
  const top = (z: number) =>
    box(1.9, 1.9, z - 0.15, 4.6, 3.6, 0.16, '#ffb48f') +
    box(4.3, 2.6, z, 1.3, 1.3, 0.7, '#dfe7ee') +
    box(4.2, 2.5, z + 0.7, 1.5, 1.5, 0.14, BL) +
    pot(3, 3.2, z, 0.9) +
    pot(2.6, 4.4, z, 0.8);
  for (let i = 0; i < 4; i++) a += fl(i);
  a += top(4.2);
  for (let i = 4; i < 7; i++) b += fl(i);
  b += top(7.35);
  let q = '';
  [
    [2.4, 6.4],
    [3.6, 6.4],
    [4.8, 6.5],
    [1.7, 7.4],
    [2.9, 7.4],
    [4.1, 7.5],
  ].forEach(
    (p, i) =>
      (q += G(
        'w' + [0, 1, 4, 2, 3, 5][i],
        man(p[0], p[1], [BL, PUR, RED, ORG, TEAL, BL][i], 0.82, i % 2 ? -2.4 : 2.4),
      )),
  );
  return svg(
    slab(8, 8) +
      flat(2.2, 5.4, 1.7, 2.6, '#e6d6bd') +
      a +
      G('tall', b, 0) +
      G('s4', shaft(2.25, 4, YEL, 'c1')) +
      G('s7', shaft(2.25, 7, YEL, 'c2'), 0) +
      G('l4', shaft(3.15, 4, TEAL, 'c3'), 0) +
      G('l7', shaft(3.15, 7, TEAL, 'c4'), 0) +
      tree(0.3, 4.6, 1.1) +
      tree(6.8, 6.1, 1) +
      tree(6.9, 0.6, 0.9) +
      bush(1.4, 6.4, 1, PINK) +
      bush(5.6, 7.3, 1, YEL) +
      G('one', man(5, 6.8, RED, 1.05, -2.4)) +
      G('crowd', q, 0) +
      `<g id="lit"></g>`,
    '44 10 266 262',
  );
};
export const books = () => {
  view(22, 180, 76);
  const K = [RED, TEAL, ORG, BL, PUR];
  return svg(
    slab(8, 7.4, '#f1d9b4') +
      flat(1.2, 2.6, 5, 4.2, '#c9584d', 0, 'opacity=".9"') +
      flat(1.45, 2.85, 4.5, 3.7, '#e0776a', 0, 'opacity=".9"') +
      shelf((r) => {
        let c = '';
        for (let i = 0; i < 13; i++)
          if (!(r === 1 && i > 7 && i < 10)) {
            const rd = r === 1 && (i === 7 || i > 9),
              h = rd ? 0.8 : 0.58 + ((i * 7 + r) % 3) * 0.05,
              k = rd ? RED : K[1 + ((i * 3 + r) % 4)],
              o =
                box(1.05 + i * 0.42, 0.8, 0.18 + r * 0.95, 0.32, 0.55, h, k) +
                faceL(1.1 + i * 0.42, 1.36, 0.3 + r * 0.95, 0.22, 0.06, '#fff', 'opacity=".7"');
            c += rd ? `<g class="rd">${o}</g>` : o;
          }
        return c;
      }) +
      pot(7.2, 1, 0, 1.3) +
      desk(3.9, 3.9, 2.8) +
      box(4.3, 4.2, 1.14, 0.7, 0.5, 0.1, TEAL) +
      box(4.33, 4.22, 1.24, 0.66, 0.46, 0.1, YEL) +
      lamp(6.35, 4.1, 0, 0) +
      at(
        6.2,
        4.5,
        1.14,
        '<path d="M-5 0h10v-2h-10zM-1-2h2v-12h-2z" fill="#4a5672"/><path d="M-8-13h14l-3-8h-7z" fill="#12b39c"/>',
      ) +
      G(
        'asha',
        man(2.2, 4.7, TEAL) +
          `<g id="bk" opacity="0">${at(2.75, 4.7, 1.02, `<path d="M-6-10l11-3 3 12-11 3z" fill="${RED}"/><path d="M-4-8l7-2" stroke="#fff" stroke-width="1.500"/>`)}</g>`,
      ) +
      G('ravi', man(1.6, 6.3, ORG)),
    '24 12 310 248',
  );
};
export const shoes = () => {
  view(22, 180, 72);
  return svg(
    slab(8, 7.4, '#f1d9b4') +
      tilesF(8, 7.4, '#e2c294') +
      shelf((r) => {
        let c = '';
        for (let i = 0; i < 5; i++)
          if ((i + r) % 3 !== 2)
            c +=
              shoe(1.35 + i * 1.1, 1.2, 0.2 + r * 0.95, [RED, TEAL, ORG, BL, PUR][(i + r * 2) % 5]) +
              shoe(1.62 + i * 1.1, 1.32, 0.2 + r * 0.95, [RED, TEAL, ORG, BL, PUR][(i + r * 2) % 5]);
        return c;
      }) +
      pot(7.2, 1, 0, 1.3) +
      desk(1.1, 3.6, 5.2) +
      box(2, 3.8, 1.14, 0.5, 0.5, 0.06, YEL) +
      box(2.7, 3.9, 1.14, 0.5, 0.5, 0.06, YEL) +
      shoe(4.8, 4.1, 1.14, PUR) +
      shoe(5.3, 4.25, 1.14, PUR) +
      G('sp', faceL(5.42, 1.25, 0.2, 0.95, 0.72, YEL, 'opacity=".8"'), 0) +
      G('in7', shoe(5.75, 1.2, 0.2, RED) + shoe(6.02, 1.32, 0.2, RED), 0) +
      G('in8', shoe(5.75, 1.2, 0.2, TEAL) + shoe(6.02, 1.32, 0.2, TEAL), 0) +
      G('pr1', shoe(3.1, 4.25, 1.14, RED) + shoe(3.4, 4.35, 1.14, RED), 0) +
      G('pr2', shoe(3.9, 4.2, 1.14, ORG) + shoe(4.2, 4.3, 1.14, ORG), 0) +
      G(
        'um',
        at(
          2.1,
          4.4,
          1.14,
          `<path d="M-3 0L15-30" stroke="#8a5636" stroke-width="2.500"/><path d="M-2-3L12-29l5 4L3 1z" fill="${PUR}"/><rect x="16" y="-22" width="40" height="23" rx="5" fill="#fffaf0" stroke="#8a5636" stroke-width="1.500"/><text id="umt" x="36" y="-5" text-anchor="middle" font-size="16" font-weight="800" fill="${NV}">₹2</text>`,
        ),
        0,
      ) +
      G('asha', man(6.9, 5.9, TEAL, 1.3, -2.6)) +
      G('ravi', man(2.5, 5.9, ORG)) +
      G('imran', man(4.5, 6.6, BL)),
    '24 8 310 252',
  );
};
export const PIN = [
  [2, 2, 2.9],
  [2, 7.2, 3.6],
  [1.1, 8.9, 2.2],
  [7.2, 1.2, 3.6],
  [8.6, 3.2, 2],
  [8.7, 0.9, 5.2],
  [7.4, 7.4, 3],
];
export const town = () => {
  view(19, 180, 104);
  const b = (i: number, h: string) =>
      `<g id="t${i}" class="mv">${h}${at(PIN[i][0], PIN[i][1], PIN[i][2], `<circle cy="-12" r="10" fill="#fff"/><text y="-7" text-anchor="middle" font-size="14" font-weight="800" fill="${NV}">${i + 1}</text>`)}</g>`,
    pl = (x: number, y: number, w: number, d: number) =>
      flat(x, y, w, d, '#74c684') +
      line(
        [
          [x, y],
          [x + w, y],
          [x + w, y + d],
          [x, y + d],
          [x, y],
        ],
        '#ffffff',
        1.5,
        'stroke-dasharray="4 5" opacity=".8"',
      );
  const rd = '#59637c',
    dash = (a: number[][]) => line(a, YEL, 2, 'stroke-dasharray="6 7"'),
    zeb = (x: number, y: number, v = 0) =>
      [0, 1, 2, 3]
        .map((i) => (v ? flat(x + i * 0.36, y, 0.18, 0.8, '#fff') : flat(x, y + i * 0.36, 0.8, 0.18, '#fff')))
        .join('');
  return svg(
    slab(9.8, 9.8) +
      flat(4, 0, 0.12, 9.8, '#e9e2d2') +
      flat(5.58, 0, 0.12, 9.8, '#e9e2d2') +
      flat(0, 4, 9.8, 0.12, '#e9e2d2') +
      flat(0, 5.58, 9.8, 0.12, '#e9e2d2') +
      flat(4.1, 0, 1.5, 9.8, rd) +
      flat(0, 4.1, 9.8, 1.5, rd) +
      dash([
        [4.85, 0.3],
        [4.85, 2.9],
      ]) +
      dash([
        [4.85, 6.9],
        [4.85, 9.5],
      ]) +
      dash([
        [0.3, 4.85],
        [2.9, 4.85],
      ]) +
      dash([
        [6.9, 4.85],
        [9.5, 4.85],
      ]) +
      zeb(4.18, 3.15, 1) +
      zeb(4.18, 5.75, 1) +
      zeb(3.15, 4.18) +
      zeb(5.75, 4.18) +
      pl(0.3, 0.3, 3.5, 3.5) +
      pl(0.3, 5.9, 3.5, 1.9) +
      pl(0.3, 8.1, 1.7, 1.4) +
      pl(5.9, 0.3, 1.9, 3.5) +
      pl(8.1, 2.4, 1.4, 1.4) +
      pl(8, 0.3, 1.5, 1.8) +
      pl(6, 6, 3.4, 3.4) +
      b(
        0,
        bld(0.5, 0.5, 1.2, 1.1, 1.6, TEAL) +
          shd(2.3, 0.6, 1.2, 1.1, 0.5) +
          box(2.3, 0.6, 0, 1.2, 1.1, 1.2, '#ffe9c9') +
          faceL(2.5, 1.71, 0.15, 0.8, 0.6, 'url(#gw)') +
          awn(2.2, 0.5, 1.4, 1.5, 1.35, BL, 4) +
          shd(1.1, 2.3, 2, 0.6, 0.6) +
          box(1.1, 2.3, 0, 2, 0.6, 0.7, RED) +
          box(1.02, 2.22, 0.7, 2.16, 0.76, 0.1, '#d79a63') +
          box(1.1, 2.2, 0, 0.1, 0.1, 1.7, '#8a5636') +
          glass(2.7, 2.7, 0.8, 0.8) +
          awn(1, 1.9, 2.2, 1.3, 1.5, RED, 6) +
          man(3.4, 3.5, ORG, 0.6) +
          man(1.2, 3.7, BL, 0.6),
      ) +
      b(
        3,
        shd(6.1, 0.5, 1.4, 1.4, 0.7) +
          box(6.1, 0.5, 0, 1.4, 1.4, 3.1, BL) +
          [0, 1, 2, 3, 4]
            .map(
              (i) =>
                faceL(6.25, 1.91, 0.3 + i * 0.55, 1.05, 0.3, '#14305f') +
                at(
                  6.45,
                  1.92,
                  0.45 + i * 0.55,
                  '<circle r="1.600" fill="#8dffc4"/><circle cx="5" cy="3" r="1.600" fill="#ffe27a"/>',
                ) +
                faceR(7.51, 0.7, 0.3 + i * 0.55, 1, 0.3, '#1b3f86'),
            )
            .join('') +
          box(6.04, 0.44, 3.1, 1.52, 1.52, 0.14, '#9cc0ff') +
          cyl(6.9, 2.9, 0.58, 1.4, PUR),
      ) +
      b(5, bld(8.15, 0.45, 1.2, 1.4, 4.6, '#ffb43a', 1) + box(8.7, 1, 4.75, 0.08, 0.08, 0.8, '#4a5672')) +
      b(
        4,
        shd(8.2, 2.5, 1.2, 1.2, 0.4) +
          box(8.2, 2.5, 0, 1.2, 1.2, 1.1, '#ff8a5a') +
          faceL(8.4, 3.71, 0.1, 0.5, 0.7, '#8a3b24') +
          box(8.3, 2.6, 1.1, 0.3, 0.3, 1, '#8b9bb0') +
          box(8.8, 2.6, 1.1, 0.3, 0.3, 0.7, '#8b9bb0') +
          at(
            8.5,
            2.7,
            2.5,
            '<circle cx="2" cy="-4" r="4" fill="#fff" opacity=".85"/><circle cx="7" cy="-9" r="5" fill="#fff" opacity=".7"/>',
          ),
      ) +
      b(
        1,
        bld(0.5, 6, 1.1, 1.1, 3, '#f3f0ff') +
          flat(1.8, 6, 1.9, 1.7, rd) +
          line(
            [
              [1.9, 7.2],
              [1.9, 6.1],
              [3.6, 6.1],
              [3.6, 7.2],
            ],
            '#fff',
            1.5,
          ) +
          line(
            [
              [2.75, 6.1],
              [2.75, 7.2],
            ],
            '#fff',
            1.5,
          ) +
          mini(1.98, 6.2, RED) +
          mini(2.86, 6.2, TEAL),
      ) +
      b(
        2,
        shd(0.5, 8.2, 1.4, 1.2, 0.4) +
          box(0.5, 8.2, 0, 1.4, 1.2, 0.95, '#a78bf5') +
          faceL(0.95, 9.41, 0.05, 0.4, 0.62, '#4b36a0') +
          poly([P(0.4, 8.1, 0.95), P(1.2, 8.1, 1.75), P(1.2, 9.5, 1.75), P(0.4, 9.5, 0.95)], sh(PUR, 0.25)) +
          poly([P(1.2, 8.1, 1.75), P(2, 8.1, 0.95), P(2, 9.5, 0.95), P(1.2, 9.5, 1.75)], sh(PUR, -0.05)) +
          poly([P(0.5, 9.42, 0.95), P(1.9, 9.42, 0.95), P(1.2, 9.42, 1.68)], sh(PUR, 0.1)),
      ) +
      mini(4.95, 2.2, ORG) +
      mini(4.95, 7.6, WH) +
      tree(2.5, 8.2, 0.75) +
      tree(3.1, 8.6, 0.7, '#5cbf5a') +
      tree(3.3, 0.2, 0.55) +
      bush(5.8, 9.2, 0.7, PINK) +
      bush(3.7, 5.85, 0.6, YEL) +
      lamp(3.72, 5.9, 1.4) +
      lamp(5.85, 5.8, 1.4) +
      b(
        6,
        shd(6.2, 6.2, 2.9, 2.9, 0.7) +
          box(6.2, 6.2, 0, 2.9, 2.9, 0.25, '#fff6e6') +
          box(6.5, 6.5, 0.25, 2.2, 2.2, 1.6, '#6a53cf') +
          [6.5, 7.13, 7.76, 8.4].map((x) => box(x, 8.75, 0.25, 0.22, 0.22, 1.6, '#fff6e6')).join('') +
          [6.5, 7.13, 7.76].map((y) => box(8.75, y, 0.25, 0.22, 0.22, 1.6, '#fff6e6')).join('') +
          box(6.3, 6.3, 1.85, 2.75, 2.75, 0.25, '#fff6e6') +
          box(6.8, 6.8, 2.1, 1.7, 1.7, 0.4, PUR) +
          cyl(7.65, 7.65, 0.5, 0.5, YEL, 1) +
          at(
            7.65,
            7.65,
            3,
            '<path d="M0 0v-14" stroke="#4a5672" stroke-width="1.500"/><path d="M0-14l11 3-11 4z" fill="#f2503d"/>',
          ),
      ) +
      tree(9, 5.75, 0.7) +
      `<g id="pin" class="mv" style="opacity:0"><path d="M0 0C-4-12-13-16-13-26A13 13 0 0 1 13-26C13-16 4-12 0 0z" fill="#1455c8" stroke="#fff" stroke-width="3"/><circle cy="-26" r="9.5" fill="#fff"/><text id="pinn" y="-21" text-anchor="middle" font-size="14" font-weight="800" fill="${NV}"></text></g>`,
    '10 30 340 278',
  );
};
