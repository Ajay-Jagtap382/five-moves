// The sums behind level 5.3: which machine a user belongs to. The picture and the texts both use them.
export const USERS = Array.from({ length: 20 }, (_, i) => i + 1);

/** A place on the ring for each user: their own, and always the same. */
export const angle = (user: number) => (user * 18 + 7) % 360;

/** Where the machines stand. Each letter is one machine, and with many places it stands there often. */
const ONE = { A: [20], B: [75], C: [225], D: [290] };
const FIFTH = { E: [112] };
const MANY = { A: [22, 112, 196, 290], B: [44, 148, 232, 310], C: [66, 130, 250, 332], D: [88, 172, 268, 356] }; // prettier-ignore
const FIFTH_MANY = { E: [36, 121, 204, 281] };

export type Layout = 'mod4' | 'mod5' | 'ring4' | 'ring5' | 'many4' | 'many5';
export const machines = (layout: Layout): Record<string, number[]> => {
  const five = layout.endsWith('5');
  if (layout.startsWith('many')) return { ...MANY, ...(five && FIFTH_MANY) };
  if (layout.startsWith('ring')) return { ...ONE, ...(five && FIFTH) };
  return Object.fromEntries('ABCDE'.slice(0, five ? 5 : 4).split('').map((name, i) => [name, [i * (360 / (five ? 5 : 4)) + 45]])); // prettier-ignore
};

/** The machine that keeps this user's orders. */
export function owner(layout: Layout, user: number): string {
  const all = machines(layout);
  if (layout.startsWith('mod')) return Object.keys(all)[user % Object.keys(all).length];
  let best = '';
  let least = 361;
  for (const [name, places] of Object.entries(all))
    for (const place of places) {
      const way = (place - angle(user) + 360) % 360;
      if (way < least) [best, least] = [name, way];
    }
  return best;
}
export const moved = (before: Layout, after: Layout) =>
  USERS.filter((u) => owner(before, u) !== owner(after, u)).length;
export const fullest = (layout: Layout) =>
  Math.max(...Object.keys(machines(layout)).map((m) => USERS.filter((u) => owner(layout, u) === m).length));
