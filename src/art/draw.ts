// The drawing kit. Every scene is an isometric toy world, built from boxes, planes and small paths.
// All functions return SVG text. x runs to the lower right, y to the lower left, z goes up.
let S = 22,
  OX = 190,
  OY = 62;
/** Sets the scale and the origin for the scene that is drawn next. */
export const view = (scale: number, ox: number, oy: number) => {
  S = scale;
  OX = ox;
  OY = oy;
};
export const scale = () => S;
type Pt = number[];
export const P = (x: number, y: number, z = 0) => [
  +(OX + (x - y) * S * 0.866).toFixed(1),
  +(OY + (x + y) * S * 0.5 - z * S).toFixed(1),
];
export const sh = (h: string, f: number) => {
  if (h[0] !== '#') return h;
  const T = f > 0 ? [255, 250, 236] : [22, 32, 84];
  return (
    '#' +
    [1, 3, 5]
      .map((i, k) => {
        const v = parseInt(h.slice(i, i + 2), 16);
        return Math.round(v + (T[k] - v) * Math.abs(f))
          .toString(16)
          .padStart(2, '0');
      })
      .join('')
  );
};
export const pd = (p: Pt[]) => `M${p.map((q) => q.join(' ')).join('L')}z`;
export const poly = (pts: Pt[], c: string, e = '') =>
  `<path d="${pd(pts)}" fill="${c}" stroke="${c}" stroke-width="1.4" stroke-linejoin="round" ${e}/>`;
export const over = (pts: Pt[], g: string, o = 1) =>
  `<path d="${pd(pts)}" fill="url(#${g})" opacity="${o}"/>`;
export const seg = (a: Pt, b: Pt, c: string, w = 1, o = 1) =>
  `<path d="M${a.join(' ')}L${b.join(' ')}" stroke="${c}" stroke-width="${w}" opacity="${o}" stroke-linecap="round"/>`;
export const box = (x: number, y: number, z: number, w: number, d: number, h: number, c: string) => {
  const L = [P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)],
    R = [P(x + w, y + d, z), P(x + w, y, z), P(x + w, y, z + h), P(x + w, y + d, z + h)],
    T = [P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)],
    big = w * h * S * S > 90 || d * h * S * S > 90;
  return (
    poly(L, sh(c, -0.1)) +
    poly(R, sh(c, -0.3)) +
    poly(T, sh(c, 0.08)) +
    (big ? over(L, 'gv') + over(R, 'gv') + over(T, 'gt') : '') +
    (w * S > 7
      ? seg(P(x, y + d, z + h), P(x + w, y + d, z + h), '#fff', 1.1, 0.42) +
        seg(P(x + w, y + d, z + h), P(x + w, y, z + h), '#fff', 1, 0.22)
      : '')
  );
};
export const flat = (x: number, y: number, w: number, d: number, c: string, z = 0, e = '') =>
  poly([P(x, y, z), P(x + w, y, z), P(x + w, y + d, z), P(x, y + d, z)], c, e);
export const shd = (x: number, y: number, w: number, d: number, l = 0.9, o = 0.17) =>
  `<path d="${pd([P(x, y), P(x + w, y), P(x + w + l, y - l * 0.25), P(x + w + l, y + d - l * 0.25), P(x + w, y + d), P(x, y + d)])}" fill="#16205a" opacity="${o}" filter="url(#sf)"/>`;
