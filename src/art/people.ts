// The people of the town. One drawing, seven looks, four poses.
import { P, sh, TEAL, ORG, PUR, BL, RED, YEL, PINK } from './draw';
interface Look {
  skin: string;
  hair: string;
  hs: string;
  top: string;
  pants: string;
  ex: string;
  ec: string;
}
type Parts = Record<string, string>;
export const WHO: Record<string, Look> = {
  [TEAL]: { skin: '#d99a6c', hair: '#2a1a16', hs: 'bun', top: TEAL, pants: '#f3e3c0', ex: 'scarf', ec: YEL },
  [ORG]: {
    skin: '#b97a50',
    hair: '#1d1512',
    hs: 'short',
    top: ORG,
    pants: '#33507e',
    ex: 'bag',
    ec: '#7a4a2b',
  },
  [PUR]: { skin: '#e3ab7e', hair: '#3b2018', hs: 'braid', top: PUR, pants: '#5b3fb4', ex: 'dress', ec: PINK },
  [BL]: { skin: '#c98a5e', hair: '#2a1c17', hs: 'beard', top: BL, pants: '#3a3f55', ex: 'shirt', ec: '#fff' },
  [RED]: { skin: '#e0a878', hair: '#4a2a1a', hs: 'cap', top: RED, pants: '#2f4a72', ex: 'shirt', ec: YEL },
  '#f4f7fa': {
    skin: '#c58a5e',
    hair: '#8b949f',
    hs: 'mous',
    top: '#7fa6c9',
    pants: '#56657a',
    ex: 'apron',
    ec: '#fff',
  },
  '#3b4a63': {
    skin: '#dba57c',
    hair: '#8f99a5',
    hs: 'tidy',
    top: '#2c3b58',
    pants: '#22304a',
    ex: 'suit',
    ec: '#e5484d',
  },
};
export const arm = (d: string, c: string) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
export type Pose = 'wait' | 'reach' | 'sad' | 'happy';
/** One person. `color` picks who it is, `look` below zero turns them to the left. */
export const man = (x: number, y: number, c: string, k = 1.3, look = 2.6, ps: Pose = 'wait') => {
  const w = WHO[c] || WHO[BL],
    [a, b] = P(x, y),
    s = 1,
    T = w.top,
    D = sh(T, -0.2),
    hd = (u: number, v: number) => `<circle cx="${u}" cy="${v}" r="2.7" fill="${w.skin}"/>`;
  const sl = T,
    A: Parts = {
      wait:
        arm('M-7.500-28Q-12-22-10.500-16', D) +
        hd(-10.5, -14.5) +
        arm('M7.500-28Q12-22 10.500-16', sl) +
        hd(10.5, -14.5),
      reach:
        arm(`M${-7.5 * s}-28Q${-12 * s}-22 ${-10.5 * s}-16`, D) +
        hd(-10.5 * s, -14.5) +
        arm(`M${7 * s}-28Q${11 * s}-24 ${17 * s}-27`, sl) +
        hd(18.5 * s, -27.5),
      sad:
        arm('M-7.500-28Q-14-24-9-18', D) +
        hd(-8.5, -17) +
        arm('M7.500-28Q16-28 11.500-37', sl) +
        hd(10.5, -38.5),
      happy:
        arm('M-7.500-28Q-14-30-15-39', D) + hd(-15.5, -41) + arm('M7.500-28Q14-30 15-39', sl) + hd(15.5, -41),
    };
  const m: Parts = {
    wait: '<path d="M-2.600-36.500q2.600 2.300 5.200 0" fill="none" stroke="#6b2f22" stroke-width="1.300" stroke-linecap="round"/>',
    sad: '<path d="M-2.400-35.600q2.400-2 4.800 0" fill="none" stroke="#6b2f22" stroke-width="1.300" stroke-linecap="round"/>',
    happy:
      '<path d="M-3.200-37h6.400a3.200 3.400 0 0 1-6.400 0z" fill="#7a2a22"/><path d="M-2.400-36.900h4.800v1.100h-4.800z" fill="#fff"/>',
  };
  m.reach = m.wait;
  const br = (p: string) =>
    p === 'sad'
      ? '<path d="M-6-44.600l3.600-1.500M6-44.600l-3.600-1.500" stroke="#3a2118" stroke-width="1.200" stroke-linecap="round"/>'
      : '<path d="M-6-45.200q1.800-1.300 3.600-.3M2.400-45.500q1.800-1 3.600.3" fill="none" stroke="#3a2118" stroke-width="1.100" stroke-linecap="round"/>';
  const H = w.hair,
    hairBack =
      {
        bun: `<circle cx="${-5 * s}" cy="-54" r="5" fill="${H}"/><path d="M-10.500-41a10.500 11 0 0 1 21 0c0 5-2 7-4 8h-13c-2-1-4-3-4-8z" fill="${H}"/>`,
        braid: `<path d="M-10.500-41a10.500 11 0 0 1 21 0c0 5-2 7-4 8h-13c-2-1-4-3-4-8z" fill="${H}"/><path d="M${-8 * s}-36q${-5 * s} 6 ${-2 * s} 15" stroke="${H}" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="${-9.5 * s}" cy="-20.500" r="2" fill="${PINK}"/>`,
      }[w.hs] || `<circle cx="-1" cy="-41.5" r="10" fill="${H}"/>`;
  const hairTop = {
    bun: 'M-10-41c-1-15 21-15 20 0-1-5-5-8-9-8.500-3 3-8 4-11 8.500z',
    braid: 'M-10-41c-1-15 21-15 20 0-1-5-3-7-7-8.500-5 1-10 3-13 8.500z',
    short: 'M-10-41.500c-2-15 22-15 20 0-1-3-2-5-3-5.500-5 1-10 0-13-1-2 1-3 3-4 6.500z',
    beard: 'M-10-41.500c-2-15 22-15 20 0-1-3-2-5-3-6h-14c-1 1-2 3-3 6z',
    mous: 'M-10-42c-1-12 21-12 20 0-1-3-2-4-3-5-4-1-10-1-14 0-1 1-2 2-3 5z',
    tidy: 'M-10-42c-1-14 21-14 20 0-1-3-2-4-3-5-6 1-9-1-12-2-2 1-4 3-5 7z',
    cap: 'M-10-43c-1-13 21-13 20 0z',
  }[w.hs];
  const neck = `<rect x="-3" y="-33" width="6" height="5" fill="${sh(w.skin, -0.16)}"/>`;
  const body = {
    scarf: `<path d="M-8.500-28q8.500-5 17 0l2.500 18q-11 4-22 0z" fill="${T}"/><path d="M-7-29.500q7 5 14 0l1.500 2.500q-8.500 6-17 0z" fill="${w.ec}"/><path d="M${4 * s}-27l${3 * s} 15h${-4 * s}l${-2 * s}-13z" fill="${w.ec}"/>`,
    dress: `<path d="M-8-28q8-5 16 0l1 7 4 12q-13 5-26 0l4-12z" fill="${T}"/><path d="M-8.500-20.500q8.500 3 17 0" stroke="${w.ec}" stroke-width="2.200" fill="none"/>`,
    bag: `<path d="M-8.500-28q8.500-5 17 0l1 17q-9.500 3-19 0z" fill="${T}"/><path d="M-6.500-29.500l11 18" stroke="${w.ec}" stroke-width="2.400"/><rect x="3" y="-16" width="8.500" height="8" rx="2" fill="${w.ec}"/>`,
    shirt: `<path d="M-8.500-28q8.500-5 17 0l1 17q-9.500 3-19 0z" fill="${T}"/><path d="M-4-30l4 4.500 4-4.500" fill="none" stroke="${w.ec}" stroke-width="1.800"/><path d="M0-25v13" stroke="${sh(T, -0.3)}" stroke-width="1"/>`,
    apron: `<path d="M-8.500-28q8.500-5 17 0l1 17q-9.500 3-19 0z" fill="${T}"/><path d="M-5-27h10l2.500 17q-7.500 2.500-15 0z" fill="#fff"/><path d="M-5-27l-1-3M5-27l1-3" stroke="#fff" stroke-width="1.500"/><path d="M-3.500-18h7v4h-7z" fill="#dfe7ee"/>`,
    suit: `<path d="M-9-28q9-5 18 0l1 17q-10 3-20 0z" fill="${T}"/><path d="M-3.500-30l3.500 9 3.500-9z" fill="#fff"/><path d="M-1-28h2l.8 6-1.800 2-1.800-2z" fill="${w.ec}"/>`,
  }[w.ex];
  const shade = '<path d="M0-30.500q5 0 8.500 2.500l2 17q-5 2-10.500 2z" fill="#16205a" opacity=".16"/>';
  const legs = ['M-6-12h5v10h-5z', 'M1-12h5v10h-5z']
    .map(
      (d, i) =>
        `<g class="lg"><path d="${d}" fill="${i ? sh(w.pants, -0.14) : w.pants}"/><path d="${i ? 'M.500-1.500a3.500 3 0 0 1 6.500 0v1h-6.500z' : 'M-6.500-1.500a3.500 3 0 0 1 6.500 0v1h-6.500z'}" fill="#2b2f45"/></g>`,
    )
    .join('');
  const eyes = `<ellipse cx="-3.700" cy="-41" rx="1.350" ry="1.800" fill="#231712"/><ellipse cx="3.500" cy="-41" rx="1.100" ry="1.700" fill="#231712"/><path d="M1.200-40.300q2 1.700-.300 2.500" fill="none" stroke="#6b2f2288" stroke-width="1" stroke-linecap="round"/><circle cx="-3.300" cy="-41.600" r=".45" fill="#fff"/><circle cx="4.100" cy="-41.600" r=".45" fill="#fff"/><circle cx="-6" cy="-38" r="1.700" fill="#f0705a" opacity=".32"/><circle cx="6" cy="-38" r="1.700" fill="#f0705a" opacity=".32"/>`;
  const ex2 =
    w.hs === 'beard'
      ? `<path d="M-8.500-39c0 9 17 9 17 0-2 2-5 1.500-8.500 1.500s-6.500.5-8.500-1.500z" fill="${H}"/>`
      : w.hs === 'mous'
        ? `<path d="M-5-37.800q2.500-2.200 5-.6 2.500-1.600 5 .6-2.500 1.500-5 .3-2.500 1.200-5-.3z" fill="${H}"/>`
        : '';
  const cap =
    w.hs === 'cap'
      ? `<path d="M-10-43.500c-1-14 21-14 20 0z" fill="${w.ec}"/><path d="M${s > 0 ? 0 : -15}-44.500h15q1 2-1 2.500h-13q-2-.500-1-2.500z" fill="${sh(w.ec, -0.2)}"/>`
      : '';
  const hBack = `<circle cy="-41" r="9.800" fill="${H}"/>${w.hs === 'bun' ? `<circle cy="-53" r="5" fill="${H}"/>` : ''}${w.hs === 'braid' ? `<path d="M0-34q-2 8 0 16" stroke="${H}" stroke-width="5" fill="none" stroke-linecap="round"/><circle cy="-18.500" r="2" fill="${PINK}"/>` : ''}<circle cy="-41" r="9.800" fill="url(#gp)" opacity=".5"/><rect x="-4" y="-33.500" width="8" height="4" fill="${w.skin}"/>${w.hs === 'cap' ? `<path d="M-10-41.500c-1-15 21-15 20 0z" fill="${w.ec}"/>` : ''}`;
  // the face sits toward one side, the ear and the hair show on the other
  const hFront = `${hairBack}<circle cx="-7.600" cy="-40.300" r="2.300" fill="${sh(w.skin, -0.12)}"/><ellipse cy="-41" rx="9.200" ry="9.600" cx=".6" fill="${w.skin}"/><ellipse cy="-41" rx="9.200" ry="9.600" cx=".6" fill="url(#gp)" opacity=".55"/><g transform="translate(3.300) scale(.93 1)">${eyes}${Object.keys(
    m,
  )
    .map((p) => `<g class="po ${p}">${m[p] + br(p)}</g>`)
    .join(
      '',
    )}${ex2}</g><g transform="translate(-.700)"><path d="${hairTop}" fill="${H}"/>${['bun', 'braid', 'short', 'beard', 'tidy'].includes(w.hs) ? `<path d="M-10-42q-1 6 1.500 8l2-7z" fill="${H}"/>` : ''}${cap}</g>`;
  const arms = Object.keys(A)
    .map((p) => `<g class="po ${p}">${A[p]}</g>`)
    .join('');
  return `<g transform="translate(${a} ${b}) scale(${k})" class="mn" data-pose="${ps}" data-turn="front"><ellipse cx="3" rx="13" ry="5.500" fill="#16205a" opacity=".24" filter="url(#sf)"/><g class="dw" transform="scale(${look < 0 ? -1 : 1} 1)"><g class="bd">${legs}${neck}${body}${shade}<g class="bk"><path d="M-8.500-28q8.500-5 17 0l1 16.500q-9.500 3-19 0z" fill="${T}"/>${w.ex === 'scarf' ? `<path d="M-7-29.500q7 4 14 0l1 3q-8 4-16 0z" fill="${w.ec}"/>` : ''}</g>${arms}<g class="hd"><g class="hf">${hFront}</g><g class="hb">${hBack}</g></g></g></g></g>`;
};
