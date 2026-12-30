// Two places of stage 5: the ring of machines, and the screen that watches the shop.
import { BL, G, NV, ORG, P, PUR, RED, TEAL, YEL, at, box, bush, cyl, line, poly, scale, shd, slab, svg, tree, view } from './draw'; // prettier-ignore
import { USERS, angle, machines, owner, type Layout } from '../engine/ring';
import { label } from './scenes-stage4';
import { man } from './people';

const COLOR: Record<string, string> = { A: BL, B: ORG, C: PUR, D: TEAL, E: RED };
const LAYOUTS: Layout[] = ['mod4', 'mod5', 'ring4', 'ring5', 'many4', 'many5'];
const C = 4.2;
const spot = (degrees: number, radius: number) => [
  C + radius * Math.cos((degrees * Math.PI) / 180),
  C + radius * Math.sin((degrees * Math.PI) / 180),
];
const deep = (a: number[], b: number[]) => a[0] + a[1] - b[0] - b[1];

/** Twenty users on a ring. Their colour says which machine keeps their orders. */
const layout = (which: Layout) => {
  const many = which.startsWith('many');
  const posts = Object.entries(machines(which)).flatMap(([name, places]) =>
    places.map((place) => ({ at: spot(place, many ? 3.6 : 3.4), name })),
  );
  const users = USERS.map((u) => ({ at: spot(angle(u), 2.55), name: owner(which, u) }));
  return [
    ...posts.map(({ at: [x, y], name }) => ({
      at: [x, y],
      art:
        cyl(x, y, many ? 0.2 : 0.42, many ? 0.6 : 0.95, COLOR[name]) +
        at(x, y, many ? 0.95 : 1.45, `<circle r="${many ? 5.5 : 9}" fill="#fff" stroke="${NV}" stroke-opacity=".2"/><text y="${many ? 3 : 4}" text-anchor="middle" font-size="${many ? 7.5 : 11.5}" font-weight="800" fill="${NV}">${name}</text>`), // prettier-ignore
    })),
    ...users.map(({ at: [x, y], name }) => ({
      at: [x, y],
      art: at(x, y, 0.2, `<circle r="6.500" fill="${COLOR[name]}" stroke="#fff" stroke-width="2"/>`),
    })),
  ]
    .sort((a, b) => deep(a.at, b.at))
    .map((thing) => thing.art)
    .join('');
};

export const ring = () => {
  view(20, 170, 78);
  const [cx, cy] = P(C, C, 0.02);
  const r = 2.95 * scale() * 1.2247;
  return svg(
    slab(8.4, 8.4) +
      `<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r * 0.577}" fill="none" stroke="#fff" stroke-width="7" opacity=".85"/>` +
      LAYOUTS.map((l) => G(l, layout(l), l === 'mod4' ? 1 : 0)).join('') +
      G('asha', man(C + 0.3, C + 0.3, TEAL, 0.95)),
    '0 30 340 256',
  );
};

// ---------------------------------------------------------------- the screen

const W = 212;
const H = 34;
const HOURS = Array.from({ length: 49 }, (_, i) => i / 2);
/** One bad hour: from eight in the evening, nobody can pay. */
const bad = (h: number) => h >= 20 && h <= 21.5;
const wave = (h: number, k: number) => Math.sin(h * k) * 0.5 + Math.sin(h * k * 2.3 + 1) * 0.5;
const day = (h: number) => Math.max(0.04, Math.sin(((h - 5) / 19) * Math.PI));
const CURVES = {
  processor: (h: number) => 0.45 + 0.4 * wave(h, 2.9) * (h > 6 ? 1 : 0.6),
  errors: (h: number) => (bad(h) ? 0.86 : 0.08 + 0.1 * Math.max(0, wave(h, 4.1))),
  orders: (h: number) => (bad(h) ? 0.05 : 0.12 + 0.72 * day(h)),
};
const curve = (name: keyof typeof CURVES) =>
  HOURS.map((h, i) => `${i ? 'L' : 'M'}${((h / 24) * W).toFixed(1)} ${(H - CURVES[name](h) * H).toFixed(1)}`).join(''); // prettier-ignore
const row = (y: number, name: keyof typeof CURVES, title: string, c: string) =>
  `<g transform="translate(14 ${y})"><text y="-4" font-size="10.500" font-weight="800" fill="#cfe0ff">${title}</text><path d="M0 ${H}h${W}" stroke="#3a5585"/><path d="${curve(name)}" fill="none" stroke="${c}" stroke-width="2.200" stroke-linejoin="round"/>`;
