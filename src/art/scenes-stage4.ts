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
} as const;
export type Spot = keyof typeof SPOTS;

const label = (x: number, y: number, z: number, text: string, c = '#ffffff', id = '', w = 0) => {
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
    label(x, y, 2.3, name)
  );
};

export const net = () => {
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
      G(
        'db',
        shd(dx - 0.6, dy - 0.6, 1.2, 1.2, 0.5) +
          cyl(dx, dy, 0.62, 1.35, TEAL) +
          label(dx, dy, 1.95, 'Database'),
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
          label(cx, cy, 1.55, 'Cache'),
        0,
      ) + // prettier-ignore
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
      bush(4.6, 7.8, 1, RED) +
      tree(8, 7.2, 0.9),
    '0 30 340 256',
  );
};
