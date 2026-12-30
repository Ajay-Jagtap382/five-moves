import type { Design, Level } from '../../engine/types';
import type { Stage } from '../../art/Stage';
import { decide, fail, glad, small, upset } from '../plays';

const tall = (s: Stage) => {
  s.show('tall', 's7');
  s.hide('s4');
};
const two = (s: Stage) => {
  tall(s);
  s.show('l7');
  s.hide('l4');
};
const rush = async (s: Stage) => {
  two(s);
  s.hide('one');
  s.show('crowd');
  await s.wait(600);
};
/** The lift goes to these floors, one after the other. */
const goes =
  (id: string, ...floors: number[]) =>
  async (s: Stage) => {
    for (const f of floors) {
      s.move(id, 0, 0, f * 1.05, 700);
      await s.wait(850);
    }
  };
const bothGo = async (s: Stage) => {
  two(s);
  s.move('c2', 0, 0, 5.25, 900);
  s.move('c4', 0, 0, 5.25, 900);
  await s.wait(1100);
};

const SAY: Design['say'] = [
  { move: 'Ask', claim: 'Seven floors, two lifts, a rush at nine, and the goal is a short total wait. Do the hall buttons say up or down?' }, // prettier-ignore
  { move: 'Follow', claim: 'Someone presses, a lift is chosen, it comes, they choose a floor, they arrive.' },
  { move: 'Place', claim: 'The scheduler chooses a lift,', reason: 'and each lift orders its own stops.' },
  { move: 'Break', claim: 'If a lift dies, the scheduler gives its waiting calls to the other.', reason: 'The people inside need help, not another lift.' }, // prettier-ignore
  {
    move: 'Explain',
    claim: 'Keep one direction, then turn, because it avoids running up and down. The cost is',
    reason: 'that someone just behind the lift waits longer.',
  },
];

const oneLift: Design = {
  title: 'One lift: which stop is next?',
  lead: 'The lift is going up. The buttons in the hall say up or down.',
  facts: [
    decide(
      'next',
      'Who comes first?',
      [
        ['way', 'The nearest one ahead, in the same direction'],
        ['first', 'Whoever pressed first'],
        ['near', 'The nearest one, up or down'],
      ],
      'way',
      'You are going up. Someone below presses. Do you turn around now?',
      {
        first: fail(
          0,
          'It passed floor 3 twice without stopping.',
          'Floor 6 pressed first, then 1, then 5. So it ran up, down, and up again.',
          upset('one', 'Hey! I’m here!', async (s) => {
            tall(s);
            await goes('c2', 5, 0, 4)(s);
          }),
        ),
        near: fail(
          1,
          'Floor 7 waited for ever.',
          'Down here somebody always pressed again, and that was always nearer.',
          upset('one', 'And the people up there?', async (s) => {
            tall(s);
            await goes('c2', 1, 0, 1, 0)(s);
          }),
        ),
      },
      small(
        'The lift is on floor 2, going up. Calls from 5, 1 and 3, in that order.',
        ['3, 5, then 1', '1 + 2 + 4 = 7 floors', 'One way, then back.'],
        ['5, 1, then 3', '3 + 4 + 2 = 9 floors', 'Up, down, and up again.'],
      ),
    ),
    decide(
      'other',
      'Going up, it passes someone who wants to go down. Stop?',
      [
        ['no', 'No, take them on the way back'],
        ['yes', 'Yes, they are waiting'],
      ],
      'no',
      'They get in, and where do they go first?',
      {
        yes: fail(
          2,
          'They wanted down, and rode up to the seventh floor.',
          'And everybody inside had to wait for a stop that helped nobody.',
          upset('one', 'I want down!', tall),
        ),
      },
      small(
        'Your bus goes north. On the way, someone waits for the bus to the south.',
        ['Drive on', '', 'They take you when you come back.'],
        ['Let them in', '', 'They get a tour of the north.'],
      ),
    ),
    decide(
      'top',
      'Nobody wants anything further up. What now?',
      [
        ['turn', 'Turn here, and take those who want down'],
        ['end', 'Go on to the top floor, then turn'],
      ],
      'turn',
      'Is there anybody on the top floor?',
      {
        end: fail(
          1,
          'It went to the seventh floor for nobody.',
          'Each time, all day long.',
          upset('one', 'Where is it going?', async (s) => {
            tall(s);
            await goes('c2', 6)(s);
          }),
        ),
      },
      small(
        'You deliver letters in a street with 100 houses. The last letter is for number 40.',
        ['Turn at 40', '', 'Nobody waits further on.'],
        ['Walk to 100', '', 'Good for your legs.'],
      ),
    ),
  ],
  waves: [
    {
      name: 'Calls from 6, 1 and 5',
      play: glad('one', 'It stops on the way', async (s) => {
        tall(s);
        await goes('c2', 4, 5, 0)(s);
      }),
    },
    {
      name: 'A long quiet afternoon',
      play: glad('one', 'No empty rides', async (s) => {
        tall(s);
        await goes('c2', 3, 0)(s);
      }),
    },
    { name: 'Someone wants down', play: glad('one', 'It takes me on the way back', tall) },
  ],
  passed:
    'Keep one direction while there is something ahead, then turn. Now the building gets its second lift.',
  say: SAY,
};

