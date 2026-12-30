import answer from '../../../java/answers/3-9.java?raw';
import file from '../../../java/3-9.java?raw';
import type { Design, Level } from '../../engine/types';
import { decide, fail, glad, tiny, upset } from '../plays';

const SAY: Design['say'] = [
  { move: 'Ask', claim: 'Ten minutes: kinds, prices, what may change. Then I write the interface.' },
  { move: 'Follow', claim: 'One car in, one car out. That runs first.' },
  { move: 'Place', claim: 'Spots, open tickets, and a slot for the price.' },
  { move: 'Break', claim: 'A full lot, a truck, a used ticket, a hundred cars at once. One test for each.' },
  {
    move: 'Explain',
    claim: 'I left out floors and payment,',
    reason:
      'because a small program that runs is worth more than a big one that doesn’t. The cost is that I name them now as the next steps.',
  },
];

const design: Design = {
  title: 'Ninety minutes, an empty file',
  lead: 'You know the parking lot. What is new is the clock. These four choices decide more than your classes do.',
  facts: [
    decide(
      'first',
      'What do you build first?',
      [
        ['all', 'All classes, then make it run'],
        ['one', 'One car in and out, and run it'],
        ['price', 'The price, with all its rules'],
      ],
      'one',
      'What is the smallest thing you could show after 30 minutes?',
      {
        all: fail(0, 'Twelve classes, forty red lines, and nothing runs.', 'You find out at the end that the start was wrong.', upset('asha', 'Can I see it?')), // prettier-ignore
        price: fail(0, 'A perfect price, and no car can come in.', 'Start with the walk through the middle. Rules come later.', upset('asha', 'And the gate?')), // prettier-ignore
      },
      tiny(
        'You build a bridge.',
        ['One rope across first', 'You are on the other side.'],
        ['The perfect half', 'It ends over the water.'],
      ),
    ),
    decide(
      'late',
      'After 50 minutes: “At night it costs ₹25.” What did you do about that before?',
      [
        ['asked', 'I asked what may change, and left a slot for the price'],
        ['guess', 'I made slots for everything'],
        ['none', 'I hope that nothing changes'],
      ],
      'asked',
      'There is nearly always a late change. What did the client say about prices?',
      {
        guess: fail(1, 'Nine interfaces, each with one class.', 'You paid for changes that never came. Ask, then leave one slot.', upset('ravi', 'I can’t find anything')), // prettier-ignore
        none: fail(1, 'The night price goes through five old methods.', 'You didn’t ask, so it came as a surprise.', upset('ravi', 'Ten more minutes, please')), // prettier-ignore
      },
      tiny(
        'You pack for a trip.',
        ['“Will it rain?” One umbrella', 'You asked.'],
        ['Skis, boat, tent, in case', 'You can’t carry it.'],
      ),
    ),
    decide(
      'silent',
      'You think for four minutes. The interviewer looks at you.',
      [
        ['quiet', 'I think quietly, and explain at the end'],
        ['aloud', 'I say what I am weighing'],
      ],
      'aloud',
      'What can they give you marks for?',
      {
        quiet: fail(2, 'Four minutes of silence, and a note: “seems stuck”.', 'They can’t see your thoughts. Say: “I could use a list or an array. I take the array, because …”', upset('asha', '…?')), // prettier-ignore
      },
      tiny(
        'The driver takes a strange road.',
        ['“There is a jam, I go round”', 'Fine!'],
        ['Silence', 'You hold on to your bag.'],
      ),
    ),
    decide(
      'end',
      'Five minutes left. The truck doesn’t work yet.',
      [
        ['stop', 'Leave it out, make the rest run, and say it'],
        ['push', 'Quickly write the truck'],
      ],
      'stop',
      'What do they see when the time is over?',
      {
        push: fail(3, 'The time is over, and nothing starts any more.', 'A half truck broke the cars. Keep the last version that ran.', upset('asha', 'A minute ago it worked!')), // prettier-ignore
      },
      tiny(
        'Guests come in five minutes, the cake is raw.',
        ['Serve the soup, and say it', 'A good evening.'],
        ['Open the oven every minute', 'Cold soup and raw cake.'],
      ),
    ),
  ],
  waves: [
    { name: 'After 30 minutes: “Show me”', play: glad('asha', 'In and out. Nice!') },
    { name: 'After 50 minutes: a change', play: glad('ravi', 'One new class') },
    { name: 'You have to think', play: glad('asha', 'I see. Go on') },
    { name: 'The time is over', play: glad('asha', 'It runs, and you know what’s missing') },
  ],
  passed: 'Small and running, one slot where they said it may change, and your thoughts aloud.',
  say: SAY,
  again: {
    title: 'The same clock, a stationery shop',
    lead: 'Keep stock, sell, refuse when there isn’t enough. The late change: “Buy two pens, get one free.”',
    facts: [
      decide(
        'first',
        'What runs after 20 minutes?',
        [
          ['sell', 'Add ten pens, sell two, eight are left'],
          ['offers', 'All kinds of offers'],
        ],
        'sell',
        'The smallest walk through the middle.',
        {
          offers: fail(0, 'Six offers, and no pen to sell.', 'The offer is a rule on top of selling. First sell.', upset('ravi', 'One pen, please')), // prettier-ignore
        },
      ),
      decide(
        'offer',
        'Where does “buy two, get one free” go?',
        [
          ['slot', 'A small class: how many pieces are paid for'],
          ['if', 'An `if (name.equals("pen"))` in sell'],
        ],
        'slot',
        'Next week it is on notebooks.',
        {
          if: fail(1, 'Next week it is notebooks, and `sell` is opened again.', 'A rule that changes is a slot. You know it since level 1.5.', upset('ravi', 'And my notebook?')), // prettier-ignore
        },
      ),
    ],
    waves: [
      { name: 'After 20 minutes', play: glad('ravi', 'Two pens, thanks') },
      { name: 'The late change', play: glad('asha', 'Three for two') },
    ],
    passed: 'Another shop, the same road. Build it in your editor, with a clock at your side.',
    say: SAY,
  },
};

