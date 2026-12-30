import type { Design, Level } from '../../engine/types';
import { decide, fail, glad, tiny, upset } from '../plays';
import { dies, inTurn, onMap, phones, scene, trip } from '../stage5/map';

const SAY: Design['say'] = [
  { move: 'Ask', claim: 'One to one or groups, and how long is the history kept?' },
  { move: 'Follow', claim: 'One message, from Asha to Ravi.' },
  {
    move: 'Place',
    claim: 'The database keeps it before I say “sent”. A note in fast memory knows which server holds Ravi.',
  },
  { move: 'Break', claim: 'That server dies. His phone connects again and asks for all after message 812.' },
  {
    move: 'Explain',
    claim: 'Save first, send second,',
    reason: 'because phones go offline. The cost is a little delay.',
  },
];
const MAP = { servers: 2, cache: true, names: { tcache: 'Who’s where', tdb: 'Messages' } };

const design = onMap(
  {
    title: 'One message, from Asha to Ravi',
    lead: 'Each phone keeps one line open to one server. Asha’s line goes to server 1, Ravi’s to server 2.',
    setup: phones('Hi Ravi!', '…'),
    facts: [
      decide(
        'find',
        'Server 1 has her message. How does it get to Ravi?',
        [
          ['note', 'A note in fast memory says: Ravi is on server 2'],
          ['ask', 'Ravi’s phone asks each second: “Anything new?”'],
          ['all', 'Server 1 sends it to all 200 servers'],
          ['channel', 'Each server listens to a channel of its own, and the note says which'],
        ],
        'note',
        'There are 200 servers. Who knows where Ravi is?',
        {
          ask: fail(0, 'Ten million phones ask each second, and nearly always the answer is no.', 'That was all right for a small shop. Here an open line, a **WebSocket**, lets the server speak first.', upset('ravi', 'My battery is empty')), // prettier-ignore
          all: fail(0, '200 servers got each message, and 199 threw it away.', 'With 4,600 messages a second, each server hears all of them. More servers don’t help then.', upset('ravi', 'It comes late')), // prettier-ignore
        },
        tiny(
          'A letter for a guest in a hotel with 200 rooms.',
          ['Look in the book at the desk', 'Room 112.'],
          ['Knock at 200 doors', 'Good night.'],
        ),
        ['channel'],
      ),
      decide(
        'save',
        'When does Asha see “sent”?',
        [
          ['saved', 'When the message is saved in the database'],
          ['now', 'At once, when server 1 has it'],
        ],
        'saved',
        'Ravi’s phone is off. Who remembers the message?',
        {
          now: fail(1, 'Server 1 died a second later. She saw “sent”, and he never got it.', 'A server’s memory is gone when it dies. “Sent” is a promise, so save first.', upset('asha', 'You never answered!', dies())), // prettier-ignore
        },
        tiny(
          '“I’ll tell him”, says a friend.',
          ['He writes it down first', 'It will arrive.'],
          ['He keeps it in his head', 'What was it again?'],
        ),
      ),
      decide(
        'order',
        'Both write at the same time. Who is first?',
        [
          ['clock', 'The clock of each phone'],
          ['number', 'The chat gives each message the next number: 811, 812, 813'],
        ],
        'number',
        'Two phones, two clocks. Are they the same?',
        {
          clock: fail(2, '“Yes!” stands above “Will you marry me?”', 'His clock was two minutes slow. Let one owner give the numbers: the part of the database that holds this chat.', upset('asha', 'That looks strange')), // prettier-ignore
        },
        tiny(
          'Two people write in one guest book.',
          ['The lines are in order by themselves', 'One book, one order.'],
          ['Each writes the time from their own watch', 'One watch stands still.'],
        ),
      ),
      decide(
        'twice',
        'Asha’s phone got no “sent”, and tries again.',
        [
          ['id', 'The phone gives each message an ID, and uses the same one again'],
          ['new', 'It’s simply sent again'],
        ],
        'id',
        'You know this one from 5.5.',
        {
          new: fail(3, 'Ravi got “I love you” three times.', 'Sweet, but wrong. One message, one ID, and the table refuses the second.', upset('ravi', 'Three times?')), // prettier-ignore
        },
        tiny(
          'You ring twice at the door.',
          ['“It’s still me”', 'One guest.'],
          ['They lay two plates', 'For whom?'],
        ),
      ),
    ],
    waves: [
      { name: 'Two phones, two servers', play: glad('ravi', 'Hi Asha!', inTurn(trip('lb', 's1', 'cache'), phones('Hi Ravi!', 'Hi Ravi!'))) }, // prettier-ignore
      { name: 'Ravi is offline, and server 1 dies', play: glad('ravi', 'All after 812, please', inTurn(dies(), trip('lb', 's2', 'db'))) }, // prettier-ignore
      { name: 'Both write at once', play: glad('asha', '812, 813. Right') },
      { name: 'Asha’s phone tries again', play: glad('ravi', 'I got it once') },
    ],
    passed: 'Saved, numbered, found, and never twice. These are the four promises of every chat.',
    others: [
      {
        name: 'Also right: a channel for each server',
        text: 'Server 2 listens to channel 2. Whoever has something for Ravi puts it there. Then servers needn’t know each other at all.',
      },
    ],
    say: SAY,
    again: onMap(
      {
        title: 'A group with 500 people',
        lead: 'A school writes one message to 500 parents. 80 of them are online.',
        facts: [
          decide(
            'group',
            'What do you save, and what do you send?',
            [
              ['once', 'Save it once, and send it to the 80 who are online. The others catch up later'],
              ['each', 'Save a copy for each of the 500'],
            ],
            'once',
            'The 420 others: what do their phones ask when they come back?',
            {
              each: fail(0, '500 writes for “School is closed tomorrow”.', 'And one more for each “OK” from 500 parents. The chat has the message, and everybody reads the same one.', upset('ravi', 'It’s slow today')), // prettier-ignore
            },
          ),
        ],
        waves: [{ name: 'School is closed', play: glad('asha', 'Got it') }],
        passed: 'One chat, one list, many readers. Only the sending is done for each person.',
        say: SAY,
      },
      () => MAP,
    ),
  },
  () => MAP,
);

