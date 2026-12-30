import type { Design, Level, Placed, Play } from '../../engine/types';
import { decide, fail, glad, tiny, upset } from '../plays';

const SAY: Design['say'] = [
  { move: 'Ask', claim: 'What does “it works” mean for a buyer? The page is quick, and the order goes through.' }, // prettier-ignore
  { move: 'Place', claim: 'So I watch errors, slowness, and orders each minute.' },
  { move: 'Break', claim: 'Forty alerts a day teach people to ignore them.' },
  {
    move: 'Explain',
    claim: 'Alerts only on what buyers feel,',
    reason: 'because a busy server may be fine. The cost is that some causes are found a little later.',
  },
];
const LINES: Record<string, string> = {
  cpu: 'l-cpu',
  any: 'l-any',
  part: 'l-err',
  week: 'l-week',
  zero: 'l-zero',
};
const lines =
  (on: string[]): Play =>
  (s) => {
    s.hide('l-cpu', 'l-any', 'l-err', 'l-week', 'l-zero');
    s.show(...on);
  };
const badHour: Play = async (s) => {
  s.show('badhour');
  await s.wait(900);
};
const rings =
  (times: number): Play =>
  async (s) => {
    for (let i = 0; i < times; i++) {
      s.show('bell');
      s.bump('ravi');
      await s.wait(260);
      s.hide('bell');
      await s.wait(160);
    }
    s.show('bell');
  };
const watched = (design: Omit<Design, 'picture'>, ids: (p: Placed) => string[]): Design => ({
  ...design,
  picture: (p) => lines(ids(p).filter(Boolean)),
});

const design = watched(
  {
    title: 'When may the phone ring at night?',
    lead: 'Look at the three curves of one day. At eight in the evening nobody could pay. At most 3 alerts a day, and you must know within 10 minutes.',
    facts: [
      decide(
        'line',
        'When does it ring?',
        [
          ['cpu', 'The processor is above 80%'],
          ['any', 'There is any error at all'],
          ['part', 'More than 2 in 100 requests fail, for five minutes'],
          ['week', 'Far fewer orders than at the same hour last week'],
        ],
        'part',
        'Which of the curves shows the bad hour? And how often does the line get crossed on a normal day?',
        {
          cpu: fail(0, 'It rang 40 times, and not once because of the bad hour.', 'The servers were fine, only bored. Nobody could pay, and the processor didn’t mind.', upset('ravi', 'Again?', rings(3))), // prettier-ignore
          any: fail(0, 'It rang 40 times. At eight in the evening Ravi had switched his phone off.', 'With enough people there is always one error somewhere. An alarm that always rings is no alarm.', upset('ravi', 'Again?', rings(3))), // prettier-ignore
        },
        tiny(
          'A smoke alarm in the kitchen.',
          ['It rings when there is a lot of smoke for a while', 'You run.'],
          ['It rings at each slice of toast', 'You take the battery out.'],
        ),
        ['week'],
      ),
      decide(
        'slow',
        'How do you watch how slow it is?',
        [
          ['mean', 'The average time of all pages'],
          ['p99', 'The time of the slowest 1 in 100'],
        ],
        'p99',
        '99 pages take 0.1 seconds, one takes 10. What is the average?',
        {
          mean: fail(1, 'The average said 0.2 seconds, all is well. Each hour 500 people waited ten.', 'An average hides the few who suffer. The slowest 1 in 100 shows them. It’s called **p99**.', upset('asha', 'I waited ten seconds!')), // prettier-ignore
        },
        tiny(
          'Nine people have a dry seat, one sits in the rain.',
          ['Look at the wettest seat', 'You see the hole in the roof.'],
          ['On average it’s nearly dry', 'Tell him that.'],
        ),
      ),
    ],
    waves: [
      { name: 'One whole day', play: glad('ravi', 'It rang once', async (s) => { await badHour(s); await rings(1)(s); }) }, // prettier-ignore
      { name: '1 in 100 waits ten seconds', play: glad('asha', 'You noticed me. Thanks') },
    ],
    passed: 'One alert, five minutes after nobody could pay. Ravi sleeps, and when it rings he runs.',
    others: [
      {
        name: 'Also right: orders against last week',
        text: 'It finds what no error shows: a button that is hidden, or a wrong price. It takes about ten minutes. The best teams watch both.',
      },
    ],
    say: SAY,
    again: watched(
      {
        title: 'Four in the night',
        lead: 'The alarm: “no order for ten minutes”. It rings each night at four.',
        facts: [
          decide(
            'night',
            'What do you do?',
            [
              ['week', 'Compare with the same hour last week'],
              ['off', 'Switch the alarm off at night'],
              ['keep', 'Leave it. Better too often than never'],
            ],
            'week',
            'Is zero orders at four in the night strange?',
            {
              off: fail(0, 'The shop broke at one, and nobody knew it until nine.', 'You closed your eyes for the time when nobody looks anyway.', upset('ravi', 'Eight hours?!')), // prettier-ignore
              keep: fail(0, 'After a week Ravi slept through it. On day nine it was real.', 'Each false alarm costs a bit of trust.', upset('ravi', 'I thought …', rings(3))), // prettier-ignore
            },
          ),
        ],
        waves: [{ name: 'A quiet night', play: glad('ravi', 'Zzz') }],
        passed: 'Normal depends on the hour. So compare with a time that was like this one.',
        say: SAY,
      },
      (p) => [p.night === 'week' ? 'l-week' : 'l-zero'],
    ),
  },
  (p) => [LINES[p.line ?? '']],
);

