import type { Design, Level } from '../../engine/types';
import { decide, fail, glad, tiny, upset } from '../plays';
import { crowd, flood, inTurn, onMap, phones, scene, stops, trip } from './map';

const SAY: Design['say'] = [
  { move: 'Follow', claim: 'The page asks for the product, the price and the reviews.' },
  {
    move: 'Break',
    claim: 'Reviews hang.',
    reason: 'Each request waits, and soon all workers of our own server are waiting.',
  },
  { move: 'Place', claim: 'A short timeout, then a breaker that stops asking for half a minute.' },
  {
    move: 'Explain',
    claim: 'I show the page without reviews,',
    reason:
      'because buying matters more. The cost is missing reviews, even for a moment after they are back.',
  },
];
const REV = { part: 'Reviews' };
const hangs = inTurn(stops('part'), trip('s1', 'part'), flood('x1', 's1', 's1'));

const design = onMap(
  {
    title: 'Reviews are down, the shop must live',
    lead: 'The product page asks three others: product, price, reviews. The reviews don’t answer. 100 people open the page.',
    facts: [
      decide(
        'wait',
        'The reviews don’t answer. How long do you wait?',
        [
          ['ever', 'Until they do'],
          ['short', '0.3 seconds, then without them'],
          ['long', '30 seconds, to be sure'],
        ],
        'short',
        'Does the buyer need reviews to buy?',
        {
          ever: fail(0, '0 of 100 pages arrived.', 'Every request waits for the reviews. When all workers of the server wait, it can’t even show the start page.', upset('asha', 'The whole shop is down!', hangs)), // prettier-ignore
          long: fail(0, 'After 30 seconds the page came. Nobody was there any more.', 'A server has perhaps 200 workers. Each is blocked for 30 seconds, so after 200 taps it stands still.', upset('asha', 'Forget it', hangs)), // prettier-ignore
        },
        tiny(
          'You wait for a friend at the cinema. The film begins at eight.',
          ['Go in at eight', 'You see the film.'],
          ['Wait until he comes', 'He is asleep at home.'],
        ),
      ),
      decide(
        'again',
        'The next 1,000 people open the page. The reviews are still dead.',
        [
          ['ask', 'Ask each time, and wait 0.3 seconds each time'],
          ['stop', 'After 20 failures stop asking for 30 seconds. Then send one test call'],
        ],
        'stop',
        'You know that nobody is at home. Do you still ring a thousand times?',
        {
          ask: fail(1, 'Every page is 0.3 seconds late, all day long.', 'You know the answer already. A **circuit breaker** remembers it: closed, it lets calls through. Open, it stops them. Half open, it tries one.', upset('ravi', 'Slow today', inTurn(stops('part'), trip('s1', 'part')))), // prettier-ignore
        },
        tiny(
          'The lift is broken.',
          ['There’s a note at the door', 'You take the stairs at once.'],
          ['Everybody presses the button and waits', 'A thousand times.'],
        ),
      ),
      decide(
        'back',
        'The reviews wake up. A thousand servers have waited for this.',
        [
          ['all', 'All ask at once'],
          ['slow', 'They try after different times, first a few, then more'],
        ],
        'slow',
        'It has just woken up. What meets it?',
        {
          all: fail(2, 'They came back, and fell again within a second. Seven times.', 'A crowd met them at the door. So wait a little longer after each failure, and add some chance to it. That is **backoff with jitter**.', upset('ravi', 'On, off, on, off', flood('xpart', 'part', 's1', 'part'))), // prettier-ignore
        },
        tiny(
          'A shop opens after a long holiday.',
          ['Ten at a time', 'All get in.'],
          ['Everybody runs at the door', 'The door is broken.'],
        ),
      ),
    ],
    waves: [
      { name: 'The reviews die', play: glad('asha', 'No reviews, but I can buy', stops('part')) },
      { name: 'They stay dead for an hour', play: glad('ravi', 'Quick as always', crowd('s1', 'db')) },
      { name: 'They come back', play: glad('ravi', 'The stars are back', crowd('s1', 'part')) },
    ],
    passed: 'All 100 pages arrived. Only the first few people waited, for 0.3 seconds.',
    others: [
      {
        name: 'Also good: show the reviews of yesterday',
        text: 'Keep the last ones in a cache, and show them while the real ones are down. For reviews, old is better than nothing. For a price it isn’t.',
      },
    ],
    say: SAY,
    again: onMap(
      {
        title: 'Now the price is dead',
        lead: 'The service for prices doesn’t answer. The rest of the page is there.',
        setup: phones('₹ ?', '₹ ?'),
        facts: [
          decide(
            'show',
            'What do you show?',
            [
              ['hide', 'The page without a price. Buying still works'],
              ['nobuy', 'The page, “price is coming”, and no buy button'],
              ['old', 'Yesterday’s price, and she pays that'],
            ],
            'nobuy',
            'May you sell something without knowing its price?',
            {
              hide: fail(0, 'She bought a bag, and saw later that it cost ₹9,000.', 'You may hide what is nice to have. A price isn’t.', upset('asha', '₹9,000?!')), // prettier-ignore
              old: fail(0, 'Yesterday was the sale. You sold 400 bags at half price.', 'An old price may be shown only if it is checked at payment.', upset('ravi', 'Who did that?')), // prettier-ignore
            },
          ),
        ],
        waves: [{ name: 'She opens the page', play: glad('asha', 'I’ll wait a minute') }],
        passed: 'First ask which parts the page can’t do without. Only the others may be missing.',
        say: SAY,
      },
      () => ({ part: 'Prices' }),
    ),
  },
  () => REV,
);

