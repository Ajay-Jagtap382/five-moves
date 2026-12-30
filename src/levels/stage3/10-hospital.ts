import answer from '../../../java/answers/3-10.java?raw';
import file from '../../../java/3-10.java?raw';
import type { Design, Level } from '../../engine/types';
import type { Stage } from '../../art/Stage';
import { decide, fail, glad, tiny, upset } from '../plays';

const call = (n: string) => async (s: Stage) => {
  s.text('board', n);
  s.pose('nurse', 'reach');
  await s.wait(700);
  s.pose('nurse', 'wait');
};
const SAY: Design['say'] = [
  { move: 'Ask', claim: 'How many levels of urgency, and who decides? Three, and a nurse decides.' },
  { move: 'Follow', claim: 'Arrive, get a number, wait, be called.' },
  { move: 'Place', claim: 'The token has a number and an urgency. The desk has the line.' },
  {
    move: 'Break',
    claim: 'Somebody gets worse: I take the token out, change it, and put it back,',
    reason: 'because the queue doesn’t sort again by itself.',
  },
  {
    move: 'Explain',
    claim: 'A priority queue with two rules, urgency and then number,',
    reason: 'because that is fair and safe. The cost is that raising someone means a search in the line.',
  },
];

const design: Design = {
  title: 'Who is next?',
  lead: 'Ravi has waited an hour with a cough. Now somebody comes in with chest pain.',
  facts: [
    decide(
      'line',
      'What kind of line is it?',
      [
        ['plain', 'Who came first is first'],
        ['urgent', 'A priority queue: urgency, then number'],
        ['only', 'A priority queue: urgency only'],
        ['three', 'Three plain lines, one for each urgency'],
      ],
      'urgent',
      'What decides first, and what decides when that is equal?',
      {
        plain: fail(0, 'Chest pain waits behind a cough.', 'The number alone can’t decide here.', upset('nurse', 'Let them through!')), // prettier-ignore
        only: fail(1, 'Two emergencies, and the second one was called first.', 'With equal urgency, this queue promises no order. Give it a second rule.', upset('meena', 'I was here before!')), // prettier-ignore
      },
      tiny(
        'Two bags at the airport, both “first class”.',
        ['First class first, then by time', 'Clear for everybody.'],
        ['First class first', 'And between the two? Luck.'],
      ),
      ['three'],
    ),
    decide(
      'worse',
      'Meena gets worse while she waits.',
      [
        ['change', 'Change the urgency on her token'],
        ['again', 'Take her out, change it, put her back'],
        ['new', 'Give her a new number at the end'],
      ],
      'again',
      'When does a priority queue look at the urgency?',
      {
        change: fail(2, 'Her token says “emergency”, and she still waits.', 'The queue finds a place when you add. It doesn’t notice a change later.', upset('meena', 'I feel bad …')), // prettier-ignore
        new: fail(2, 'She got worse, and lost her place.', 'Her number shows how long she has waited. Keep it.', upset('meena', 'I feel bad …')), // prettier-ignore
      },
      tiny(
        'Cards sorted by number. You write a new number on one.',
        ['Take it out and put it in again', 'Sorted.'],
        ['Leave it where it is', 'Now it is wrong, and nobody sees it.'],
      ),
    ),
    decide(
      'number',
      'Two desks give out numbers.',
      [
        ['each', 'Each desk counts by itself'],
        ['one', 'One counter, behind one lock'],
      ],
      'one',
      'The first morning with two counters, remember?',
      {
        each: fail(3, 'Two people with number 4.', 'You know this one from the tea stall.', upset('asha', 'I’m number 4!', call('4'))), // prettier-ignore
      },
      tiny(
        'Two people give out tickets.',
        ['From one roll', 'Every number once.'],
        ['From two rolls', 'Every number twice.'],
      ),
    ),
  ],
  waves: [
    { name: 'Chest pain comes in last', play: glad('nurse', 'You first', call('9')) },
    { name: 'Two emergencies', play: glad('meena', 'In our order', call('10')) },
    { name: 'Somebody gets worse', play: glad('meena', 'Thank you', call('3')) },
    { name: 'Two desks', play: glad('asha', 'My own number') },
  ],
  passed: 'Two rules in the queue, out and in again for a change, and one counter.',
  others: [
    {
      name: 'Also right: one plain line for each urgency, in a Map',
      text: 'You look at the most urgent line first. Faster to raise someone, and a bit more to write.',
    },
  ],
  say: SAY,
  again: {
    title: 'A cough that waits for ever',
    lead: 'All day long new urgent people come. Ravi with his cough has waited for five hours.',
    facts: [
      decide(
        'ever',
        'What do you do for Ravi?',
        [
          ['rise', 'Who waits very long moves up one level'],
          ['wait', 'Nothing, others are worse off'],
        ],
        'rise',
        'Will his turn ever come?',
        {
          wait: fail(0, 'At ten in the night he is still there.', 'In a line with urgency, the last ones can starve. Time must count too.', upset('ravi', 'Still me …')), // prettier-ignore
        },
      ),
      decide(
        'top',
        'May he rise to “emergency”?',
        [
          ['no', 'No, only a nurse can say that'],
          ['yes', 'Yes, after enough hours'],
        ],
        'no',
        'He would stand beside chest pain.',
        {
          yes: fail(1, 'Three coughs before a heart attack.', 'Waiting makes you next. It doesn’t make you ill.', upset('nurse', 'Who did that?')), // prettier-ignore
        },
      ),
    ],
    waves: [
      { name: 'Five hours', play: glad('ravi', 'At last', call('2')) },
      { name: 'Chest pain, and three long waits', play: glad('nurse', 'You first') },
    ],
    passed: 'Nobody starves, and what is dangerous stays first.',
    say: SAY,
  },
};

