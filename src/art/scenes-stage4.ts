// The map of stage 4: the way of one tap, from a phone to the database and back.
import { BL, G, NV, ORG, PUR, RED, TEAL, YEL, at, box, bush, cyl, faceL, line, sh, shd, slab, svg, tree, view } from './draw'; // prettier-ignore
import { man } from './people';

/** Where a tap can go, in tiles. */
export const SPOTS = {
  home: [1.9, 6.5],
  lb: [2.7, 5.2],
  s1: [4.2, 2.8],
  s2: [5.9, 5.5],
  cache: [7.9, 5.1],
  db: [7.6, 1.6],
  files: [4.9, 0.6],
  cdn: [0.9, 2.5],
  // From stage 5 on.
  c1: [8.4, 5.3],
  c2: [5.8, 6.7],
  bank: [8.2, 4.4],
  part: [8.2, 4.4],
  queue: [6.1, 4.4],
  worker: [8.2, 5.7],
  side: [5.1, 7.3],
} as const;
export type Spot = keyof typeof SPOTS;

export const label = (x: number, y: number, z: number, text: string, c = '#ffffff', id = '', w = 0) => {
  const width = w || text.length * 6.1 + 12;
  return at(
    x,
    y,
    z,
    `<rect x="${-width / 2}" y="-17" width="${width}" height="17" rx="8.500" fill="${c}" stroke="#14233a" stroke-opacity=".14"/><text ${id && `id="${id}"`} y="-5" text-anchor="middle" font-size="10.500" font-weight="800" fill="${NV}">${text}</text>`,
  );
};
const wire = (a: Spot, b: Spot) =>
  line([[...SPOTS[a], 0.02], [...SPOTS[b], 0.02]] as [number, number, number][], '#fff', 5, 'opacity=".85"'); // prettier-ignore

const server = (spot: Spot, name: string, c: string, lit: string) => {
  const [x, y] = SPOTS[spot];
  return (
    shd(x - 0.5, y - 0.5, 1, 1, 0.6) +
    box(x - 0.5, y - 0.5, 0, 1, 1, 1.75, c) +
    [0.25, 0.7, 1.15]
      .map(
        (z) =>
          faceL(x - 0.38, y + 0.51, z, 0.76, 0.3, sh(c, -0.35)) +
          faceL(x - 0.3, y + 0.52, z + 0.1, 0.1, 0.1, lit) +
          faceL(x - 0.1, y + 0.52, z + 0.1, 0.36, 0.08, sh(c, 0.3)),
      )
      .join('') +
    label(x, y, 2.3, name, '#ffffff', 't' + spot)
  );
};

/** A label whose text a level may change, so it has room for a longer one. */
const named = (spot: Spot, z: number, text: string, id: string, w = 66, c = '#ffffff') =>
  label(SPOTS[spot][0], SPOTS[spot][1], z, text, c, id, w);
const copy = (spot: Spot, text: string, id: string) => {
  const [x, y] = SPOTS[spot];
  return shd(x - 0.5, y - 0.5, 1, 1, 0.4) + cyl(x, y, 0.5, 1.05, '#4cc9b8') + named(spot, 1.6, text, id, 58);
};
const cross = (x: number, y: number, z = 1.1) =>
  at(x, y, z, `<circle r="13" fill="${RED}"/><path d="M-5-5l10 10M5-5l-10 10" stroke="#fff" stroke-width="3.500" stroke-linecap="round"/>`); // prettier-ignore