export const deadPart: Level = {
  id: '5.8',
  title: 'A dead part',
  place: 'net2',
  minutes: 30,
  fresh: 'Timeout and circuit breaker',
  steps: [
    {
      type: 'read',
      title: 'The reviews are down, and nobody can buy shoes',
      text: [
        'The reviews are a small service of their own. Tonight they hang: no error, just no answer. The product page waits for them, and waits.',
        'After three minutes the whole shop stands still, because of some stars that nobody needs.',
      ],
      setup: scene(REV, upset('asha', 'I only want shoes!', hangs)),
    },
    {
      type: 'sum',
      move: 'Follow',
      title: 'Why does the whole shop stop?',
      lead: 'The server has 200 workers. Each request keeps one of them busy until it is done. 50 people a second open the page.',
      sums: [
        {
          ask: 'Normally a page takes 0.1 seconds. How many workers are busy at once? 50 × 0.1',
          unit: 'workers',
          answer: 5,
          near: 0.01,
          low: '50 times 0.1.',
          high: '50 times 0.1.',
          means: '5 of 200. The server is bored.',
        },
        {
          ask: 'Now each page hangs. After how many seconds are all 200 busy?',
          unit: 'seconds',
          answer: 4,
          near: 0.01,
          low: '50 new ones each second, until 200 are busy.',
          high: '50 new ones each second, until 200 are busy.',
          means: 'Four seconds. Then not even the start page works. One slow part has eaten the server.',
        },
      ],
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'pick',
      move: 'Break',
      title: '“Which calls may you repeat?”',
      lead: 'A call failed. Your code wants to try again by itself.',
      options: [
        {
          label: 'Reads, and writes that carry a key',
          right: true,
          says: 'Reading twice harms nobody. A payment with a key, as in 5.5, can come twice too. Everything else: ask before you repeat.',
        },
        { label: 'All of them', says: 'And the payment without a key? She pays twice.' },
        { label: 'None', says: 'Then each hiccup of the network becomes an error for the buyer.' },
      ],
    },
    {
      type: 'explain',
      move: 'Explain',
      title: 'Explain the breaker with your house',
      lead: 'The fuse box at home does the same. Three sentences, for somebody who has never written code.',
      good: 'When something is broken, the fuse switches that one line off, so the rest of the house has light. After a while somebody switches it on again to see if it’s fixed. If it jumps out again, we wait longer.',
    },
    { type: 'say', title: 'And the whole answer, aloud', lines: SAY },
  ],
  twin: onMap(
    {
      title: 'The music in the shop is broken',
      lead: 'A real shop: a till, a card machine, and a box that plays music. All three hang on one computer.',
      facts: [
        decide(
          'music',
          'The music box hangs. What does the till do?',
          [
            ['on', 'It goes on selling'],
            ['wait', 'It waits for the music'],
          ],
          'on',
          'What does the customer want?',
          {
            wait: fail(0, 'Forty people in line, and silence.', 'The till asked for the next song before each sale. Never wait for something that you don’t need.', upset('ravi', 'Seriously?', hangs)), // prettier-ignore
          },
          tiny(
            'The radio in the bus is broken.',
            ['The bus drives', 'Of course.'],
            ['The bus waits', 'For a song?'],
          ),
        ),
        decide(
          'card',
          'Now the card machine is dead. Can you hide that?',
          [
            ['say', 'No. “Cash only today”, on a big sign'],
            ['pretend', 'Let them go, and write the names down'],
          ],
          'say',
          'Some parts can’t be left out.',
          {
            pretend: fail(1, 'Half of the names were Mickey Mouse.', 'No page can hide that payment is dead. Say it honestly, and offer another way.', upset('ravi', 'Mr. Mouse?', stops('part'))), // prettier-ignore
          },
          tiny('The bridge is gone.', ['A sign, and another road', 'Honest.'], ['Nothing', 'Splash.']),
        ),
      ],
      waves: [
        { name: 'The music stops', play: glad('asha', 'I didn’t notice') },
        { name: 'The card machine dies', play: glad('asha', 'I have cash') },
      ],
      passed: 'For each part ask: can we sell without it? Then you know what may be missing.',
      say: SAY,
    },
    () => ({ part: 'Music', names: { ts1: 'Till' } }),
  ),
};
