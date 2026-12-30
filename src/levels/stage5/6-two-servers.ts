import type { Design, Level, Shared } from '../../engine/types';
import { decide, fail, glad, tiny, upset } from '../plays';
import { inTurn, onMap, phones, scene, trip } from './map';

const SAY: Design['say'] = [
  { move: 'Break', claim: 'A lock in one server is unknown to the other, so both sell seat 14.' },
  { move: 'Place', claim: 'Both share the database, so the database decides.' },
  { move: 'Follow', claim: 'I ask it to change the seat only if it is free or its hold has ended. It tells me if one row changed.' }, // prettier-ignore
  {
    move: 'Explain',
    claim: 'One conditional update,',
    reason:
      'because looking and changing can’t be split. The cost is that the loser must choose another seat.',
  },
];
const TWO = { servers: 2 };
const both = inTurn(trip('lb', 's1', 'db'), trip('lb', 's2', 'db'), phones('Seat 14'));

const design = onMap(
  {
    title: 'A hundred people tap on seat 14',
    lead: 'Two servers, one database. Exactly one person may get it. A hold lasts five minutes.',
    setup: phones('Seat 14?'),
    facts: [
      decide(
        'who',
        'Who makes sure that only one gets it?',
        [
          ['lock', 'A lock in each server, as in 3.5'],
          ['read', 'The server reads the seat: free? Then it writes “held”'],
          ['update', 'The database: “set it to held, only if it is free”'],
          ['row', 'One row for each show and seat, and the table allows it only once'],
        ],
        'update',
        'Each server has a lock. How many locks guard seat 14?',
        {
          lock: fail(0, 'Two people sit on seat 14.', 'One came through server 1, one through server 2. Each lock let one in.', upset('ravi', 'That is my seat!', both)), // prettier-ignore
          read: fail(0, 'Eleven people got seat 14.', 'All read “free” before the first one wrote. Between reading and writing there is time for a crowd.', upset('ravi', 'That is my seat!', both)), // prettier-ignore
        },
        tiny(
          'Two doors to one room with one bed.',
          ['One book at the bed: who writes first, sleeps', 'One place decides.'],
          ['A guard at each door, who lets one in', 'Two guests, one bed.'],
        ),
        ['row'],
      ),
      decide(
        'ended',
        'She holds seat 14 and goes to sleep. After five minutes?',
        [
          ['cond', 'The condition says: free, or held and its end has passed'],
          ['never', 'It stays held until somebody clears it'],
        ],
        'cond',
        'You solved it in 3.6, with a time in the hold.',
        {
          never: fail(1, 'The film begins, and forty seats are empty.', 'Forty people opened the page and never paid. A hold needs an end, and each question looks at the clock.', upset('ravi', 'But it’s empty!')), // prettier-ignore
        },
        tiny(
          'A book is put aside for a customer.',
          ['With a note: until Friday', 'On Saturday it’s for sale again.'],
          ['Without a date', 'It’s still there in ten years.'],
        ),
      ),
      decide(
        'zero',
        'The database says: “0 rows changed.” What do you tell her?',
        [
          ['taken', '“Somebody was faster. Here are seats next to it”'],
          ['ok', 'Nothing. The update ran without an error'],
        ],
        'taken',
        'No error. But did anything change?',
        {
          ok: fail(2, 'She stands at the cinema with a ticket for nobody’s seat.', '“No error” isn’t “it worked”. Always look at how many rows changed.', upset('asha', 'But it said OK!')), // prettier-ignore
        },
        tiny(
          'You ask in a shop: “Give me the last one, if it’s there.”',
          ['Look in your hand', 'Empty, so somebody was faster.'],
          ['Nobody shouted, so you have it', 'Do you?'],
        ),
      ),
    ],
    waves: [
      { name: 'A hundred taps, two servers', play: glad('asha', 'It’s mine', both) },
      { name: 'She falls asleep', play: glad('ravi', 'Free again. Thanks') },
      { name: 'The 99 others', play: glad('ravi', 'Seat 15 is fine too', phones('Seat 14', 'Seat 15')) },
    ],
    passed: 'One winner, whatever server they came to. The check and the change are one step, in one place.',
    others: [
      {
        name: 'Also right: a row that can exist only once',
        text: '“Show 9, seat 14” may stand in the table once. The second one is refused. Holds that have ended must be deleted first, or they block the seat.',
      },
    ],
    say: SAY,
    again: onMap(
      {
        title: 'Two seats together, or none',
        lead: 'A couple wants seats 14 and 15. One seat alone is no use to them.',
        facts: [
          decide(
            'both',
            'How do you hold both?',
            [
              ['one', 'Hold 14. If that works, hold 15'],
              ['tx', 'Both updates in one transaction. If one changes no row, roll back'],
            ],
            'tx',
            '14 worked. 15 is gone. And now?',
            {
              one: fail(0, 'They hold 14 and don’t want it. Another couple holds 15 and doesn’t want it.', 'All or nothing, as in 4.9. The two ideas fit together.', upset('asha', 'Just one?')), // prettier-ignore
            },
          ),
        ],
        waves: [{ name: '15 is gone', play: glad('asha', 'Then 16 and 17') }],
        passed: 'A transaction around conditional updates. With these two you can sell nearly anything.',
        say: SAY,
      },
      () => TWO,
    ),
  },
  () => TWO,
);

