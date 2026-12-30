import type { Design, Level } from '../../engine/types';
import type { Stage } from '../../art/Stage';
import { decide, fail, glad, small, upset } from '../plays';

const pressed = async (s: Stage) => {
  s.show('on1');
  s.hide('on2');
  await s.wait(500);
  s.bump('clock');
  s.show('on2');
  s.hide('on1');
  await s.wait(500);
};
const both = async (s: Stage) => {
  s.show('on1', 'on2');
  s.bump('clock');
  await s.wait(700);
};
const time = (t: string) => async (s: Stage) => {
  s.text('time', t);
  await s.wait(600);
};
const SAY: Design['say'] = [
  { move: 'Ask', claim: 'Is there a bonus for each move?' },
  { move: 'Follow', claim: 'Think, press, the other thinks.' },
  { move: 'Place', claim: 'One clock owns both times,', reason: 'because only one may run.' },
  { move: 'Break', claim: 'The same player presses twice,', reason: 'and nothing happens.' },
  {
    move: 'Explain',
    claim: 'I save when the turn began and subtract, because counting every second drifts. The cost is',
    reason: 'that every reading needs the time now.',
  },
];

const design: Design = {
  title: 'Four decisions',
  lead: 'Two players, five minutes each. Whoever has moved, presses, and the other one’s time runs.',
  facts: [
    decide(
      'owner',
      'Who keeps the two times?',
      [
        ['one', 'One clock, with two times and one “whose turn”'],
        ['two', 'Two clocks, each with “am I running?”'],
      ],
      'one',
      'Two times, but how many of them may run?',
      {
        two: fail(
          0,
          'Both clocks run.',
          'She pressed twice. Each clock only knew itself, and nobody saw that both said yes.',
          upset('ravi', 'Mine runs, and so does yours!', both),
        ),
      },
      small(
        'Two lamps, and exactly one may be on.',
        ['One switch with two sides', '', 'Both on can’t happen.'],
        ['A switch for each', '', 'Both on, or both off, can happen.'],
      ),
    ),
    decide(
      'count',
      'How does the time go down?',
      [
        ['since', 'Save when the turn began, and subtract when somebody looks'],
        ['tick', 'Take one second away, every second'],
      ],
      'since',
      'A computer is busy now and then. What happens to “every second”?',
      {
        tick: fail(
          1,
          'After an hour, the clock is behind.',
          'Each step came a little late, and all the little bits added up.',
          upset('asha', 'My watch says something else', time('4:58')),
        ),
      },
      small(
        'You want to know how long you slept.',
        ['Remember when you lay down, and subtract', '', 'Two looks at the clock.'],
        ['Count the seconds', '', 'And stay awake for it.'],
      ),
    ),
    decide(
      'bonus',
      'Five seconds more after each move. When?',
      [
        ['press', 'When a player presses, to that player’s own time'],
        ['start', 'All at once at the start, for forty moves'],
        ['both', 'To both, with each press'],
      ],
      'press',
      'Who has earned it, and when?',
      {
        start: fail(2, 'A short game, and 200 seconds too many.', 'Nobody knows at the start how many moves there will be.', upset('ravi', 'That’s not the rule', time('8:20'))), // prettier-ignore
        both: fail(2, 'Waiting makes you richer.', 'The one who only sat there got five seconds too.', upset('asha', 'He did nothing!')), // prettier-ignore
      },
      small(
        'You get a sweet for each page you read.',
        ['After each page, for whoever read it', '', 'That is the rule.'],
        ['A bag at the start', '', 'And you read two pages.'],
      ),
    ),
    decide(
      'over',
      'The time is up, and then he presses.',
      [
        ['late', 'The press doesn’t count, the game is over'],
        ['counts', 'It counts, and he gets his bonus'],
      ],
      'late',
      'What should press() ask before anything else?',
      {
        counts: fail(
          3,
          'He was out of time, and goes on playing.',
          'The bonus lifted him above zero again.',
          upset('asha', 'I had won!', time('0:05')),
        ),
      },
      small(
        'The shop closes at eight. Someone comes at one past.',
        ['Closed', '', 'First look at the time, then serve.'],
        ['Serve, then look', '', 'Then it never closes.'],
      ),
    ),
  ],
  waves: [
    { name: 'Asha presses twice', play: glad('ravi', 'My turn. Once is enough', pressed) },
    { name: 'A game of an hour', play: glad('asha', 'Right to the second', pressed) },
    { name: 'A bonus of five seconds', play: glad('ravi', 'Thank you', time('4:35')) },
    { name: 'The time is up', play: glad('asha', 'Won!', time('0:00')) },
  ],
  passed:
    'One clock, two times, one turn. “Exactly one may run” is now true by how it is built, and not by care.',
  others: [
    {
      name: 'Also right: the bonus is a slot',
      text: 'There are several rules for bonus time. If the client names a second one, make it a slot, like the price of the parking lot.',
    },
  ],
  say: SAY,
  again: {
    title: 'A talk timer on a stage',
    lead: 'Each speaker has ten minutes. There are breaks, and a red light at the end.',
    facts: [
      decide(
        'pause',
        'The microphone breaks. The time stands still for a while. How?',
        [
          ['add', 'Save when the break began, and leave it out when you subtract'],
          ['stop', 'Stop counting seconds'],
        ],
        'add',
        'You never count seconds. So what can you save?',
        {
          // prettier-ignore
          stop: fail(0, 'After the break it was behind again.', 'It counted seconds, so every little delay stayed in it.', upset('asha', 'I had two more!')), // prettier-ignore
        },
      ),
      decide(
        'red',
        'When does the red light go on?',
        [
          ['work', 'Worked out: no time left'],
          ['flag', 'A saved “red” that somebody sets'],
        ],
        'work',
        'Can you work it out from what you have?',
        {
          // prettier-ignore
          flag: fail(1, 'The next speaker started with a red light.', 'Nobody had set it back.', upset('ravi', 'I haven’t said a word!')), // prettier-ignore
        },
      ),
    ],
    waves: [
      { name: 'A break of three minutes', play: glad('asha', 'Still two minutes. Right') },
      { name: 'The next speaker', play: glad('ravi', 'Ten minutes, green') },
    ],
    passed: 'Save moments, work out the rest.',
    say: SAY,
  },
};