const block = (spot: Spot, w: number, h: number, c: string, sign: string, text: string, id: string) => {
  const [x, y] = SPOTS[spot];
  return (
    shd(x - w / 2, y - w / 2, w, w, 0.4) +
    box(x - w / 2, y - w / 2, 0, w, w, h, c) +
    at(x, y + w / 2 + 0.01, h * 0.55, sign) +
    named(spot, h + 0.75, text, id)
  );
};
/** What stage 5 adds to the map. All of it is hidden until a level shows it. */
const more = () => {
  const [qx, qy] = SPOTS.queue;
  return {
    back:
      G('wc1', wire('db', 'c1'), 0) +
      G('wc2', wire('db', 'c2'), 0) +
      G('wbank', wire('s1', 'bank'), 0) +
      G('wbank2', wire('s2', 'bank'), 0) +
      G('wpart', wire('s1', 'part'), 0) +
      G('wqueue', wire('s1', 'queue') + wire('queue', 'worker'), 0) +
      G('wjobs', wire('db', 'worker'), 0) +
      G('wside', wire('queue', 'side'), 0),
    front:
      G('c2', copy('c2', 'Copy 2', 'tc2'), 0) +
      G(
        'bank',
        block('bank', 1, 1, YEL, `<path d="M-9-3L0-9l9 6zM-7 6v-8M0 6v-8M7 6v-8M-10 7h20" fill="none" stroke="${NV}" stroke-width="2"/>`, 'Bank', 'tbank'), // prettier-ignore
        0,
      ) +
      G('c1', copy('c1', 'Copy 1', 'tc1'), 0) +
      G(
        'part',
        block(
          'part',
          0.95,
          0.85,
          PUR,
          `<path d="M0-7l2 5h5l-4 3 2 5-5-3-5 3 2-5-4-3h5z" fill="${YEL}"/>`,
          'Reviews',
          'tpart',
        ),
        0,
      ) + // prettier-ignore
      G('xpart', cross(...SPOTS.part), 0) +
      G(
        'queue',
        shd(qx - 0.35, qy - 0.75, 0.7, 1.6, 0.3) +
          box(qx - 0.35, qy - 0.8, 0, 0.7, 1.6, 0.4, '#8a9ab3') +
          [-0.6, -0.1, 0.4].map((d) => box(qx - 0.18, qy + d, 0.4, 0.36, 0.34, 0.3, ORG)).join('') +
          named('queue', 1.5, 'Queue', 'tqueue', 52),
        0,
      ) +
      G('side', block('side', 0.7, 0.45, RED, '', 'Side place', 'tside'), 0) +
      G(
        'worker',
        block(
          'worker',
          0.9,
          0.95,
          ORG,
          `<circle r="6" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="3 1.700"/>`,
          'Worker',
          'tworker',
        ),
        0,
      ) + // prettier-ignore
      G('xworker', cross(...SPOTS.worker), 0),
  };
};