export const chat: Level = {
  id: '6.3',
  title: 'Chat',
  place: 'net2',
  minutes: 45,
  fresh: 'Open lines, and the order of messages',
  steps: [
    {
      type: 'read',
      title: '“Design WhatsApp”',
      text: [
        'From now on the five moves are no longer shown at the top. You know them. Say aloud which one you are doing.',
        'One new thing: until now, the phone always asked first. In a chat the **server** must be able to speak first. So each phone keeps a line open, day and night. That is a **WebSocket**.',
      ],
      setup: scene(MAP, phones('Hi Ravi!', '…')),
      next: 'Ask first',
    },
    {
      type: 'ask',
      title: 'Four questions',
      lead: 'Which answers change your design?',
      pick: 4,
      own: { lead: 'First write one of your own.', compare: 'Would another answer change the design? Good.' },
      questions: [
        { ask: 'Only two people, or groups too?', answer: 'Groups up to 500.', useful: true },
        { ask: 'How many phones are online at once?', answer: 'Ten million.', useful: true },
        { ask: 'Must a message arrive if the phone was off?', answer: 'Of course.', useful: true },
        { ask: 'How long do we keep old messages?', answer: 'For ever.', useful: true },
        { ask: 'How many emojis?', answer: 'All of them.', useful: false },
        { ask: 'Is it for iPhone or Android?', answer: 'Both. The server doesn’t care.', useful: false },
      ],
    },
    {
      type: 'sum',
      title: 'Numbers',
      lead: 'Ten million phones online. One server can hold 50,000 open lines. Each phone sends 40 messages a day.',
      sums: [
        {
          ask: 'How many servers for the lines alone?',
          unit: 'servers',
          answer: 200,
          near: 0.06,
          low: '10,000,000 divided by 50,000.',
          high: '10,000,000 divided by 50,000.',
          means: '200, and a few to spare. Here the lines decide, not the messages.',
        },
        {
          ask: 'Messages a second at the peak? 400,000,000 / 86,400, times 3',
          unit: 'a second',
          answer: 13900,
          near: 0.12,
          low: '400 million a day, divided by 86,400, times three.',
          high: '400 million a day, divided by 86,400, times three.',
          means: 'About 13,900.',
        },
        {
          ask: 'A database does 500 writes a second. How many parts do you need?',
          unit: 'parts',
          answer: 28,
          near: 0.08,
          low: '13,900 divided by 500.',
          high: '13,900 divided by 500.',
          means:
            '28 parts. And you know from 5.2 by what to split: by chat, since a chat is read as a whole.',
        },
      ],
    },
    { type: 'design', design },
    {
      type: 'write',
      title: 'Requests: Ravi is back',
      lead: 'His phone was off. The last message that it has from chat 5 is number 812. Write the request for everything **after** it. The things are `/chats/5/messages`.',
      before: '',
      after: '',
      indent: '',
      accept: [/^GET\/chats\/5\/messages\?after=812$/i],
      slips: [
        { test: /before=/i, says: 'Those are the older ones. He wants what he missed.' },
        { test: /^GET\/chats\/5\/messages$/i, says: 'All messages since 2019? Only those after 812.' },
        { test: /^GET\/messages/i, says: 'The number 812 exists only inside a chat. Which chat?' },
        { test: /^\/chats/i, says: 'First the word: get, or send?' },
      ],
      hint: 'Like the feed in 6.2, but in the other direction: `?after=`',
      answer: 'GET /chats/5/messages?after=812',
      means:
        'One number is all that the phone must remember. Whatever went wrong in between, this request puts it right.',
    },
    {
      type: 'pick',
      title: 'They push: “A server with 50,000 lines dies”',
      lead: 'All 50,000 phones notice it in the same second.',
      options: [
        { label: 'They connect again at once', says: '50,000 logins in one second. The next server falls, and then the next.' }, // prettier-ignore
        {
          label: 'Each waits a random time, up to a minute, then connects and asks for what it missed',
          right: true,
          says: 'About 830 a second. It is the jitter from 5.8. And no message is lost, since all were saved.',
        },
        { label: 'We move the lines to another server', says: 'A line can’t be moved. It is gone when one end is gone.' }, // prettier-ignore
      ],
    },
    {
      type: 'explain',
      title: '“Now it must be end-to-end encrypted”',
      lead: 'Only the two phones can read a message. What changes in your design, and what doesn’t?',
      good: 'The path stays: save, number, find the server, send. But the server now keeps something it can’t read. So search and the check for spam must move to the phone. And each new device needs its own key, so a new phone can’t simply read the old messages. That is the price, and I would ask if they want it.',
    },
    { type: 'say', title: 'And the whole answer, aloud', lines: SAY },
  ],
  twin: onMap(
    {
      title: 'Taxi: driver and rider write to each other',
      lead: '“I’m at the blue gate.” The chat lives for one ride, and tunnels are part of the city.',
      facts: [
        decide(
          'tunnel',
          'The driver is in a tunnel.',
          [
            ['keep', 'The message is saved, and he gets it when he’s out'],
            ['fail', '“Could not be delivered”'],
          ],
          'keep',
          'How long is a tunnel?',
          {
            fail: fail(0, 'She wrote it again, and again. He got none.', 'Offline is normal. Save, then send.', upset('asha', 'Where are you?!')), // prettier-ignore
          },
          tiny(
            'You call, and nobody answers.',
            ['Leave a message', 'He hears it later.'],
            ['Hang up', 'He never knows.'],
          ),
        ),
        decide(
          'after',
          'The ride is over. May she still write to him?',
          [
            ['end', 'No. The chat belongs to the ride, and ends with it'],
            ['stay', 'Yes, why not'],
          ],
          'end',
          'Would you want a stranger to be able to write to you for ever?',
          {
            stay: fail(1, 'He got messages at midnight, for weeks.', 'Who may write to whom, and until when? It’s a permission, as in 5.10.', upset('ravi', 'Please stop')), // prettier-ignore
          },
          tiny(
            'A visitor’s badge.',
            ['Valid today', 'Good.'],
            ['Valid for ever', 'Who is that in the kitchen?'],
          ),
        ),
      ],
      waves: [
        { name: 'A tunnel', play: glad('ravi', 'Blue gate. Got it') },
        { name: 'A week later', play: glad('ravi', 'Quiet') },
      ],
      passed: 'Save first, and give each chat an owner and an end.',
      say: SAY,
    },
    () => ({ names: { tdb: 'Messages' } }),
  ),
};