export const line = (a: Pt[], c = '#fff', w = 3, e = '') =>
  `<path d="M${a.map((p) => P(p[0], p[1], p[2]).join(' ')).join('L')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
export const faceL = (x: number, y: number, z: number, w: number, h: number, c: string, e = '') =>
  poly([P(x, y, z), P(x + w, y, z), P(x + w, y, z + h), P(x, y, z + h)], c, e);
export const faceR = (x: number, y: number, z: number, d: number, h: number, c: string, e = '') =>
  poly([P(x, y + d, z), P(x, y, z), P(x, y, z + h), P(x, y + d, z + h)], c, e);
export const wtext = (x: number, y: number, z: number, t: string, c: string, s: number, e = '') =>
  `<text ${e} transform="matrix(.866 .5 0 1 ${P(x, y, z).join(' ')})" text-anchor="middle" fill="${c}" font-weight="800" font-size="${s}">${t}</text>`;
export const at = (x: number, y: number, z: number, h: string, k = 1) => {
  const [a, b] = P(x, y, z);
  return `<g transform="translate(${a} ${b}) scale(${k})">${h}</g>`;
};
export const G = (id: string, h: string, o = 1) => `<g id="${id}" class="mv" style="opacity:${o}">${h}</g>`;
export const RED = '#f2503d',
  TEAL = '#12b39c',
  ORG = '#ff962b',
  WH = '#f7f8fb',
  BL = '#2b6cf0',
  PUR = '#7d5be0',
  NV = '#14233a',
  YEL = '#ffc52e',
  WOOD = '#b06a3a',
  PINK = '#ff7da8';
export const tree = (x: number, y: number, k = 1, c = '#46b06b') =>
  shd(x + 0.15 * k, y + 0.15 * k, 0.6 * k, 0.6 * k, 0.6 * k) +
  at(
    x + 0.42 * k,
    y + 0.42 * k,
    0,
    `<path d="M-2.500 0q1-8 0-14h5q-1 6 0 14z" fill="#8a5636"/>${[
      [0, -31, 11],
      [-9, -22, 9.5],
      [9, -21, 9.5],
      [0, -18, 10],
    ]
      .map(
        ([a, b, r]) =>
          `<circle cx="${a}" cy="${b}" r="${r}" fill="${c}"/><circle cx="${a}" cy="${b}" r="${r}" fill="url(#gp)"/>`,
      )
      .join('')}`,
    (k * S) / 22,
  );
export const bush = (x: number, y: number, k = 1, f = '') =>
  at(
    x,
    y,
    0,
    `${[
      [-6, -4, 6],
      [5, -4, 6.5],
      [0, -8, 7],
    ]
      .map(
        ([a, b, r]) =>
          `<circle cx="${a}" cy="${b}" r="${r}" fill="#54bd74"/><circle cx="${a}" cy="${b}" r="${r}" fill="url(#gp)"/>`,
      )
      .join('')}${
      f
        ? [
            [-5, -6],
            [4, -9],
            [7, -3],
            [-1, -3],
          ]
            .map(([a, b]) => `<circle cx="${a}" cy="${b}" r="1.700" fill="${f}"/>`)
            .join('')
        : ''
    }`,
    (k * S) / 22,
  );
export const pot = (x: number, y: number, z = 0, k = 1) =>
  at(
    x,
    y,
    z,
    `<path d="M-6-10h12l-2 10h-8z" fill="#d9703f"/><path d="M0-10h6l-2 10h-4z" fill="#16205a" opacity=".18"/><path d="M-7-12h14v3h-14z" fill="#e8895a"/>${[-50, -20, 15, 45].map((r) => `<path d="M0-11q-4-9 0-17 4 8 0 17z" fill="#3fae6a" transform="rotate(${r} 0 -11)"/>`).join('')}`,
    (k * S) / 22,
  );
export const lamp = (x: number, y: number, h = 2.6, on = 0) =>
  box(x, y, 0, 0.12, 0.12, h, '#4a5672') +
  at(
    x + 0.06,
    y + 0.06,
    h,
    `${on ? '<circle r="17" fill="url(#gl)"/>' : ''}<path d="M-6 0h12l-3-7h-6z" fill="#33405c"/><ellipse rx="5" ry="2" fill="${on ? '#fff3bd' : '#dfe9f2'}"/>`,
    S / 22,
  );
export const slab = (w: number, d: number, c = '#86d58f') => {
  const wood = c !== '#86d58f';
  let e = '';
  if (!wood) {
    for (let i = 0.7; i < w - 0.3; i += 1.3)
      e += at(i, d, -0.02, '<path d="M-3 0q1-5 3-6 2 1 3 6z" fill="#6cc27b"/>', 0.8);
    for (let i = 1; i < d - 0.3; i += 1.4)
      e += at(w, i, -0.02, '<path d="M-3 0q1-5 3-6 2 1 3 6z" fill="#57ad70"/>', 0.8);
  }
  const m = P(w / 2, d / 2, -1.9);
  return (
    `<ellipse cx="${m[0]}" cy="${m[1]}" rx="${(w + d) * S * 0.36}" ry="${(w + d) * S * 0.15}" fill="#1b2a66" opacity=".22" filter="url(#sb)"/>` +
    box(0.12, 0.12, -1.05, w - 0.24, d - 0.24, 0.5, '#a9744c') +
    box(0, 0, -0.62, w, d, 0.42, '#d6a06c') +
    box(0, 0, -0.22, w, d, 0.22, c) +
    over([P(0, 0), P(w, 0), P(w, d), P(0, d)], 'gt', 0.8) +
    e
  );
};
export const tilesF = (w: number, d: number, c: string) => {
  let o = '';
  for (let i = 1; i < w; i++)
    o += line(
      [
        [i, 0],
        [i, d],
      ],
      c,
      1,
    );
  for (let i = 1; i < d; i++)
    o += line(
      [
        [0, i],
        [w, i],
      ],
      c,
      1,
    );
  return o;
};
export const mini = (x: number, y: number, c: string) =>
  shd(x, y, 0.68, 1.05, 0.2, 0.25) +
  box(x, y, 0.1, 0.68, 1.05, 0.24, c) +
  box(x + 0.08, y + 0.28, 0.34, 0.52, 0.55, 0.2, '#2b3d55') +
  flat(x + 0.08, y + 0.28, 0.52, 0.55, sh(c, 0.15), 0.55);
export const cyl = (x: number, y: number, r: number, h: number, c: string, n = 3) => {
  let o = '';
  for (let i = 0; i < n; i++) {
    const [a, b] = P(x, y, (i * h) / n),
      [, t] = P(x, y, ((i + 1) * h) / n - 0.07),
      rx = r * S * 1.2247,
      ry = r * S * 0.707,
      d = `M${a - rx} ${b}A${rx} ${ry} 0 0 0 ${a + rx} ${b}V${t}H${a - rx}z`;
    o += `<path d="${d}" fill="${sh(c, -0.12)}"/><path d="${d}" fill="url(#gm)"/><ellipse cx="${a}" cy="${t}" rx="${rx}" ry="${ry}" fill="${sh(c, i === n - 1 ? 0.12 : -0.2)}"/>${i === n - 1 ? `<ellipse cx="${a}" cy="${t}" rx="${rx}" ry="${ry}" fill="url(#gt)"/><ellipse cx="${a}" cy="${t}" rx="${rx * 0.62}" ry="${ry * 0.62}" fill="${sh(c, -0.08)}"/>` : ''}<circle cx="${a - rx * 0.45}" cy="${(b + t) / 2 + ry * 0.86}" r="1.900" fill="#8dffc4"/><circle cx="${a - rx * 0.2}" cy="${(b + t) / 2 + ry * 0.98}" r="1.900" fill="#ffe27a"/>`;
  }
  return o;
};
export const wins = (x: number, y: number, w: number, d: number, h: number, lit = 0) => {
  let o = '',
    n = 0;
  for (let z = 0.5; z < h - 0.4; z += 0.7) {
    for (let i = 0.25; i < w - 0.3; i += 0.6)
      o += faceL(x + i, y + d, z, 0.32, 0.38, lit && n++ % 3 ? '#ffe08a' : 'url(#gw)', 'stroke="none"');
    for (let i = 0.25; i < d - 0.3; i += 0.6)
      o += faceR(x + w, y + i, z, 0.32, 0.38, lit && n++ % 4 ? '#ffd873' : '#7dbbe6');
  }
  return o;
};
export const bld = (x: number, y: number, w: number, d: number, h: number, c: string, lit = 0) =>
  shd(x, y, w, d, 0.8) +
  box(x, y, 0, w, d, h, c) +
  wins(x, y, w, d, h, lit) +
  box(x - 0.06, y - 0.06, h, w + 0.12, d + 0.12, 0.14, sh(c, 0.35)) +
  box(x + 0.2, y + 0.2, h + 0.14, w * 0.3, d * 0.3, 0.3, '#c5ced8');
export const awn = (x: number, y: number, w: number, d: number, z: number, c: string, n = 6) => {
  let o = '';
  const s = w / n;
  for (let i = 0; i < n; i++) {
    const a = x + i * s,
      k = i % 2 ? '#fffaf0' : c,
      p = P(a, y + d, z),
      q = P(a + s, y + d, z);
    o +=
      poly([P(a, y, z + 0.62), P(a + s, y, z + 0.62), P(a + s, y + d, z), P(a, y + d, z)], k) +
      `<path d="M${p.join(' ')}L${q.join(' ')}v${0.16 * S}a${(q[0] - p[0]) / 2} ${0.2 * S} 0 0 1 ${p[0] - q[0]} ${p[1] - q[1]}z" fill="${sh(k, -0.14)}"/>`;
  }
  return (
    o +
    over([P(x, y, z + 0.62), P(x + w, y, z + 0.62), P(x + w, y + d, z), P(x, y + d, z)], 'gv', 0.9) +
    over([P(x, y, z + 0.62), P(x + w, y, z + 0.62), P(x + w, y + d, z), P(x, y + d, z)], 'gt', 0.7)
  );
};
export const glass = (x: number, y: number, z: number, k = 1) =>
  at(
    x,
    y,
    z,
    '<path d="M-4.500-11h9l-1.500 11q-3 1.200-6 0z" fill="#ffffffb0"/><path d="M-4.200-8.500h8.400l-1.200 8.300q-3 1-6 0z" fill="#c9742e"/><ellipse cy="-8.500" rx="4.200" ry="1.400" fill="#e9a35c"/><path d="M-3-7l.6 5" stroke="#fff" stroke-width="1" opacity=".7"/>',
    (k * S) / 22,
  );
export const kettle = (x: number, y: number, z: number) =>
  at(
    x,
    y,
    z,
    '<path d="M-9-3h18l1 4h-20z" fill="#39465e"/><path d="M-5-3q0-4 1.500-5 .5 2 1.500 2.500Q-1-8 0-10q3 3 3.500 7z" fill="#ff8a2b"/><path d="M-11-9q0-12 11-13 11 1 11 13 0 4-3 5h-16q-3-1-3-5z" fill="url(#gs)"/><path d="M10-14l8-6 2 2-8 9z" fill="#a9b6c5"/><path d="M-7-19Q0-32 8-19" fill="none" stroke="#5a4032" stroke-width="2.600"/><circle cy="-23" r="2.200" fill="#5a4032"/><g class="steam" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" opacity=".75"><path d="M19-24q4-5 0-10t1-9"/><path d="M13-28q3-4 0-8"/></g>',
    S / 22,
  );
export const jar = (x: number, y: number, z: number, c: string) =>
  at(
    x,
    y,
    z,
    `<rect x="-5" y="-13" width="10" height="13" rx="2.500" fill="#ffffff9c"/><rect x="-4" y="-9" width="8" height="8.500" rx="1.500" fill="${c}"/><rect x="-5" y="-15.500" width="10" height="3.500" rx="1.500" fill="#d9703f"/>`,
    S / 22,
  );
export const dog = (x: number, y: number) =>
  at(
    x,
    y,
    0,
    '<ellipse cx="2" cy="1" rx="15" ry="5" fill="#16205a" opacity=".2"/><path d="M-13-1q-1-11 11-11 14 0 14 9 0 3-3 3h-19q-3 0-3-1z" fill="#d39a5c"/><path d="M12-3q6-1 4-6" stroke="#c08648" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="-10" cy="-7" r="6" fill="#dfa968"/><path d="M-15-10q-3-1-2 5 3 1 4-3zM-7-13q3 0 3 5-3 1-5-2z" fill="#9b6335"/><path d="M-13-6q1 1 2 0M-9-6q1 1 2 0" stroke="#3a2118" stroke-width="1" fill="none"/><circle cx="-11" cy="-4" r="1.200" fill="#3a2118"/>',
    S / 22,
  );
export const planks = (x: number, y: number, z: number, w: number, h: number, c: string, n: number) => {
  let o = '';
  for (let i = 1; i < n; i++)
    o += seg(P(x + (w * i) / n, y, z), P(x + (w * i) / n, y, z + h), sh(c, -0.35), 1, 0.6);
  return o;
};
export const shelf = (f: (row: number) => string) => {
  let c = '';
  for (let r = 0; r < 3; r++) c += box(0.95, 0.7, 0.1 + r * 0.95, 5.6, 0.75, 0.08, '#c98a58') + f(r);
  return (
    shd(0.8, 0.5, 5.9, 1, 0.8) +
    box(0.8, 0.5, 0, 0.15, 1, 3.1, WOOD) +
    faceL(0.95, 0.55, 0.1, 5.6, 2.95, '#8a4f2a') +
    c +
    box(6.55, 0.5, 0, 0.15, 1, 3.1, WOOD) +
    box(0.7, 0.42, 3.05, 6.1, 1.14, 0.16, '#c07a46')
  );
};
export const desk = (x: number, y: number, w: number) =>
  shd(x, y, w, 1, 0.6) +
  box(x, y, 0, w, 1, 1, WOOD) +
  planks(x, y + 1.01, 0.05, w, 0.9, WOOD, Math.round(w * 1.6)) +
  box(x - 0.1, y - 0.1, 1, w + 0.2, 1.2, 0.14, '#d79a63');
export const shoe = (x: number, y: number, z: number, c: string) =>
  at(
    x,
    y,
    z,
    `<path d="M-6-1q0-6 3-6l3 1q2 2 6 2 1 1 1 3z" fill="${c}"/><path d="M-6-1h13v1.500h-13z" fill="#fff"/>`,
    S / 22,
  );
/** Light, shadow and glass, shared by all scenes. Put it on the page once. */
export const defs = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<linearGradient id="gv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".13"/><stop offset=".45" stop-color="#16205a" stop-opacity="0"/><stop offset="1" stop-color="#16205a" stop-opacity=".26"/></linearGradient>
<linearGradient id="gt" x1="0" y1=".3" x2="1" y2=".7"><stop offset="0" stop-color="#fff6d8" stop-opacity=".42"/><stop offset=".7" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="gm" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".3" stop-color="#fff" stop-opacity=".1"/><stop offset=".62" stop-color="#16205a" stop-opacity=".1"/><stop offset="1" stop-color="#16205a" stop-opacity=".42"/></linearGradient>
<radialGradient id="gp" cx=".32" cy=".26" r=".85"><stop offset="0" stop-color="#fffbd6" stop-opacity=".6"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#0d2a52" stop-opacity=".36"/></radialGradient>
<linearGradient id="gs" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f1f5f9"/><stop offset=".5" stop-color="#b9c5d2"/><stop offset="1" stop-color="#7e8da0"/></linearGradient>
<linearGradient id="gw" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9f8ff"/><stop offset=".5" stop-color="#9ed4f3"/><stop offset="1" stop-color="#5aa5dc"/></linearGradient>
<radialGradient id="gl"><stop offset="0" stop-color="#fff2b8" stop-opacity=".95"/><stop offset="1" stop-color="#ffd76a" stop-opacity="0"/></radialGradient>
<filter id="sf" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter><filter id="sb" x="-40%" y="-60%" width="180%" height="220%"><feGaussianBlur stdDeviation="9"/></filter></defs></svg>`;
/** Wraps a scene. */
export const svg = (content: string, viewBox: string) =>
  `<svg viewBox="${viewBox}" aria-hidden="true">${content}</svg>`;