export const chessClock: Level = {
  id: '2.12',
  title: 'A chess clock',
  place: 'chess',
  minutes: 25,
  fresh: 'One more you have never seen, and time itself is in it',
  steps: [
    {
      type: 'read',
      title: 'The last question: “Design a chess clock”',
      text: [
        '“Two players, five minutes each. You move, you press, and the other one’s time runs.”',
        'Small, and full of traps. After this one, take your sheet from before stage 1, and do the paper task again.',
      ],
      setup: pressed,
      next: 'Ask first',
    },
    {
      type: 'ask',
      move: 'Ask',
      title: 'Two questions',
      lead: 'Which answers change what you build?',
      pick: 2,
      own: {
        lead: 'First write one of your own.',
        compare: 'Would another answer change a rule or a class? Then it was a good one.',
      },
      questions: [
        { ask: 'Is there a bonus for each move?', answer: 'Yes, five seconds.', useful: true },
        { ask: 'Who is better?', answer: 'Asha.', useful: false },
        {
          ask: 'What if the same player presses twice?',
          answer: 'Then nothing should happen.',
          useful: true,
        },
        { ask: 'Is the board made of wood?', answer: 'Yes.', useful: false },
      ],
    },
    {
      type: 'follow',
      move: 'Follow',
      stops: [
        {
          title: 'Asha thinks',
          question: 'What do you have to save, so that you know her time later?',
          options: [
            { label: 'when her turn began', right: true },
            { label: 'each second that passes', says: 'Sixty notes a minute. Is one enough?' },
            { label: 'nothing', says: 'Then nobody can say how long she took.' },
          ],
        },
        {
          title: 'She presses',
          question: 'Three things happen. Her time gets shorter, she gets a bonus, and?',
          options: [
            { label: 'the turn goes to Ravi', right: true },
            { label: 'Ravi’s time gets shorter', says: 'He was only waiting.' },
          ],
          play: pressed,
        },
      ],
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'code',
      title: 'Press',
      lead: '`leftMs` has two times, for player 0 and player 1. `now` is handed in, so that a test can choose it.',
      code: 'void press(int player, long now) {\n  if (player != turn || [[0]]) return;\n  leftMs[turn] += bonusMs - (now - startedAt);\n  turn = [[1]];\n  startedAt = now;\n}',
      gaps: [
        {
          options: [
            { code: 'isOver(now)', right: true, says: '' },
            { code: '!isOver(now)', says: 'Then it only works when the game is over.' },
            { code: 'bonusMs > 0', says: 'And the player whose time is up?' },
          ],
          means: 'Not your turn, or too late: nothing happens.',
        },
        {
          options: [
            { code: 'turn + 1', says: 'After 1 comes 2, and there is no player 2.' },
            { code: '1 - turn', right: true, says: '' },
            { code: 'player', says: 'That is the one who just pressed.' },
          ],
          means: '0 becomes 1, and 1 becomes 0.',
        },
      ],
      done: 'The order matters: first the old turn is paid for, then the new one begins.',
    },
    {
      type: 'write',
      title: 'How much is left?',
      lead: 'The other player’s time stands still, that part is written. Write the line for the one who is thinking: the saved time, less what has passed since `startedAt`.',
      before: 'long left(int player, long now) {\n  if (player != turn) return leftMs[player];',
      after: '}',
      indent: '  ',
      accept: [
        /^return leftMs\[(player|turn)\]-\(now-startedAt\);$/,
        /^return leftMs\[(player|turn)\]-now\+startedAt;$/,
        /^return leftMs\[(player|turn)\]\+startedAt-now;$/,
      ],
      slips: [
        {
          test: /-now-startedAt/,
          says: 'Without brackets, both are taken away. Put `now - startedAt` in brackets.',
        },
        {
          test: /startedAt-now\)/,
          says: 'That is below zero, so the time would grow. `now` is the bigger one.',
        },
        { test: /leftMs-/, says: 'Whose time? `leftMs[player]`.' },
        { test: /^leftMs/, says: 'Right thought. Give it back with `return`.' },
        { test: /-=/, says: 'Somebody only looks. Looking must not change the time.' },
        { test: /\)$/, says: 'Nearly. Java wants a `;` at the end.' },
      ],
      hint: '`return leftMs[player] - (…);` In the brackets: how long has this turn taken so far?',
      answer: 'return leftMs[player] - (now - startedAt);',
      means: 'Nobody counts seconds. You can look a thousand times, and nothing changes.',
      play: glad('asha', 'Right to the second', time('4:12')),
    },
    {
      type: 'explain',
      move: 'Explain',
      title: 'Your answer, in your words',
      lead: 'Why one class for two times? And why don’t you count seconds? Name the cost.',
      good: 'One clock owns both times, because exactly one may run, and two separate clocks could both run. I save when the turn began and subtract, because counting drifts. The cost is that every reading needs to know the time now, so I hand it in, which also makes it easy to test.',
    },
    { type: 'say', title: 'And the whole answer, aloud', lines: SAY },
  ],
  twin: {
    title: 'A parking meter shows the time left',
    lead: 'You pay for an hour. You may add more. At the end it shows a red light.',
    facts: [
      decide(
        'save',
        'What does the meter save?',
        [
          ['until', 'Until when it is paid'],
          ['left', 'The minutes left, one less each minute'],
        ],
        'until',
        'The meter restarts in the night. Which of the two is still right?',
        {
          left: fail(0, 'It restarted, and gave everybody ten minutes.', 'While it was off, nobody counted.', upset('ravi', 'Lucky me')), // prettier-ignore
        },
        small(
          'A cake must stay in the oven for 40 minutes.',
          ['Note: out at 16:40', '', 'Right whenever you look.'],
          ['Count down from 40', '', 'And if the phone rings?'],
        ),
      ),
      decide(
        'more',
        'It is paid until three. At half past two she pays for one more hour.',
        [
          ['end', 'Until four'],
          ['now', 'Until half past three'],
        ],
        'end',
        'She had half an hour left. What happens to it?',
        {
          now: fail(1, 'She lost half an hour.', 'The new hour began now, and not at the end of the old one.', upset('asha', 'I had paid for that!')), // prettier-ignore
        },
        small(
          'Your ticket is good until Friday. On Wednesday you buy seven more days.',
          ['Until the Friday after', '', 'Nothing is lost.'],
          ['Until next Wednesday', '', 'Two days are gone.'],
        ),
      ),
      decide(
        'late',
        'It ran out at three. At five she pays for one hour.',
        [
          ['six', 'Until six'],
          ['four', 'Until four'],
        ],
        'six',
        'Add to the end, or to now? Which one is later?',
        {
          four: fail(2, 'She paid, and the light stayed red.', 'Four o’clock was already over.', upset('asha', 'I just paid!')), // prettier-ignore
        },
        small(
          'Your ticket ended last month. Today you buy seven days.',
          ['They begin today', '', 'Take the later one: the old end, or now.'],
          ['They begin last month', '', 'They are over already.'],
        ),
      ),
    ],
    waves: [
      { name: 'It restarts in the night', play: glad('ravi', 'Still right') },
      { name: 'She adds an hour early', play: glad('asha', 'Until four') },
      { name: 'She pays after it ran out', play: glad('asha', 'Until six') },
    ],
    passed: 'One moment is saved: paid until. New time starts at that moment or now, whichever is later.',
    say: SAY,
  },
};
