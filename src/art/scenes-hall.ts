// The interview hall: evening, a white board, someone who asks, and you with your back to us.
import { G, NV, ORG, PINK, TEAL, YEL, at, box, lamp, over, P, poly, pot, sh, shd, slab, svg, tilesF, view } from './draw'; // prettier-ignore
import { man } from './people';

const NIGHT = '#33456e';
/** Six notes on the board. The player's own names stand on them. */
const note = (i: number) => {
  const x = -73 + (i % 2) * 75,
    y = -94 + Math.floor(i / 2) * 24;
  return G(
    'n' + i,
    `<rect x="${x}" y="${y}" width="71" height="21" rx="4" fill="${[YEL, '#9fd8f5', PINK, '#a9e5c5', '#ffc08a', '#cdbdf7'][i]}"/>` +
      `<text id="nt${i}" x="${x + 35.5}" y="${y + 15}" text-anchor="middle" font-size="12.500" font-weight="700" fill="${NV}"></text>`,
    0,
  );
};

export const hall = () => {
  view(22, 176, 92);
  const right = [P(0, 0), P(8, 0), P(8, 0, 4), P(0, 0, 4)];
  const left = [P(0, 7.4), P(0, 0), P(0, 0, 4), P(0, 7.4, 4)];
  return svg(
    slab(8, 7.4, '#8c6a55') +
      tilesF(8, 7.4, '#7a5a47') +
      poly(right, NIGHT) +
      over(right, 'gv') +
      poly(left, sh(NIGHT, 0.12)) +
      // a window, with a moon
      poly([P(0, 6.7, 1.3), P(0, 4.7, 1.3), P(0, 4.7, 3.3), P(0, 6.7, 3.3)], '#101a33') +
      at(0, 5.3, 2.7, `<circle r="7" fill="#fff3bd"/><circle cx="4" cy="-2" r="6" fill="#101a33"/>`) +
      [
        [6.3, 2.9],
        [6.1, 2],
        [5.1, 1.7],
      ]
        .map(([y, z]) => at(0, y, z, '<circle r="1.200" fill="#fff"/>'))
        .join('') + // prettier-ignore
      lamp(7.4, 0.6, 3.1, 1) +
      pot(7.3, 6.3, 0, 1.3) +
      // the board stands in front of the corner and looks at us
      at(
        1.9,
        1.5,
        0,
        `<ellipse cy="1" rx="66" ry="7" fill="#16205a" opacity=".2"/><path d="M-58 0l6-24M58 0l-6-24" stroke="#8d99a8" stroke-width="4" stroke-linecap="round"/><rect x="-84" y="-103" width="168" height="87" rx="6" fill="#c5ced8"/><rect x="-79" y="-98" width="158" height="77" rx="3" fill="#fff"/><path d="M-30-16h60" stroke="#8d99a8" stroke-width="4" stroke-linecap="round"/>${[0, 1, 2, 3, 4, 5].map(note).join('')}`,
      ) +
      shd(4.8, 3.4, 2.8, 1.3, 0.5) +
      G('lead', man(6.9, 2.7, '#3b4a63', 1.35, -2.6)) +
      box(4.9, 3.6, 0, 0.14, 0.14, 0.95, '#6d4a34') +
      box(7.3, 4.6, 0, 0.14, 0.14, 0.95, '#6d4a34') +
      box(4.9, 4.6, 0, 0.14, 0.14, 0.95, '#6d4a34') +
      box(4.7, 3.4, 0.95, 2.9, 1.4, 0.14, '#c98a58') +
      at(
        5.7,
        4.1,
        1.09,
        `<path d="M-11 0l5-6h17l-5 6z" fill="#fff"/><path d="M-4-4h9M-6-2h9" stroke="#a9b6c5" stroke-width="1.200"/>`,
      ) + // prettier-ignore
      box(6.9, 3.8, 1.09, 0.22, 0.22, 0.3, TEAL) +
      G('me', man(3, 5.6, ORG, 1.35)),
    '30 2 292 222',
  );
};
