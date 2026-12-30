import answer from '../../../java/answers/3-8.java?raw';
import file from '../../../java/3-8.java?raw';
import type { Design, Level } from '../../engine/types';
import type { Stage } from '../../art/Stage';
import { decide, fail, glad, tiny, upset } from '../plays';

const coins = ['c3', 'c2', 'c1', 'c0'];
const storm = async (s: Stage) => {
  for (const c of coins) {
    s.bump('bot');
    s.hide(c);
    await s.wait(180);
  }
  await s.wait(300);
};
const refill = async (s: Stage) => {
  s.hide(...coins);
  await s.wait(300);
  for (const c of [...coins].reverse()) {
    s.show(c);
    await s.wait(220);
  }
};
const stopped = async (s: Stage) => {
  await storm(s);
  s.move('bot', 0, 0.5, 0, 300);
  await s.wait(400);
};
const SAY: Design['say'] = [
  { move: 'Ask', claim: 'A limit for each user, and are short bursts fine? Yes.' },
  {
    move: 'Follow',
    claim: 'A request comes, the bucket refills for the time that passed, one token is taken.',
  },
  { move: 'Place', claim: 'One bucket for each user: tokens, and when it was last seen.' },
  {
    move: 'Break',
    claim: 'Two requests in one instant: refill and take must be one step. A million quiet users: I drop old buckets.', // prettier-ignore
  },
  {
    move: 'Explain',
    claim: 'A bucket,',
    reason:
      'because real people send small bursts. The cost is two numbers for every user. On many servers the count must be shared.',
  },
];