const twoLifts: Design = {
  title: 'Two lifts: who goes?',
  lead: 'Now the whole building. Three decisions.',
  facts: [
    decide(
      'who',
      'Somebody presses. Which lift comes?',
      [
        ['cost', 'A scheduler picks the one with the lowest cost'],
        ['both', 'Both go, the first one wins'],
        ['bid', 'Each lift says its own cost, the lowest goes'],
        ['split', 'One lift for even floors, one for odd floors'],
      ],
      'cost',
      'Two lifts, one call. How many should move?',
      {
        both: fail(
          0,
          'Both came. One of them for nothing.',
          'Each lift took every call.',
          upset('one', 'Two for me?', bothGo),
        ),
        split: fail(
          1,
          'Forty people want odd floors. One lift stands there, empty.',
          'The rule doesn’t look at who is free.',
          upset('w0', 'And that one?', rush),
        ),
      },
      small(
        'Two taxis. You call from the station.',
        ['The one that is nearer and free', '', 'One drives, one stays ready.'],
        ['Both', '', 'One of them drove for nothing.'],
      ),
      ['bid'],
    ),
    decide(
      'full',
      'Nine o’clock. The first lift is full. What does it cost now?',
      [
        ['more', 'A lot more, so the next call goes to the other'],
        ['same', 'The same, only the distance counts'],
      ],
      'more',
      'It is near, and nobody can get in. Is it still cheap?',
      {
        same: fail(
          1,
          'The full lift stopped, opened, and nobody got in.',
          'It was the nearest. Nobody had told the scheduler that it is full.',
          upset('w0', 'I’ll be late!', rush),
        ),
      },
      small(
        'Two shops sell bread. The near one has none left.',
        ['Go to the other one', '', 'Near is worth nothing when it is empty.'],
        ['Go to the near one', '', 'And come home without bread.'],
      ),
    ),
    decide(
      'dead',
      'A lift stops working. It had two calls to serve.',
      [
        ['back', 'It hands them back, and the scheduler gives them away again'],
        ['keep', 'It keeps them until it is repaired'],
        ['all', 'It hands back the calls and the people inside'],
      ],
      'back',
      'Who tells the second lift about them?',
      {
        keep: fail(
          2,
          'Floor 5 waited all day.',
          'Their call was in the list of a dead lift, and the light at the button was on.',
          upset('one', 'The light is on. Why is nobody coming?', two),
        ),
        all: fail(
          2,
          'The other lift came for people who couldn’t get out.',
          'Those inside can’t change lifts. They need help, and that is another list.',
          upset('one', 'We’re stuck in here!', two),
        ),
      },
      small(
        'A waiter goes home ill, with two orders in the pocket.',
        ['The orders go to another waiter', '', 'The guests don’t notice.'],
        ['They stay in the pocket', '', 'Two tables get nothing.'],
      ),
    ),
  ],
  waves: [
    {
      name: 'One person presses',
      play: glad('one', 'One lift for me', async (s) => {
        two(s);
        await goes('c2', 3, 0)(s);
      }),
    },
    {
      name: 'Forty people at nine',
      play: async (s) => {
        await rush(s);
        s.move('c2', 0, 0, 3.15, 900);
        await s.wait(500);
        s.move('c4', 0, 0, 5.25, 900);
        s.say('w1', 'That one is ours');
        s.pose('crowd', 'happy');
        await s.wait(1300);
      },
    },
    {
      name: 'One lift dies',
      play: glad('one', 'The other one came', async (s) => {
        two(s);
        s.bump('c2');
        await goes('c4', 4)(s);
      }),
    },
  ],
  passed:
    'The scheduler chooses, each lift orders its own stops. This is the hardest problem of stage 2, and you had no parts given.',
  others: [
    {
      name: 'Also right: each lift names its own cost',
      text: 'Then a new kind of lift, say a goods lift, brings its own rule along. That is your Strategy from the parking lot.',
    },
  ],
  say: SAY,
  again: {
    title: 'Two delivery riders',
    lead: 'A list of addresses, two riders. One of them has a cold box.',
    facts: [
      decide(
        'cold',
        'An ice cream has to go out. Who gets it?',
        [
          ['cost', 'The cost has a second part: without a cold box, very high'],
          ['near', 'The nearer one'],
          ['cook', 'A second scheduler, only for cold things'],
        ],
        'cost',
        'The way of choosing is the same. What must it know more?',
        {
          near: fail(
            0,
            'It arrived as milk.',
            'The nearer rider had no cold box.',
            upset('one', 'This is soup'),
          ),
          cook: fail(1, 'Both sent the same rider, at the same time, to two places.', 'Two schedulers, and neither knows what the other has given out.', upset('one', 'He can’t do both')), // prettier-ignore
        },
      ),
      decide(
        'stops',
        'And the order of stops for each rider?',
        [
          ['same', 'Stays with the rider, as in the lift'],
          ['sched', 'The scheduler orders all stops of all riders'],
        ],
        'same',
        'A road is closed. Who knows it first?',
        {
          sched: fail(1, 'The rider stood before a closed road and waited for new orders.', 'One class knew every stop of everybody.', upset('one', 'Where is my food?')), // prettier-ignore
        },
      ),
    ],
    waves: [
      { name: 'Ice cream on a hot day', play: glad('one', 'Still frozen!') },
      { name: 'Two orders, one closed road', play: glad('one', 'Right on time') },
    ],
    passed: 'Another story, the same two jobs: somebody chooses who goes, and each one orders their own way.',
    say: SAY,
  },
};

