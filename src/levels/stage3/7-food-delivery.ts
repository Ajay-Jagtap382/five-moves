import answer from '../../../java/answers/3-7.java?raw';
import file from '../../../java/3-7.java?raw';
import type { Design, Level, Shared } from '../../engine/types';
import type { Stage } from '../../art/Stage';
import { decide, fail, glad, tiny, upset } from '../plays';

const leaves = async (s: Stage) => {
  s.hide('food');
  s.move('bike', 0.7, 0.5, 0, 700);
  await s.wait(800);
};
const free = (now: Shared, w: string): Shared =>
  Object.fromEntries(Object.entries(now).map(([k, v]) => [k, v === w ? 'open' : v]));
/** Which lock each line needs. The third line needs none, and opens both. */
const locks =
  (first: [string, string], second: [string, string]) => (w: number, line: number, now: Shared) => {
    const me = ['the customer', 'the rider'][w];
    if (line === 2) return { now: free(now, me) };
    const lock = [first, second][w][line];
    return now[lock] === 'open' ? { now: { ...now, [lock]: me } } : undefined;
  };
const SAY: Design['say'] = [
  { move: 'Ask', claim: 'Until when may a customer cancel? Until it leaves the kitchen.' },
  { move: 'Follow', claim: 'Placed, cooking, on the way, delivered.' },
  { move: 'Place', claim: 'The order refuses a wrong step. Choosing a rider is a rule I can swap.' },
  {
    move: 'Break',
    claim: 'Two riders accept at once, and the lock lets one win. I always lock the order first,',
    reason: 'because otherwise two methods can wait for each other for ever.',
  },
  {
    move: 'Explain',
    claim: 'One table of allowed steps,',
    reason:
      'because then a wrong step is impossible everywhere. The cost is updating the table for each new step.',
  },
];

const design: Design = {
  title: 'An order on its way',
  lead: 'The kitchen, the rider and the customer all touch the same order.',
  facts: [
    decide(
      'steps',
      'Who knows which step may follow which?',
      [
        ['caller', 'Each caller checks before it changes the step'],
        ['order', 'The order has a table, and refuses the rest'],
        ['nobody', 'Any step may follow any step'],
      ],
      'order',
      'The app, the kitchen and the rider all change the step. How many checks is that?',
      {
        caller: fail(0, 'It was cancelled after it was eaten.', 'Two of three callers checked. The rule belongs to the order, once.', upset('cook', 'And who pays me?')), // prettier-ignore
        nobody: fail(0, 'It was cancelled after it was eaten.', 'From “delivered” there must be no way on.', upset('cook', 'And who pays me?')), // prettier-ignore
      },
      tiny(
        'A door that opens only from inside.',
        ['The door is built that way', 'Always right.'],
        ['A sign asks people not to', 'Somebody can’t read.'],
      ),
    ),
    decide(
      'rider',
      'Two riders tap “accept” at the same moment.',
      [
        ['look', 'Look if it has a rider, then write yours'],
        ['lock', 'Look and write in one step, inside a lock'],
      ],
      'lock',
      'It is seat 14 again.',
      {
        look: fail(1, 'Two riders at the kitchen, one dinner.', 'Both looked before either wrote.', upset('ravi', 'I was first!')), // prettier-ignore
      },
      tiny('Two hands, one last samosa.', ['Look and take in one go', 'One gets it.'], ['Look, think, take', 'So did the other one.']), // prettier-ignore
    ),
    decide(
      'order',
      'Accepting needs two locks: the order’s and the rider’s. Which first?',
      [
        ['any', 'Each method as it likes'],
        ['same', 'Always the order first, in every method'],
        ['one', 'One lock for the whole kitchen'],
      ],
      'same',
      'Each one holds a lock. What does each wait for?',
      {
        any: fail(2, 'Everything stands still. No error, no end.', 'One holds the order and wants the rider. The other holds the rider and wants the order.', upset('cook', 'Hello? Anybody?')), // prettier-ignore
      },
      tiny(
        'One spoon, one bowl, two hungry people.',
        ['Both take the bowl first', 'The second one waits, and nobody is stuck.'],
        ['One takes the bowl, one the spoon', 'And they look at each other.'],
      ),
      ['one'],
    ),
  ],
  waves: [
    { name: 'Cancel after delivery', play: glad('cook', 'No. It’s eaten', leaves) },
    { name: 'Two riders, one order', play: glad('ravi', 'Mine. Next one is yours') },
    { name: 'Accept and cancel in the same second', play: glad('meena', 'That was quick') },
  ],
  passed: 'The order guards its steps, one rider wins, and nobody waits in a circle.',
  others: [
    {
      name: 'Also right: one lock for the whole kitchen',
      text: 'Simple, and it can never stand still like this. But all orders wait for each other. Fine for one kitchen, too slow for a city.',
    },
  ],
  say: SAY,
  again: {
    title: 'The bike breaks on the way',
    lead: 'The food is on the way, and the rider has a flat tyre.',
    facts: [
      decide(
        'arrow',
        'What is new in the table?',
        [
          ['wait', 'From “on the way” to a new step “needs a rider”'],
          ['back', 'From “on the way” back to “placed”'],
        ],
        'wait',
        'Is the food still uncooked?',
        {
          back: fail(0, 'The kitchen cooks it a second time.', '“Placed” means: cook it. This one is cooked, it only needs a rider.', upset('cook', 'Again?')), // prettier-ignore
        },
      ),
      decide(
        'old',
        'And the first rider?',
        [
          ['off', 'Off this order, but not free until the bike is fine'],
          ['free', 'Free at once'],
        ],
        'off',
        'Who gets the next order, if they count as free?',
        {
          free: fail(1, 'The next dinner went to the broken bike.', 'Free and able to ride are two facts.', upset('ravi', 'I can’t ride!')), // prettier-ignore
        },
      ),
    ],
    waves: [
      { name: 'A second rider comes', play: glad('cook', 'Still warm') },
      { name: 'The next order', play: glad('ravi', 'Thanks for waiting') },
    ],
    passed: 'A new thing in the world is a new step and a new arrow. Nothing old was changed.',
    say: SAY,
  },
};

