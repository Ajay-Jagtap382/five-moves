import type { Design, Level } from '../../engine/types';
import { decide, fail, glad, tiny, upset } from '../plays';
import { back, onMap, phones, run, inTurn, trip } from './map';

const SAY: Design['say'] = [
  { move: 'Ask', claim: 'Where are the buyers? In many cities.' },
  { move: 'Follow', claim: 'The page comes from us, the photo comes from the nearest city.' },
  {
    move: 'Place',
    claim:
      'The file store keeps the photo, the database only its address, and a CDN keeps copies near people.',
  },
  {
    move: 'Break',
    claim: 'A new photo under the old name shows old copies for hours,',
    reason: 'so each new photo gets a new name.',
  },
  {
    move: 'Explain',
    claim: 'A CDN,',
    reason: 'because photos are large, read often and rarely change. The cost is one more bill.',
  },
];
const near = inTurn(async (s) => {
  await run(s, ['cdn', 'home']);
  await back(s);
});

const design = onMap(
  {
    title: 'A photo of 2 MB, buyers in four cities',
    lead: 'The shop is in Pune. In Kolkata the photo takes four seconds. They can pay 12 coins.',
    setup: phones('…'),
    facts: [
      decide(
        'home',
        'Where is the photo itself?',
        [
          ['db', 'In the database, beside the price'],
          ['files', 'In a file store: 1 coin. The database keeps its address'],
        ],
        'files',
        'What is a database good at: small facts, or two million bytes of colour?',
        {
          db: fail(0, 'A price takes a second now, since photos lie in the way.', 'You worked it out in 4.7: photos are two thousand times larger than orders.', upset('ravi', 'I only want the price!')), // prettier-ignore
        },
        tiny(
          'A recipe card, and a sack of rice.',
          ['The sack in the cellar, “cellar, left” on the card', 'Both in their place.'],
          ['The sack in the card box', 'It bursts.'],
        ),
      ),
      decide(
        'far',
        'How does it get to Kolkata quickly?',
        [
          ['wait', 'From Pune, each time'],
          ['servers', 'A server in each city: 12 coins'],
          ['cdn', 'A CDN, copies in many cities: 2 coins'],
        ],
        'cdn',
        'It is 2 MB and never changes. Why carry it across the country each time?',
        {
          wait: fail(1, 'Four seconds, and she is gone.', 'The way is long, and it is the same photo every time.', upset('asha', 'Too slow', trip('s1', 'files'))), // prettier-ignore
          servers: fail(1, '17 coins, and four servers to look after.', 'You don’t need a whole shop in each city, only copies of photos.', upset('ravi', 'Who pays for that?')), // prettier-ignore
        },
        tiny(
          'A newspaper is printed in Pune.',
          ['Copies in a kiosk in each city', 'You walk two minutes.'],
          ['Everybody drives to Pune', 'For one paper.'],
        ),
      ),
      decide(
        'name',
        'The shoe gets a better photo.',
        [
          ['old', 'The same name: `shoe42.jpg`'],
          ['new', 'A new name: `shoe42-v2.jpg`'],
        ],
        'new',
        'Same name, new picture. How would a copy in Kolkata know?',
        {
          old: fail(2, 'Half of the country sees the old shoe.', 'The copies have the name already, so nobody asks for a new one.', upset('asha', 'Mine is blue, yours is red', phones('blue', 'red'))), // prettier-ignore
        },
        tiny(
          'You change a poster that hangs in forty towns.',
          ['A new poster, with a new name', 'Nobody mixes them up.'],
          ['Change yours, and hope', '39 are old.'],
        ),
      ),
    ],
    waves: [
      { name: 'Somebody wants only the price', play: glad('ravi', '₹500', phones('₹500')) },
      { name: 'Asha in Kolkata', play: inTurn(near, glad('asha', 'At once!')) },
      { name: 'A new photo', play: glad('asha', 'Oh, a better one', phones('red')) },
    ],
    passed: 'The address in the database, the photo in the store, the copies near the people.',
    others: [
      {
        name: 'Also right: copies that end after an hour',
        text: 'Then a new photo under the old name shows up within an hour. Fine for a shoe, too late for a mistake that must disappear now.',
      },
    ],
    say: SAY,
    again: onMap(
      {
        title: 'A price tag as a picture',
        lead: 'A designer draws each price into the photo. Prices change every day.',
        facts: [
          decide(
            'tag',
            'What do you say?',
            [
              ['text', 'The price is text on the page, the empty tag is a picture'],
              ['daily', 'A new picture each day, with a new name'],
            ],
            'text',
            'Which part changes, and which one doesn’t?',
            {
              daily: fail(0, 'A million new pictures each night, for a few digits.', 'Separate what changes from what doesn’t. You did that with price and product.', upset('ravi', 'It’s still copying …')), // prettier-ignore
            },
          ),
        ],
        waves: [{ name: 'A new day', play: glad('ravi', '₹480', phones('₹480')) }],
        passed: 'Copies love things that never change. So keep the changing part out of them.',
        say: SAY,
      },
      () => ({ files: true, cdn: true }),
    ),
  },
  (p) => ({ files: p.home !== 'db', cdn: p.far === 'cdn', servers: p.far === 'servers' ? 4 : 1 }),
  12,
);