const design: Design = {
  title: 'Keep the bot out, and Asha in',
  lead: 'Ten requests a minute are fine. Asha opens a page and sends five at once. The bot sends a thousand.',
  facts: [
    decide(
      'whose',
      'Whose limit is it?',
      [
        ['all', 'One limit for everybody together'],
        ['user', 'One for each user'],
      ],
      'user',
      'The bot uses it up. Who is stopped now?',
      {
        all: fail(0, 'The bot took it all, and Asha can’t get in.', 'One bucket for all lets the loudest one win.', upset('asha', 'I sent one!', storm)), // prettier-ignore
      },
      tiny(
        'Free samples, one each.',
        ['Count for each person', 'Everybody gets one.'],
        ['Fifty for all', 'The first one takes fifty.'],
      ),
    ),
    decide(
      'how',
      'How do you count?',
      [
        ['minute', 'A count that starts again each full minute'],
        ['bucket', 'A bucket of ten, that refills bit by bit'],
        ['wait', 'One request each six seconds, no more'],
        ['times', 'The times of the last ten requests'],
      ],
      'bucket',
      'Ten at 10:00:59, and ten more at 10:01:00. Is that fine?',
      {
        minute: fail(1, 'Twenty requests in two seconds.', 'Ten at the end of one minute, ten at the start of the next. The bot knows your clock.', upset('ravi', 'It’s through again!', storm)), // prettier-ignore
        wait: fail(2, 'Asha’s page needs half a minute.', 'Real people send small bursts. A bucket lets them.', upset('asha', 'Still loading …')), // prettier-ignore
      },
      tiny(
        'Pocket money.',
        ['A bit each day, up to a limit', 'You can save for a small treat.'],
        ['All on the 1st, the rest is lost', 'On the 31st and the 1st you spend double.'],
      ),
      ['times'],
    ),
    decide(
      'step',
      'Two of the bot’s requests read the bucket at the same moment. One token is left.',
      [
        ['map', 'A ConcurrentHashMap, with `get` and then `put`'],
        ['compute', 'Refill and take inside one `compute`'],
      ],
      'compute',
      'Which two steps must be one?',
      {
        map: fail(3, 'One token, two requests let in.', 'The map is safe for threads, each call by itself. But between your `get` and your `put` somebody else can come.', upset('ravi', 'I counted one!', storm)), // prettier-ignore
      },
      tiny(
        'The last ticket in a box. Two people.',
        ['Look and take in one go', 'One has it.'],
        ['Look. Then take', 'You know how that ends.'],
      ),
    ),
    decide(
      'quiet',
      'A million users came once and never again.',
      [
        ['keep', 'Keep their buckets, they may come back'],
        ['drop', 'Drop a bucket that nobody used for an hour'],
      ],
      'drop',
      'After an hour a bucket is full. How does it differ from a new one?',
      {
        keep: fail(4, 'The memory is full, and the gate falls down.', 'A full bucket says nothing. Drop it, and make a new one when they come.', upset('ravi', 'It’s all buckets!')), // prettier-ignore
      },
      tiny(
        'Coat tags of guests who left.',
        ['Throw them away', 'New guests get new ones.'],
        ['Keep them all', 'After a year you need a bigger house.'],
      ),
    ),
  ],
  waves: [
    { name: 'A bot sends a thousand', play: glad('asha', 'I’m in', stopped) },
    { name: 'The turn of the minute', play: glad('ravi', 'Not with me', stopped) },
    { name: 'Asha opens a page', play: glad('asha', 'All five, at once', refill) },
    { name: 'Two at the last token', play: glad('ravi', 'One in, one out') },
    { name: 'A million quiet users', play: glad('ravi', 'Plenty of room') },
  ],
  passed: 'Each user has a bucket, it refills with time, and taking is one step.',
  others: [
    {
      name: 'Also right: the times of the last ten',
      text: 'Is the oldest of the ten less than a minute ago? Then no. This is exact: never more than ten in any 60 seconds. It costs ten numbers for each user, and a bucket only two.',
    },
  ],
  say: SAY,
  again: {
    title: 'The client is strict',
    lead: '“Never more than ten in any 60 seconds. Not eleven. It is about money.”',
    facts: [
      decide(
        'strict',
        'Is the bucket still right?',
        [
          ['no', 'No. I keep the times of the last ten'],
          ['yes', 'Yes, it holds only ten'],
        ],
        'no',
        'A full bucket is emptied. Then it refills for a minute, and all of that is used too.',
        {
          yes: fail(0, 'Nearly twenty in one minute.', 'Ten from the full bucket, and what refills in that minute.', upset('ravi', 'You said ten!', storm)), // prettier-ignore
        },
      ),
      decide(
        'cost',
        'What do you tell the client about the price of it?',
        [
          ['ten', 'Ten numbers for each user in place of two'],
          ['free', 'Nothing, it’s the same'],
        ],
        'ten',
        'What do you store now?',
        {
          free: fail(1, 'The bill for memory is five times higher.', 'Every choice costs something. Say it first.', upset('ravi', 'Why did nobody tell me?')), // prettier-ignore
        },
      ),
    ],
    waves: [
      { name: 'Twenty in a minute', play: glad('ravi', 'Ten. Not eleven', stopped) },
      { name: 'The bill comes', play: glad('ravi', 'As you said') },
    ],
    passed: 'The rule decides the tool. Ask which rule they really need.',
    say: SAY,
  },
};
const two = (n: string) => ({
  name: n,
  lines: ['double have =\n  bucket.tokens;', 'if (have < 1)\n  return false;', 'bucket.tokens =\n  have - 1;\nreturn true;'], // prettier-ignore
});