export const isItHealthy: Level = {
  id: '5.11',
  title: 'Is it healthy?',
  place: 'watch',
  minutes: 25,
  fresh: 'What to watch, and when to ring',
  steps: [
    {
      type: 'read',
      title: 'The shop was down for an hour. A customer told you',
      text: [
        'All servers were on, and all lights were green. Only paying didn’t work. Nobody in the company knew.',
        'A number that you write down each minute is a **metric**. If it crosses a line, somebody’s phone rings: an **alert**.',
      ],
      setup: async (s) => {
        await badHour(s);
        await upset('asha', 'I couldn’t pay for an hour!')(s);
      },
      next: 'What to watch?',
    },
    {
      type: 'ask',
      move: 'Ask',
      title: 'Choose three numbers',
      lead: 'You may put three curves on the big screen. Which show that a **buyer** is unhappy?',
      pick: 3,
      questions: [
        { ask: 'How many requests fail?', answer: 'The buyer sees “something went wrong”.', useful: true },
        { ask: 'How warm is the server?', answer: '41 degrees. And is the shop open?', useful: false },
        { ask: 'How slow are the slowest pages?', answer: 'The buyer waits, and leaves.', useful: true },
        { ask: 'How many orders come each minute?', answer: 'If this falls, something is wrong, even if nothing else shows it.', useful: true }, // prettier-ignore
        { ask: 'How many lines of code are there?', answer: '48,213. Good to know?', useful: false },
      ],
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'sum',
      title: 'What is an error budget?',
      lead: 'You promise: “In a month of 30 days, we are down for at most 1 in 1,000 minutes.”',
      sums: [
        {
          ask: 'How many minutes has a month? 30 × 24 × 60',
          unit: 'minutes',
          answer: 43200,
          near: 0.02,
          low: '30 days, 24 hours, 60 minutes: multiply all.',
          high: '30 days, 24 hours, 60 minutes: multiply all.',
          means: '43,200. A month is longer than it feels.',
        },
        {
          ask: 'So how many minutes may you be down?',
          unit: 'minutes',
          answer: 43.2,
          near: 0.05,
          low: '43,200 divided by 1,000.',
          high: '43,200 divided by 1,000.',
          means:
            'About 43. That is what people mean by “three nines”, 99.9%. One bad evening uses up more than the whole month.',
        },
      ],
    },
    {
      type: 'explain',
      move: 'Break',
      title: '“The average is fine, p99 is bad. Where do you look?”',
      lead: 'One page in a hundred is slow. You have a dozen parts. How do you find the guilty one?',
      good: 'Each request gets one number at the door, and each part writes down when it got it and when it was done. Then I take a few slow requests and follow them from box to box. Often it is one part with a big user, a missing index, or somebody who waits for a lock.',
    },
    { type: 'say', title: 'And the whole answer, aloud', lines: SAY },
  ],
  twin: watched(
    {
      title: 'Three numbers for a school canteen',
      lead: 'The head of the school wants to know each day if the canteen works well.',
      facts: [
        decide(
          'what',
          'What do you count?',
          [
            ['felt', 'How long pupils wait, how many get no meal, how much is thrown away'],
            ['busy', 'How hot the stove is, how many pots are used, how many cooks are there'],
          ],
          'felt',
          'Who should be happy here?',
          {
            busy: fail(0, 'The stove was perfect. 60 children went home hungry.', 'You measured the kitchen, not the lunch.', upset('asha', 'I’m hungry')), // prettier-ignore
          },
          tiny(
            'Is it a good bus line?',
            ['Does the bus come on time?', 'That is what people feel.'],
            ['Is the engine clean?', 'It stands in the garage.'],
          ),
        ),
        decide(
          'when',
          'When do you call the head of the school?',
          [
            ['many', 'If more than 20 children get nothing'],
            ['each', 'Each time a child is unhappy'],
          ],
          'many',
          'How often does the phone ring then?',
          {
            each: fail(1, 'After 30 calls on Monday, the phone was off on Tuesday, when the kitchen burned.', 'Ring only for what somebody would get up for.', upset('ravi', 'What is it now?', rings(3))), // prettier-ignore
          },
          tiny(
            'A baby phone.',
            ['It wakes you when the baby cries', 'Good.'],
            ['It wakes you when the baby breathes', 'All night.'],
          ),
        ),
      ],
      waves: [
        { name: 'A normal day', play: glad('asha', 'Rice again. Good') },
        { name: 'A bad day', play: glad('ravi', 'It rang once. I came', rings(1)) },
      ],
      passed: 'Watch what people feel, and ring only for what somebody gets up for.',
      say: SAY,
    },
    () => [],
  ),
};