export const fromNothing: Level = {
  id: '3.9',
  title: 'From an empty file',
  place: 'parking',
  minutes: 90,
  fresh: 'No new words. Only you, a file and a clock',
  steps: [
    {
      type: 'read',
      title: 'The machine coding round',
      text: [
        'Many companies do this: an empty file, about 90 minutes, and code that must run at the end. You know every part of it.',
        'A plan that works: **10** minutes to ask, **15** for classes, **50** to write, **10** to test, **5** to show.',
      ],
    },
    {
      type: 'ask',
      move: 'Ask',
      title: 'Your ten minutes',
      lead: 'Four questions. Which answers change your code?',
      pick: 4,
      own: {
        lead: 'First write one of your own.',
        compare: 'Would another answer change your interface? Good.',
      },
      questions: [
        {
          ask: 'Which vehicles, and how much space do they need?',
          answer: 'Bike 1, car 1, truck 3 next to each other.',
          useful: true,
        },
        {
          ask: 'What may change later?',
          answer: 'Prices. They always change.',
          useful: true,
        },
        { ask: 'What does the gate look like?', answer: 'Yellow.', useful: false },
        {
          ask: 'What if it’s full, or a ticket is used twice?',
          answer: 'Say no, clearly.',
          useful: true,
        },
        { ask: 'Can many cars come at once?', answer: 'Yes, two gates.', useful: true },
        { ask: 'Where is the parking lot?', answer: 'In Pune.', useful: false },
      ],
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'code',
      title: 'The one tricky part: three in a row',
      lead: 'Walk along the spots and count how many free ones you have just passed. A taken one starts the count again.',
      code: 'int findRow(int need) {\n  int run = 0;\n  for (int i = 0; i < taken.length; i++) {\n    run = taken[i] ? [[0]] : run + 1;\n    if (run == need) return [[1]];\n  }\n  return -1;\n}',
      gaps: [
        {
          options: [
            { code: 'run', says: 'Then free, taken, free, free counts as three. A truck on top of a car.' },
            { code: '0', right: true, says: '' },
            { code: '-1', says: 'Then the next free one makes 0, and you count one too few.' },
          ],
          means: 'A taken spot breaks the row.',
        },
        {
          options: [
            { code: 'i', says: 'That is the last of the three. Where does the row start?' },
            { code: 'i - need', says: 'Test it: spots 0, 1, 2, so `i` is 2 and need is 3. You get −1.' },
            { code: 'i - need + 1', right: true, says: '' },
          ],
          means: 'With `i` = 2 and three needed, it starts at 0. Always test such a line with small numbers.',
        },
      ],
      done: 'One walk, no matter how long the row is.',
    },
    {
      type: 'work',
      title: 'Set a clock to 90 minutes',
      lead: 'You get one interface, which the tests call. Everything behind it is yours. The tests come in the order in which you should build.',
      file,
      answer,
      word: 'GATEWAY',
    },
    {
      type: 'explain',
      move: 'Explain',
      title: 'The last five minutes: show it',
      lead: 'What runs, what did you leave out, and what would you do next?',
      good: 'Cars, bikes and trucks can enter and leave, a full lot and a used ticket are refused, and a hundred cars at once are safe because enter and exit share one lock. I left out floors and payment. Next I would add a second price rule, because you said that prices change.',
    },
    { type: 'say', title: 'And the way you work, aloud', lines: SAY },
  ],
  twin: {
    title: 'Parking by phone',
    lead: 'The same lot, with a late change: people book a space on the phone. Some never come.',
    facts: [
      decide(
        'never',
        'Somebody books, and never comes.',
        [
          ['end', 'The booking keeps an end time'],
          ['wait', 'The space waits for them'],
        ],
        'end',
        'You had this in the cinema.',
        {
          wait: fail(0, 'An empty lot that says “full”.', 'People book and forget. A hold must end by itself.', upset('asha', 'But it’s empty!')), // prettier-ignore
        },
        tiny(
          'A towel on a chair by the pool.',
          ['Free after an hour', 'Fair.'],
          ['Reserved all day', 'Nobody swims, nobody sits.'],
        ),
      ),
      decide(
        'where',
        'Where does the new part go?',
        [
          ['lot', 'In the lot: a spot is free, held or taken'],
          ['app', 'In the phone app, with its own list'],
        ],
        'lot',
        'The gate and the phone both give away spots.',
        {
          app: fail(1, 'The phone sold a space where a car stands.', 'Two lists of the same spots will disagree. One owner.', upset('ravi', 'I booked this one!')), // prettier-ignore
        },
        tiny(
          'Two people sell seats for one bus.',
          ['From one list', 'Each seat once.'],
          ['Each has a list', 'Two on one seat.'],
        ),
      ),
    ],
    waves: [
      { name: 'Nobody comes', play: glad('asha', 'Free again') },
      { name: 'Gate and phone at once', play: glad('ravi', 'Mine is waiting') },
    ],
    passed: 'You joined two old answers into a new one. That is what interviews are.',
    say: SAY,
  },
};