const map = (big: boolean) => {
  const extra = big ? more() : { back: '', front: '' };
  view(21, 168, 84);
  const [dx, dy] = SPOTS.db;
  const [cx, cy] = SPOTS.cache;
  const [fx, fy] = SPOTS.files;
  const [nx, ny] = SPOTS.cdn;
  const [lx, ly] = SPOTS.lb;
  const dead = (spot: Spot) =>
    at(SPOTS[spot][0], SPOTS[spot][1], 1.1, `<circle r="13" fill="${RED}"/><path d="M-5-5l10 10M5-5l-10 10" stroke="#fff" stroke-width="3.500" stroke-linecap="round"/>`); // prettier-ignore
  const phone = (x: number, y: number, id: string) =>
    at(
      x,
      y,
      2.95,
      `<rect x="-19" y="-20" width="38" height="20" rx="5" fill="${NV}"/><rect x="-16.500" y="-17.500" width="33" height="15" rx="2.500" fill="#e9f2ff"/><text id="${id}" y="-6.500" text-anchor="middle" font-size="9.500" font-weight="800" fill="${NV}">Shoe</text>`,
    );
  return svg(
    slab(9, 8.4) +
      tree(0.4, 0.4, 0.8) +
      G('wfiles', wire('s1', 'files'), 0) +
      G(
        'files',
        shd(fx - 0.5, fy - 0.4, 1, 0.8, 0.5) +
          box(fx - 0.5, fy - 0.4, 0, 1, 0.8, 1, ORG) +
          faceL(fx - 0.35, fy + 0.41, 0.2, 0.7, 0.55, '#fffaf0') +
          at(fx, fy + 0.42, 0.5, `<path d="M-6 3l4-6 3 4 2-2 4 4z" fill="${TEAL}"/>`) +
          label(fx, fy, 2, 'File store'),
        0,
      ) + // prettier-ignore
      G(
        'wcdn',
        line(
          [
            [...SPOTS.home, 0.02],
            [...SPOTS.cdn, 0.02],
          ] as [number, number, number][],
          '#fff',
          5,
          'opacity=".85"',
        ),
        0,
      ) + // prettier-ignore
      G(
        'cdn',
        shd(nx - 0.4, ny - 0.4, 0.8, 0.8, 0.4) +
          cyl(nx, ny, 0.42, 0.5, PUR, 1) +
          box(nx - 0.08, ny - 0.08, 0.5, 0.16, 0.16, 0.8, '#7f8ea3') +
          at(
            nx,
            ny,
            1.5,
            `<circle r="6" fill="${YEL}"/><path d="M-11-6q11-9 22 0M-8-1" fill="none" stroke="${PUR}" stroke-width="2.500" stroke-linecap="round"/>`,
          ) +
          label(nx, ny, 2.2, 'CDN'),
        0,
      ) + // prettier-ignore
      G('w1', wire('home', 's1')) +
      G('wlb', wire('home', 'lb') + wire('lb', 's1') + wire('lb', 's2'), 0) +
      G('wdb', wire('s1', 'db')) +
      G('w2', wire('s2', 'db'), 0) +
      G('wcache', wire('s1', 'cache') + wire('s2', 'cache'), 0) +
      extra.back +
      G(
        'db',
        shd(dx - 0.6, dy - 0.6, 1.2, 1.2, 0.5) +
          cyl(dx, dy, 0.62, 1.35, TEAL) +
          label(dx, dy, 1.95, 'Database', '#ffffff', 'tdb'),
      ) + // prettier-ignore
      G(
        'big',
        shd(dx - 0.8, dy - 0.8, 1.6, 1.6, 0.5) +
          cyl(dx, dy, 0.88, 2, TEAL, 4) +
          label(dx, dy, 2.7, 'Bigger database'),
        0,
      ) + // prettier-ignore
      G('index', label(dx, dy, 0.55, 'Index', YEL), 0) +
      G('s1', server('s1', 'Server 1', BL, '#8dffc4')) +
      G('x1', dead('s1'), 0) +
      G('s2', server('s2', 'Server 2', BL, '#8dffc4'), 0) +
      G(
        'cache',
        shd(cx - 0.4, cy - 0.4, 0.8, 0.8, 0.4) +
          box(cx - 0.42, cy - 0.42, 0, 0.84, 0.84, 0.6, YEL) +
          at(cx, cy, 0.95, '<path d="M2-9l-8 10h5l-2 8 9-11h-5z" fill="#c98a12"/>') +
          label(cx, cy, 1.55, 'Cache', '#ffffff', 'tcache', big ? 72 : 0),
        0,
      ) + // prettier-ignore
      extra.front +
      G('xc', dead('cache'), 0) +
      G('xdb', dead('db'), 0) +
      G('asha', man(0.6, 5.9, TEAL, 1.15) + phone(0.6, 5.9, 'pa')) +
      G('ravi', man(3.2, 7.7, ORG, 1.15) + phone(3.2, 7.7, 'pb')) +
      G(
        'lb',
        shd(lx - 0.3, ly - 0.3, 0.6, 0.6, 0.3) +
          box(lx - 0.32, ly - 0.32, 0, 0.64, 0.64, 0.75, PUR) +
          at(
            lx,
            ly,
            1.05,
            '<path d="M-7 1L0-5l7 6M0-5v9" fill="none" stroke="#fff" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"/>',
          ) +
          label(lx + 1.15, ly + 1.15, -0.3, 'Load balancer'),
        0,
      ) +
      G(
        'tap',
        at(
          ...SPOTS.home,
          0.35,
          `<circle r="11" fill="${YEL}" opacity=".35"/><circle r="6.500" fill="${YEL}" stroke="#fff" stroke-width="2"/>`,
        ),
        0,
      ) + // prettier-ignore
      G(
        'many',
        Array.from({ length: 12 }, (_, i) =>
          at(
            SPOTS.home[0] + ((i * 7) % 5) * 0.2 - 0.4,
            SPOTS.home[1] + ((i * 3) % 4) * 0.24 - 0.4,
            0.3 + (i % 3) * 0.12,
            `<circle r="4.500" fill="${YEL}" stroke="#fff" stroke-width="1.500"/>`,
          ),
        ).join(''),
        0,
      ) + // prettier-ignore
      (big ? '' : bush(4.6, 7.8, 1, RED)) +
      (big ? '' : tree(8, 7.2, 0.9)),
    '0 30 340 256',
  );
};
/** Stage 4. */
export const net = () => map(false);
/** Stages 5 and 6: the same town, with more parts. */
export const net2 = () => map(true);