const NAMES = ['Server 1', 'Server 2'];
const won = (now: Shared, w: number): Shared => ({
  ...now,
  Tickets: now.Tickets === 'none' ? NAMES[w] : `${now.Tickets} and ${NAMES[w]}`,
});

export const twoServers: Level = {
  id: '5.6',
  title: 'Two servers, one seat',
  place: 'net2',
  minutes: 35,
  fresh: 'A conditional update: the database says yes once',
  steps: [
    {
      type: 'read',
      title: 'Your lock from 3.5 doesn’t help any more',
      text: [
        'In stage 3 you put a lock around “look and sell”. It worked, and it still does, inside one program.',
        'Now the cinema has two servers, so there are two programs, and each has a lock of its own. Seat 14 is in the database, and both can reach it.',
      ],
      setup: scene(TWO, upset('ravi', 'My seat!', both)),
      next: 'Try to break it',
    },
    {
      type: 'race',
      move: 'Break',
      title: 'Each server has its own lock',
      lead: 'Find an order in which **both** servers sell seat 14.',
      workers: NAMES.map((name) => ({
        name,
        lines: ['lock my own door', 'read seat 14: free?', 'write: sold\nopen my door'],
      })) as [{ name: string; lines: string[] }, { name: string; lines: string[] }],
      shared: { 'Seat 14': 'free', Tickets: 'none' },
      run: (w, line, now) => {
        if (line === 0) return { now };
        if (line === 1) return { now, skip: now['Seat 14'] === 'sold' };
        return { now: { ...won(now, w), 'Seat 14': 'sold' } };
      },
      end: (now) =>
        String(now.Tickets).includes('and')
          ? { ok: true, says: 'Sold twice, and both doors were locked. A lock only helps those who use the same one.' } // prettier-ignore
          : { ok: false, says: `Only ${now.Tickets} sold it. Now find the bad order.` },
      way: [0, 1, 0, 1, 0, 1],
      hint: 'Let both read before one of them writes.',
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'write',
      title: 'The line that sells a seat once',
      lead: "Set seat 14 of show 9 to held, only if it is free. The start is there. Write the end: `WHERE` show_id …, seat_no …, status … A text stands in quotes: `'free'`.",
      before: "UPDATE seats SET status = 'held', held_by = 7",
      after: '',
      indent: '',
      accept: [
        /^WHERE(?=.*\bshow_id=9\b)(?=.*\bseat_no=14\b)(?=.*\bstatus='free')\s?\w+='?\w+'? ?AND \w+='?\w+'? ?AND \w+='?\w+'?;$/i,
      ],
      slips: [
        {
          test: /^WHERE (?!.*status).*$/i,
          says: 'That finds the seat. Add the condition that it is still free.',
        },
        { test: /^WHERE (?!.*show_id).*$/i, says: 'Seat 14 is in every show. Which one? `show_id = 9`.' },
        { test: /^WHERE (?!.*seat_no).*$/i, says: 'That would hold the whole show for her!' },
        { test: /status=free/i, says: "A text needs quotes: `'free'`." },
        { test: /==|&&/, says: 'In SQL it is one `=`, and the word `AND`.' },
        { test: /'$/, says: 'Nearly. The line ends with a `;`.' },
      ],
      hint: "Three conditions with `AND` between them: the show is 9, the seat is 14, the status is 'free'.",
      answer: "WHERE show_id = 9 AND seat_no = 14 AND status = 'free';",
      means:
        '1 row changed: she has it. 0 rows: somebody was faster. In real life you add: or the hold has ended.',
      play: scene(TWO, glad('asha', 'It’s mine', both)),
    },
    {
      type: 'pick',
      move: 'Break',
      title: '“Why not lock the row while she pays?”',
      lead: 'The database can lock a row for you. She needs up to five minutes to pay.',
      options: [
        {
          label: 'A lock for five minutes blocks others, and it is gone if the connection breaks',
          right: true,
          says: 'So the hold is data, with an end time. The lock lasts only for the update: a thousandth of a second.',
        },
        { label: 'Good idea, let’s do that', says: 'A thousand people pay at once: a thousand open locks for five minutes. And when the server starts again, all are gone.' }, // prettier-ignore
        { label: 'Databases can’t lock rows', says: 'They can, and they do it for each update. Only not for minutes.' }, // prettier-ignore
      ],
    },
    {
      type: 'explain',
      move: 'Explain',
      title: '“Why not read first and then write?”',
      lead: 'You will be asked this. Answer with two servers and seat 14.',
      good: 'Both servers can read “free” before either of them writes. Then both write, and seat 14 is sold twice. So I put the check into the write. The database does it in one step, and tells me with the number of rows if I was first.',
    },
    { type: 'say', title: 'And the whole answer, aloud', lines: SAY },
  ],
  twin: onMap(
    {
      title: 'The last room, on two websites',
      lead: 'A hotel sells its rooms on its own site and on a travel site. One room is left.',
      facts: [
        decide(
          'where',
          'Who says yes?',
          [
            ['hotel', 'One table at the hotel. Both sites ask it: “take one, if there is one”'],
            ['each', 'Each site keeps the number of free rooms'],
          ],
          'hotel',
          'Two sites, two numbers. What does each say for the last room?',
          {
            each: fail(0, 'Two families stand at the desk at midnight.', 'Both sites said: one left. There must be one owner of the number.', upset('ravi', 'We have a booking!')), // prettier-ignore
          },
          tiny(
            'Mother and father both promise the last piece of cake.',
            ['One of them decides about cake', 'One child is happy.'],
            ['Both decide', 'Two children, one piece.'],
          ),
        ),
        decide(
          'slow',
          'The travel site is slow, and asks a second time for the same guest.',
          [
            ['same', 'The booking has a key, so it gets the same yes'],
            ['no', '“Sorry, sold out”'],
          ],
          'same',
          'Who bought the last room?',
          {
            no: fail(1, 'She heard “sold out”, and she herself had bought it.', '0 rows changed. Look who has it. If it is the same guest, it’s a repeat, so say yes.', upset('asha', 'Sold out? And my money?')), // prettier-ignore
          },
          tiny(
            '“Is this chair taken?” It has your own jacket on it.',
            ['It’s mine, so I sit down', 'Right.'],
            ['Taken. I’ll stand', 'By yourself!'],
          ),
        ),
      ],
      waves: [
        { name: 'Two websites, one room', play: glad('asha', 'I got it', both) },
        { name: 'The site asks again', play: glad('asha', 'Still mine') },
      ],
      passed: 'One owner says yes once, and it knows its own guests.',
      say: SAY,
    },
    () => ({ ...TWO, names: { ts1: 'Own site', ts2: 'Travel', tdb: 'Hotel' } }),
  ),
};