export const hospital: Level = {
  id: '3.10',
  title: 'A hospital token desk',
  place: 'clinic',
  minutes: 40,
  fresh: 'A question you have never seen, in running code',
  steps: [
    {
      type: 'read',
      title: 'A new question: “Design the token desk of a hospital”',
      text: [
        '“People get a number and wait. But some can’t wait.” Say each move aloud before you tap.',
        'One new tool: a **priority queue**, in Java `PriorityQueue`. It is a line where you say what decides who is next. `add` puts somebody in, `poll` takes out the first.',
      ],
      setup: upset('nurse', 'So many people!'),
      next: 'Ask first',
    },
    {
      type: 'ask',
      move: 'Ask',
      title: 'Three questions',
      lead: 'Which answers change your classes?',
      pick: 3,
      own: { lead: 'First write one of your own.', compare: 'Would another answer change a class? Good.' },
      questions: [
        { ask: 'How many levels of urgency are there?', answer: 'Three.', useful: true },
        { ask: 'Can the urgency change while they wait?', answer: 'Yes. A nurse decides.', useful: true },
        { ask: 'How many doctors have a white coat?', answer: 'All.', useful: false },
        { ask: 'How many desks give out numbers?', answer: 'Two.', useful: true },
        { ask: 'Is there a coffee machine?', answer: 'It’s broken.', useful: false },
      ],
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'code',
      title: 'Two rules in one queue',
      lead: 'Enums are sorted in the order in which you wrote them: EMERGENCY, SOON, NORMAL.',
      code: 'new PriorityQueue<>(\n  Comparator.comparing((Token t) -> [[0]])\n            .thenComparing(t -> [[1]]));',
      gaps: [
        {
          options: [
            { code: 't.urgency', right: true, says: '' },
            { code: 't.number', says: 'Then the first rule is: who came first. Chest pain waits.' },
            { code: 't', says: 'What about the token? The queue can’t compare it as a whole.' },
          ],
          means: 'The most urgent first.',
        },
        {
          options: [
            { code: 't.urgency', says: 'It is equal already, or we wouldn’t ask.' },
            { code: '-t.number', says: 'Then the last one who came is first.' },
            { code: 't.number', right: true, says: '' },
          ],
          means: 'Equal urgency: who came first.',
        },
      ],
      done: '`comparing … thenComparing`: first this, and if equal, that.',
      play: call('4'),
    },
    {
      type: 'write',
      title: 'Somebody gets worse',
      lead: '`waiting.remove(t)` takes the token out, and says true if it was there. Inside the `if`, the urgency is changed. What is still missing?',
      before: 'if (waiting.remove(t)) {\n  t.urgency = u;',
      after: '}',
      indent: '  ',
      accept: [/^waiting\.(add|offer)\(t\);$/],
      slips: [
        { test: /new Token/, says: 'It is the same person, with the same number. Put the same token back.' },
        { test: /add\(\)/, says: 'Add whom? The token is called `t`.' },
        { test: /sort/, says: 'A queue has no sort. It finds the right place when you add.' },
        { test: /^add/, says: 'To what? The line is called `waiting`.' },
        { test: /\)$/, says: 'Nearly. Java wants a `;` at the end.' },
      ],
      hint: 'She is out of the line now. Bring her back in.',
      answer: 'waiting.add(t);',
      means: 'Adding is the moment when the queue looks at the urgency.',
      play: glad('meena', 'Thank you', call('3')),
    },
    {
      type: 'work',
      title: 'And now all of it',
      lead: 'Four tests are red. Then you have finished stage 3, and your code runs.',
      file,
      answer,
      word: 'NURSE',
    },
    {
      type: 'explain',
      move: 'Explain',
      title: 'Now you, without a text to read',
      lead: 'Two or three sentences: which line, which two rules, and what does it cost you?',
      good: 'I use a priority queue that sorts by urgency and then by number, so an emergency comes first and equal cases stay in order. When somebody gets worse I take the token out and add it again, because the queue doesn’t sort by itself. The cost is a search through the line for each change.',
    },
    { type: 'say', title: 'And the whole answer, aloud', lines: SAY },
  ],
  twin: {
    title: 'A repair desk for phones',
    lead: 'Shops that pay for “fast” go first. A customer can buy “fast” while the phone is waiting.',
    facts: [
      decide(
        'rule',
        'Three shops paid for “fast”. Who is first?',
        [
          ['time', 'Fast first, and among them the oldest'],
          ['fast', 'Fast first, that’s all'],
        ],
        'time',
        'Two are equal. Then what?',
        {
          fast: fail(0, 'They all paid, and the newest was first.', 'No second rule, no promised order.', upset('asha', 'I paid on Monday!')), // prettier-ignore
        },
        tiny(
          'Two people of the same height.',
          ['Then by name', 'Always the same order.'],
          ['Any', 'Each photo is different.'],
        ),
      ),
      decide(
        'buy',
        'Asha buys “fast” while her phone waits.',
        [
          ['again', 'Take it out, mark it, put it back'],
          ['mark', 'Mark it where it lies'],
        ],
        'again',
        'When does the queue choose the place?',
        {
          mark: fail(1, 'She paid, and nothing happened.', 'The queue looks only when you add.', upset('asha', 'I paid for fast!')), // prettier-ignore
        },
        tiny(
          'A letter gets a stamp “express”, in the middle of the pile.',
          ['Move it to the express pile', 'Off it goes.'],
          ['Leave it there', 'A nice stamp.'],
        ),
      ),
    ],
    waves: [
      { name: 'Three fast ones', play: glad('meena', 'In our order') },
      { name: 'She buys “fast”', play: glad('asha', 'That was fast') },
    ],
    passed: 'A second rule for ties, and out and in for each change.',
    say: SAY,
  },
};