export const pictures: Level = {
  id: '4.10',
  title: 'Pictures far away',
  place: 'net',
  minutes: 25,
  fresh: 'A file store, and copies in every city',
  steps: [
    {
      type: 'read',
      title: 'Four seconds for one shoe',
      text: [
        'Asha is in Kolkata, and the shop is in Pune. The text is there at once. The photo comes slowly, line by line.',
        'Two new parts. A **file store** keeps large files, as many as you like. A **CDN** has machines in many cities, and each keeps copies of files that people near it want.',
      ],
      setup: upset('asha', 'Where is the shoe?', phones('…', 'Shoe')),
    },
    {
      type: 'follow',
      move: 'Follow',
      stops: [
        {
          title: 'The first person in Kolkata opens the photo',
          question: 'The CDN there has no copy yet. What happens?',
          options: [
            { label: 'it fetches the photo once, and keeps a copy', right: true },
            { label: 'she gets an error', says: 'A miss is no mistake. It is the same as in the cache.' },
            { label: 'the photo moves to Kolkata', says: 'And Pune? The real one stays where it is.' },
          ],
          note: false,
        },
        {
          title: 'The second person in Kolkata',
          question: 'And now?',
          options: [
            { label: 'the copy is there: no trip to Pune', right: true },
            { label: 'the same again', says: 'Then what was the copy for?' },
          ],
          note: false,
        },
      ],
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'pick',
      title: 'They push: “Some photos are private”',
      lead: 'A passport photo that a customer sent. It is in the file store too.',
      options: [
        {
          label: 'The server checks who asks, and gives an address that ends after some minutes',
          right: true,
          says: 'Yes. It is called a **signed address**. After ten minutes it opens nothing, even if somebody passes it on.',
        },
        {
          label: 'Give it a very long name that nobody can guess',
          says: 'Until somebody sends the link to a friend. A secret name isn’t a lock.',
        },
        { label: 'Never store private photos', says: 'Then there is no feature. The client wants it.' },
      ],
    },
    { type: 'say', move: 'Explain', title: 'The whole answer, aloud', lines: SAY },
  ],
  twin: onMap(
    {
      title: 'Videos of a cooking class',
      lead: 'Large files, viewers in many cities. Today one video must disappear at once: there is a mistake in it that can hurt somebody.',
      facts: [
        decide(
          'where',
          'Where do the videos come from?',
          [
            ['cdn', 'File store, and copies on a CDN'],
            ['server', 'From our server'],
          ],
          'cdn',
          'Large, the same for all, never changing.',
          {
            server: fail(0, 'Forty viewers, and the server can do nothing else.', 'Large files keep it busy for minutes. Let others carry them.', upset('asha', 'It stops all the time')), // prettier-ignore
          },
          tiny(
            'A heavy box for each of forty people.',
            ['A shop near each of them', 'Short ways.'],
            ['You carry all forty', 'Your back!'],
          ),
        ),
        decide(
          'gone',
          'How does it disappear today?',
          [
            ['both', 'Delete it in the store, and clear the copies'],
            ['store', 'Delete it in the store'],
          ],
          'both',
          'In how many places is it?',
          {
            store: fail(1, 'It is deleted, and people still watch it in five cities.', 'Copies don’t know that the real one is gone. You know this from the LRU cache: forget it in both places.', upset('ravi', 'I just saw it!')), // prettier-ignore
          },
          tiny(
            'A wrong leaflet hangs in ten shops.',
            ['Take down all ten', 'Gone.'],
            ['Burn the original', 'Ten are still there.'],
          ),
        ),
      ],
      waves: [
        { name: 'Forty viewers in five cities', play: glad('asha', 'It runs smoothly', near) },
        { name: 'It must go now', play: glad('ravi', 'Gone, here too') },
      ],
      passed: 'Copies make it fast. And when you delete, think of every copy.',
      say: SAY,
    },
    (p) => ({ files: true, cdn: p.where !== 'server' }),
  ),
};