export const liftSystem: Level = {
  id: '2.10',
  title: 'The lift',
  place: 'lift',
  minutes: 40,
  fresh: 'Everything so far, and no parts are given',
  steps: [
    {
      type: 'read',
      title: 'The lift client is back',
      text: [
        'You asked, now you build. Your notes: **seven floors, two lifts, forty people at nine, the total wait should be short.**',
        'It has two halves. Stop after the first one if you like. The game remembers where you are.',
      ],
      setup: async (s) => {
        await rush(s);
        s.say('w0', 'It’s nine o’clock');
      },
      next: 'First, one lift',
    },
    {
      type: 'pick',
      move: 'Follow',
      title: 'Two kinds of buttons',
      lead: 'One is in the hall, one is inside the lift. What is the difference?',
      options: [
        {
          label: 'In the hall: a floor and up or down. Inside: only a floor',
          right: true,
          says: 'So these are two things: a **call** from outside, and a **ride** for each person inside.',
        },
        {
          label: 'None, both are a floor',
          says: 'Then nobody knows if the one in the hall wants up or down.',
        },
        { label: 'Inside: up or down. In the hall: a floor', says: 'Think of your own lift. What do you press before it comes?' }, // prettier-ignore
      ],
    },
    { type: 'design', move: 'Place', design: oneLift },
    {
      type: 'read',
      title: 'New Java: the record',
      text: [
        '`record Call(int floor, boolean up) {}` is a small class in one line. Two records with the same values count as **equal**.',
        'That is just what we need: five people press “up” on floor 1, and it is one call.',
        'You read a value like a method: `c.floor()`, `c.up()`.',
      ],
    },
    {
      type: 'code',
      title: 'The next stop',
      lead: 'Going one way. `near` is the nearest stop so far, or `null` if there is none yet.',
      code: 'for (Call c : calls) {\n  if (!isAhead(c.floor())) continue;\n  if (c.up() [[0]] goingUp) {\n    if (near == null || closer(c.floor(), near))\n      near = [[1]];\n  }\n}\nif (near == null) goingUp = [[2]];',
      gaps: [
        {
          options: [
            { code: '==', right: true, says: '' },
            { code: '!=', says: 'Then it stops only for those who want the other way.' },
            { code: '=', says: 'One `=` puts something in. To compare, write two.' },
          ],
          means: 'Only those who go our way.',
        },
        {
          options: [
            { code: 'c', says: 'That is the whole call. We want its floor.' },
            { code: 'floor', says: 'That is where the lift is now.' },
            { code: 'c.floor()', right: true, says: '' },
          ],
          means: 'This one is nearer, so it is the best so far.',
        },
        {
          options: [
            { code: 'false', says: 'And when it is going down already? Then it never comes up again.' },
            { code: '!goingUp', right: true, says: '' },
            { code: 'true', says: 'And when it is going up already?' },
          ],
          means: 'Nothing ahead, so it turns, whichever way it was going.',
        },
      ],
      done: 'The whole class also knows its riders, and takes those who want the other way at the turning point. One idea at a time.',
    },
    {
      type: 'read',
      title: 'Half time',
      text: [
        'One lift works. Take a break here, or come back tomorrow. What you slept on stays longer.',
        'Next: two lifts, a rush, and one of them dies.',
      ],
      next: 'Now two lifts',
    },
    { type: 'design', move: 'Break', design: twoLifts },
    {
      type: 'write',
      title: 'The scheduler chooses',
      lead: 'The loop looks at each lift `l`. `best` is the cheapest so far, or `null` at the start. Write the line that keeps the better one.',
      before: 'for (Lift l : lifts) {\n  if (!l.working) continue;',
      after: '}\nif (best != null) best.add(c);',
      indent: '  ',
      accept: [
        /^if\(best==null\|\|l\.costTo\(c\)<=?best\.costTo\(c\)\)\{?best=l;\}?$/,
        /^if\(best==null\|\|best\.costTo\(c\)>=?l\.costTo\(c\)\)\{?best=l;\}?$/,
      ],
      slips: [
        {
          test: /^if\(l\.costTo\(c\)<best\.costTo\(c\)\)/,
          says: 'At the first lift, `best` is still null, and Java stops. Ask for that first.',
        },
        { test: /costTo\(\)/, says: 'The cost to where? Hand in the call: `costTo(c)`.' },
        { test: /l\.costTo\(c\)>best/, says: 'That keeps the most expensive one.' },
        { test: /l=best/, says: 'Turned round. The left side receives.' },
        { test: /best==null&&/, says: 'With `&&` both must be true. One of the two is enough: `||`.' },
        { test: /^best=l;?$/, says: 'Always the last lift? Only if it is better.' },
        { test: /best=l$/, says: 'Nearly. Java wants a `;` at the end.' },
      ],
      hint: '`if (best == null || …) best = l;` On the dots: is the cost of `l` smaller than the cost of `best`?',
      answer: 'if (best == null || l.costTo(c) < best.costTo(c)) best = l;',
      means: 'Dead lifts were left out one line above. Full ones cost more. The rest is distance.',
      play: bothGo,
    },
    {
      type: 'pick',
      title: 'The lift dies. Two lines are left to write',
      lead: 'What does `failed(dead)` do?',
      options: [
        {
          label: 'for each call it hands back: call(c)',
          right: true,
          says: 'The same method as for a pressed button. No new rule, so nothing new can be wrong.',
        },
        {
          label: 'Add its calls to the next lift in the list',
          says: 'And if that one is full or far away? You already have a method that chooses.',
        },
        { label: 'Wait until it is repaired', says: 'That can be Thursday.' },
      ],
    },
    { type: 'say', move: 'Explain', title: 'The whole answer, aloud', lines: SAY },
    {
      type: 'explain',
      title: 'What did you leave out?',
      lead: 'Good candidates say it themselves. Write two things that your lift doesn’t do.',
      good: 'I left out the weight, the doors, and lifts that wait on the busiest floor in the morning. I also run one call after another. When two buttons are pressed at the same instant, call, next and failed need one lock.',
    },
  ],
  twin: {
    title: 'A rider ends the shift at nine',
    lead: 'It is half past eight. A new address comes in, forty minutes away.',
    facts: [
      decide(
        'late',
        'How does the scheduler know that this rider shouldn’t get it?',
        [
          ['cost', 'The cost grows when the way would end after nine'],
          ['out', 'The rider leaves the list at half past eight'],
          ['no', 'It doesn’t, the rider must say no'],
        ],
        'cost',
        'There may still be a short way for them. What would you do?',
        {
          out: fail(1, 'An address next door waited, and the rider stood there.', 'Half an hour of work was thrown away.', upset('one', 'I could have done that!')), // prettier-ignore
          no: fail(0, 'Home at half past nine, and the food was cold.', 'By the time they said no, somebody else could have gone.', upset('one', 'Again!')), // prettier-ignore
        },
        small(
          'A shop closes at eight. It is ten to eight.',
          ['Small things yes, big ones no', '', 'It depends on how long it takes.'],
          ['Nothing more', '', 'Someone only wanted milk.'],
        ),
      ),
      decide(
        'nobody',
        'Nobody is left who could go. Where does the address wait?',
        [
          ['wait', 'In a waiting list of the scheduler'],
          ['any', 'It is given to anybody'],
          ['lost', 'It is refused, without a word'],
        ],
        'wait',
        'Tomorrow at eight somebody starts. What do they find?',
        {
          any: fail(0, 'A rider got it in the last minute, and went home.', 'Now the order is in a pocket at home.', upset('one', 'Where is it?')), // prettier-ignore
          lost: fail(2, 'The customer waited, and nobody knew.', 'If you say no, say it aloud. If you can wait, write it down.', upset('one', 'Hello?')), // prettier-ignore
        },
        small(
          'You have an idea in the shower.',
          ['Write it on a list', '', 'Tomorrow it is still there.'],
          ['Hope to remember', '', 'Gone.'],
        ),
      ),
    ],
    waves: [
      { name: 'Forty minutes away', play: glad('one', 'Somebody else took it') },
      { name: 'One more address, next door', play: glad('one', 'Five minutes. I’ll do it') },
      { name: 'Nobody is on shift', play: glad('one', 'It was the first one in the morning') },
    ],
    passed: 'You only changed the cost. The way of choosing, and the order of stops, stayed as they were.',
    say: SAY,
  },
};