const alarm = (id: string, at: number) =>
  `<g id="${id}" class="mv" style="opacity:0"><path d="M0 ${H - at * H}h${W}" stroke="#ff7a68" stroke-width="2" stroke-dasharray="5 4"/></g>`;

/** Three curves over one day, and the lines that ring a phone. */
export const watch = () => {
  view(21, 172, 92);
  const [x, y, k] = [78, 34, 0.78];
  return svg(
    slab(8, 7) +
      tree(6.6, 6.2, 0.8) +
      shd(3.6, 3.2, 1.2, 0.6, 0.4) +
      box(3.8, 3.3, 0, 0.4, 0.4, 1.4, '#7f8ea3') +
      `<g transform="translate(${x} ${y}) scale(${k})"><rect width="240" height="174" rx="12" fill="${NV}"/><rect x="5" y="5" width="230" height="164" rx="8" fill="#1d3358"/>` +
      row(27, 'processor', 'Processor', '#8fb8ff') +
      alarm('l-cpu', 0.8) +
      '</g>' +
      row(79, 'errors', 'Errors', '#ffb35c') +
      alarm('l-any', 0.12) +
      alarm('l-err', 0.5) +
      '</g>' +
      row(131, 'orders', 'Orders each minute', '#6fe3c4') +
      alarm('l-zero', 0.2) +
      `<g id="l-week" class="mv" style="opacity:0"><path d="${HOURS.map((h, i) => `${i ? 'L' : 'M'}${((h / 24) * W).toFixed(1)} ${(H - (0.12 + 0.72 * day(h)) * 0.6 * H).toFixed(1)}`).join('')}" fill="none" stroke="#ff7a68" stroke-width="2" stroke-dasharray="5 4"/></g>` + // prettier-ignore
      '</g></g>' +
      `<g id="badhour" class="mv" style="opacity:0"><rect x="${x + k * (14 + (20 / 24) * W)}" y="${y + k * 14}" width="${k * (1.5 / 24) * W}" height="${k * 152}" fill="#fff" opacity=".22"/></g>` +
      G('asha', man(0.7, 6.3, TEAL, 1.15)) +
      G('ravi', man(7.2, 1, ORG, 1.15)) +
      G(
        'bell',
        at(
          7.2,
          1,
          3.3,
          `<circle r="13" fill="${RED}"/><path d="M-6 4h12l-2-3v-4a4 4 0 0 0-8 0v4zM-2 6h4" fill="#fff" stroke="#fff" stroke-linejoin="round"/>`,
        ),
        0,
      ) + // prettier-ignore
      bush(2.6, 6.2, 1, YEL),
    '0 30 340 256',
  );
};

// ---------------------------------------------------------------- two cities

/** Two cities with a copy each, a river between them, and one cable over it. */
export const cities = () => {
  view(21, 172, 84);
  const [ax, ay] = [1.9, 2.3];
  const [bx, by] = [7.3, 3.8];
  const store = (x: number, y: number, name: string, id: string) =>
    shd(x - 0.6, y - 0.6, 1.2, 1.2, 0.5) +
    cyl(x, y, 0.62, 1.35, TEAL) +
    label(x, y, 1.95, name) +
    label(x, y, 0.62, '₹500', YEL, id, 40);
  return svg(
    slab(9, 8.4) +
      poly([P(3.7, 8.4), P(4.7, 8.4), P(5.6, 0), P(4.5, 0)], '#7cc4f2') +
      tree(0.5, 0.5, 0.8) +
      G(
        'cable',
        line(
          [
            [ax, ay, 0.03],
            [bx, by, 0.03],
          ],
          NV,
          5,
        ),
        1,
      ) + // prettier-ignore
      G('delhi', store(ax, ay, 'Delhi', 'ta')) +
      G('mumbai', store(bx, by, 'Mumbai', 'tb')) +
      G(
        'xcable',
        at(
          4.6,
          3.05,
          0.2,
          `<circle r="14" fill="${RED}"/><path d="M-5-5l10 10M5-5l-10 10" stroke="#fff" stroke-width="3.500" stroke-linecap="round"/>`,
        ),
        0,
      ) + // prettier-ignore
      G('asha', man(1, 5.6, TEAL, 1.15)) +
      G('ravi', man(6.6, 7, ORG, 1.15)) +
      bush(3, 7.6, 1, RED) +
      tree(8.3, 7.6, 0.8),
    '0 30 340 256',
  );
};