export const rateLimiter: Level = {
  id: '3.8',
  title: 'Rate limiter',
  place: 'gate',
  minutes: 45,
  fresh: 'A bucket that refills with time',
  steps: [
    {
      type: 'read',
      title: 'A new question: “Design a rate limiter”',
      text: [
        '“Our website gets a thousand requests a second from one bot. Real people can’t get in.” A **rate limiter** stands at the gate and says: enough for now.',
        'This question comes in LLD rounds and in HLD rounds. Today inside one program, in stage 6 for many servers.',
      ],
      setup: storm,
    },
    {
      type: 'follow',
      move: 'Follow',
      stops: [
        {
          title: 'A bucket holds 10, and 1 comes back each second',
          question: 'Asha used all 10. She comes again after 3 seconds. How many may she send?',
          options: [
            { label: '3', right: true },
            { label: '10', says: 'It refills slowly, one each second.' },
            { label: '0', says: 'Three seconds have passed. Something came back.' },
          ],
        },
        {
          title: 'She comes back after an hour',
          question: 'How many now?',
          options: [
            { label: '10', right: true },
            { label: '3600', says: 'The bucket is full at 10. The rest runs over.' },
            { label: '3', says: 'That was after three seconds.' },
          ],
          play: refill,
        },
      ],
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'race',
      move: 'Break',
      title: 'Be the bot',
      lead: 'One token is left. Get **two** requests through.',
      workers: [two('Request 1'), two('Request 2')],
      shared: { Tokens: 1, '1 has read': '–', '2 has read': '–', 'Let in': 0 },
      run: (w, line, now) => {
        const mine = `${w + 1} has read`;
        if (line === 0) return { now: { ...now, [mine]: now.Tokens } };
        if (line === 1) return { now, skip: Number(now[mine]) < 1 };
        return { now: { ...now, Tokens: Number(now[mine]) - 1, 'Let in': Number(now['Let in']) + 1 } };
      },
      end: (now) =>
        now['Let in'] === 2
          ? { ok: true, says: 'Two got in with one token. Both had read the same number.' }
          : { ok: false, says: 'Only one got in. Good for the gate, bad for the bot. Try again.' },
      way: [0, 1, 0, 1, 0, 1],
      hint: 'Let both read before anyone writes.',
    },
    {
      type: 'read',
      title: '`compute`: one step for one key',
      text: [
        'A `ConcurrentHashMap` is a Map that many threads may use. Its method `compute` takes a key and a small function. The function gets the old value and gives back the new one. For this key, nobody else can come between.',
        'Other users don’t wait, because each has a key of their own. It is like one lock for each show.',
      ],
      code: 'buckets.compute(user, (u, b) -> {\n  // b is the old bucket, or null\n  // … refill, take one …\n  return new Bucket(have, now);\n});',
    },
    {
      type: 'code',
      title: 'Refill for the time that passed',
      lead: '`b.at` is when this bucket was last looked at, in milliseconds.',
      code: 'double back = Math.max(0, now - b.at) / 1000.0 * perSecond;\ndouble have = [[0]];\nboolean ok = [[1]];\nreturn new Bucket(ok ? have - 1 : have, now);',
      gaps: [
        {
          options: [
            { code: 'b.tokens + back', says: 'After an hour she has 3600. The bucket needs a rim.' },
            { code: 'Math.min(size, b.tokens + back)', right: true, says: '' },
            { code: 'size', says: 'Then it is always full, and nobody is ever stopped.' },
          ],
          means: 'What was there and what came back, but never more than fits in.',
        },
        {
          options: [
            { code: 'have >= 1', right: true, says: '' },
            { code: 'have > 0', says: 'With 0.2 of a token? You need a whole one.' },
            { code: 'have == 1', says: 'And with 7?' },
          ],
          means: 'One whole token for one request.',
        },
      ],
      done: 'No job fills the buckets. The time that passed is worked out when somebody comes, like the end of a hold.',
      play: refill,
    },
    {
      type: 'work',
      title: 'Build the gate',
      lead: 'Write `allow`. The last test sends eight threads at once, and exactly ten may pass.',
      file,
      answer,
      word: 'BUCKET',
    },
    { type: 'say', move: 'Explain', title: 'The whole answer, aloud', lines: SAY },
  ],
  twin: {
    title: 'A small shop lets ten people in',
    lead: 'One person leaves, one may enter. Now a family of four stands at the door, and two places are free.',
    facts: [
      decide(
        'family',
        'What happens to the family?',
        [
          ['wait', 'They wait until four are free'],
          ['two', 'Two go in, two stand outside'],
        ],
        'wait',
        'Four tokens for one wish.',
        {
          two: fail(0, 'The mother is inside, and the child is on the street.', 'One wish that needs four takes four at once, or none.', upset('asha', 'Where is my son?')), // prettier-ignore
        },
        tiny(
          'Two seats together, one is free.',
          ['Both or none', 'You know this.'],
          ['One now', 'And the other one?'],
        ),
      ),
      decide(
        'line',
        'Single people keep coming, and slip in. The family waits for an hour.',
        [
          ['turn', 'The next place is kept for who came first'],
          ['luck', 'Whoever fits goes in'],
        ],
        'turn',
        'Will there ever be four free places at once?',
        {
          luck: fail(1, 'The family never got in.', 'Small wishes always fit, and the big one waits for ever. That is called starving.', upset('asha', 'We were first!')), // prettier-ignore
        },
        tiny(
          'A bus lets people in at the back and the front.',
          ['By turn', 'All get in, one day.'],
          ['By elbows', 'Guess who stays outside.'],
        ),
      ),
    ],
    waves: [
      { name: 'Four want in, two are free', play: glad('asha', 'We stay together') },
      { name: 'Many single people come', play: glad('asha', 'Our turn!') },
    ],
    passed: 'All or nothing, and by turn, so that nobody waits for ever.',
    say: SAY,
  },
};