export const foodDelivery: Level = {
  id: '3.7',
  title: 'Food delivery',
  place: 'kitchen',
  minutes: 55,
  fresh: 'Allowed steps, and two locks',
  steps: [
    {
      type: 'read',
      title: 'Swap seats: today you get code from others',
      text: [
        '“Design food delivery, like Swiggy.” Somebody has started. It works, all tests are green, and once a week everything stands still. No error.',
        'First find out why. Then build your own.',
      ],
      setup: upset('cook', 'It stopped again'),
    },
    {
      type: 'race',
      move: 'Break',
      title: 'Make it stand still',
      lead: 'Cancelling and accepting both need the order and the rider. Each takes one lock after the other. Find an order in which **nobody** can go on.',
      workers: [
        {
          name: 'Cancel',
          lines: ['synchronized (order) {', 'synchronized (rider) {', 'rider.busy = false;\n} }'],
        },
        {
          name: 'Accept',
          lines: ['synchronized (rider) {', 'synchronized (order) {', 'order.rider = rider;\n} }'],
        },
      ],
      shared: { 'Order’s lock': 'open', 'Rider’s lock': 'open' },
      run: locks(['Order’s lock', 'Rider’s lock'], ['Rider’s lock', 'Order’s lock']),
      end: (_, stuck) =>
        stuck
          ? {
              ok: true,
              says: 'Each holds what the other one needs. They will wait until somebody pulls the plug. This is a **deadlock**.',
            }
          : { ok: false, says: 'Both are done. This time it went well, like on most days.' },
      way: [0, 1, 0, 1],
      hint: 'Let each of them take one lock, before anyone takes a second.',
    },
    {
      type: 'race',
      title: 'Now both take the order first',
      lead: 'One small change in “Accept”: the same order of locks as in “Cancel”. Try to make it stand still.',
      workers: [
        {
          name: 'Cancel',
          lines: ['synchronized (order) {', 'synchronized (rider) {', 'rider.busy = false;\n} }'],
        },
        {
          name: 'Accept',
          lines: ['synchronized (order) {', 'synchronized (rider) {', 'order.rider = rider;\n} }'],
        },
      ],
      shared: { 'Order’s lock': 'open', 'Rider’s lock': 'open' },
      run: locks(['Order’s lock', 'Rider’s lock'], ['Order’s lock', 'Rider’s lock']),
      end: () => ({
        ok: true,
        says: 'It can’t happen any more. Whoever has the order gets the rider too, and the other one waits a moment.',
      }),
      way: [0, 1, 0, 0, 1, 1, 1],
      hint: '',
    },
    {
      type: 'follow',
      move: 'Follow',
      stops: [
        {
          title: 'Placed',
          question: 'What may come next?',
          options: [
            { label: 'cooking or cancelled', right: true },
            { label: 'delivered', says: 'Nobody has cooked it.' },
            { label: 'only cooking', says: 'And if she changes her mind after a minute?' },
          ],
        },
        {
          title: 'On the way',
          question: 'And now?',
          options: [
            { label: 'only delivered', right: true },
            { label: 'delivered or cancelled', says: 'The client said: cancel until it leaves the kitchen.' },
            { label: 'back to cooking', says: 'It is on a bike.' },
          ],
          play: leaves,
        },
      ],
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'code',
      title: 'The table of steps',
      lead: 'An `EnumSet` is a small Set for the values of an enum. Each step says what may come next.',
      code: 'Set<Stage> next() {\n  return switch (this) {\n    case PLACED -> EnumSet.of(COOKING, CANCELLED);\n    case COOKING -> [[0]];\n    case ON_THE_WAY -> EnumSet.of(DELIVERED);\n    default -> [[1]];\n  };\n}',
      gaps: [
        {
          options: [
            { code: 'EnumSet.of(DELIVERED)', says: 'It would fly to her. First it is on the way.' },
            { code: 'EnumSet.of(ON_THE_WAY, CANCELLED)', right: true, says: '' },
            { code: 'EnumSet.of(ON_THE_WAY)', says: 'It is still in the kitchen, so she may cancel.' },
          ],
          means: 'It leaves, or it is called off.',
        },
        {
          options: [
            { code: 'null', says: 'Then the next line that asks this set will crash.' },
            { code: 'EnumSet.of(PLACED)', says: 'From “delivered” back to the start?' },
            { code: 'EnumSet.noneOf(Stage.class)', right: true, says: '' },
          ],
          means: 'An empty set: delivered and cancelled are the end.',
        },
      ],
      done: 'All rules in one place, and you can read them aloud.',
    },
    {
      type: 'write',
      title: 'Refuse a wrong step',
      lead: 'In `moveTo(Stage to)`: if `to` isn’t among the next steps of `stage`, give back false. Write the whole line.',
      before: 'synchronized boolean moveTo(Stage to) {',
      after: '  stage = to;\n  return true;\n}',
      indent: '  ',
      accept: [/^if\(!stage\.next\(\)\.contains\(to\)\)(return false;|\{return false;\})$/],
      slips: [
        { test: /^if\(stage\.next\(\)\.contains/, says: 'Turned round: this refuses the good ones. A `!` is missing.' }, // prettier-ignore
        { test: /next\.contains/, says: '`next` is a method, so it needs brackets: `next()`.' },
        { test: /to\.next/, says: 'Ask where you are now, `stage`, and not where you want to go.' },
        { test: /^return/, says: 'Not always. Only `if` it isn’t allowed.' },
        { test: /return false$/, says: 'Nearly. Java wants a `;` at the end.' },
      ],
      hint: 'Ask the set: does it contain `to`? And turn it round with `!`.',
      answer: 'if (!stage.next().contains(to)) return false;',
      means: 'One line guards every step, whoever calls.',
      play: glad('cook', 'No way back', leaves),
    },
    {
      type: 'work',
      title: 'Now yours',
      lead: 'The file starts with the locks the wrong way round. The last test runs it twenty thousand times, so it finds that.',
      file,
      answer,
      word: 'RIDER',
    },
    { type: 'say', move: 'Explain', title: 'The whole answer, aloud', lines: SAY },
  ],
  twin: {
    title: 'A passport request',
    lead: 'It goes from open to checked to printed. Sometimes a photo is bad, and the form goes back to the counter.',
    facts: [
      decide(
        'back',
        'The photo is bad. What does the table need?',
        [
          ['arrow', 'One more arrow: from checked to open'],
          ['any', 'Allow every step, it’s easier'],
          ['new', 'Throw it away and start a new one'],
        ],
        'arrow',
        'Which one step is missing?',
        {
          any: fail(1, 'A passport was printed that nobody had checked.', 'One new arrow was needed, not all of them.', upset('cook', 'Who is this?')), // prettier-ignore
          new: fail(0, 'She waits three weeks more, for a photo.', 'All that was done is lost.', upset('meena', 'From the start?')), // prettier-ignore
        },
        tiny(
          'One road is missing on the map.',
          ['Draw that road', 'Done.'],
          ['Allow driving everywhere', 'Through the houses, too.'],
        ),
      ),
      decide(
        'two',
        'Two desks take the same form at once, and each also needs the stamp.',
        [
          ['same', 'All desks take the form first, then the stamp'],
          ['any', 'Whatever is nearer'],
        ],
        'same',
        'Form in one hand, stamp in the other. Of two people.',
        {
          any: fail(2, 'Both desks wait, all day.', 'One has the form, one has the stamp.', upset('cook', 'After you')), // prettier-ignore
        },
        tiny(
          'Two people, one hammer, one box of nails.',
          ['Both take the hammer first', 'One works, one waits.'],
          ['One takes the hammer, one the nails', 'Nobody works.'],
        ),
      ),
    ],
    waves: [
      { name: 'A bad photo', play: glad('meena', 'New photo, same form') },
      { name: 'Somebody wants to skip the check', play: glad('cook', 'No') },
      { name: 'Two desks, one stamp', play: glad('ravi', 'One after the other') },
    ],
    passed: 'One arrow more, and one order for all locks.',
    say: SAY,
  },
};
