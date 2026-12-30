// Four extra rooms. They look inside the boxes that every other level uses, for senior rounds.
import type { Design, Level } from '../../engine/types';
import { decide, fail, glad, tiny, upset } from '../plays';
import { crowd, dies, flood, onMap, phones, scene, stops, trip } from '../stage5/map';

// ---------------------------------------------------------------- a key-value store

const THREE = { copies: 2 as const, names: { tdb: 'Copy 1', tc1: 'Copy 2', tc2: 'Copy 3' } };
const KV_SAY: Design['say'] = [
  { move: 'Follow', claim: 'Keys sit on a ring, and each is kept on three machines.' },
  { move: 'Place', claim: 'A write waits for two of them, and a read asks two.' },
  { move: 'Break', claim: 'One is asleep. Two and two are more than three, so one of my two saw the write.' }, // prettier-ignore
  {
    move: 'Explain',
    claim: 'Three copies, two for each read and write,',
    reason: 'because one machine may be down at any time. The cost is a slower write than with one copy.',
  },
];
export const keyValueStore: Level = {
  id: '6.15',
  title: 'Extra room: a key-value store',
  place: 'net2',
  minutes: 20,
  fresh: 'Three copies, and whom to believe',
  steps: [
    {
      type: 'read',
      title: 'Look inside the box',
      text: [
        'In many designs you say “a key-value store”. It knows two things: `put(key, value)` and `get(key)`. Senior interviewers ask: “And how is that built?”',
        'You have half of it already: the ring from 5.3 says which machine keeps a key. Now each key is kept on three.',
      ],
      setup: scene(THREE),
    },
    {
      type: 'design',
      design: onMap(
        {
          title: 'One of three is always asleep',
          lead: 'Asha’s phone number is on three machines. She changes it, and just then copy 3 is down.',
          setup: phones('98…', 'Shoe'),
          facts: [
            decide(
              'write',
              'A write: when do you say “saved”?',
              [
                ['all', 'When all three have it'],
                ['two', 'When two have it'],
                ['one', 'When one has it'],
              ],
              'two',
              'One machine may be down at any time. What does “all three” mean then?',
              {
                all: fail(0, 'Copy 3 was down, and nobody could save anything.', 'You wanted to be safe, and now each sleeping machine stops you.', upset('asha', 'It won’t save')), // prettier-ignore
                one: fail(1, 'That one machine burned down a minute later.', 'One copy isn’t safe, and the readers may ask the two that know nothing.', upset('asha', 'My new number is gone', dies('xdb', 'db'))), // prettier-ignore
              },
              tiny(
                'You tell three friends when the party is.',
                ['Two know it, that’s enough', 'One may be ill.'],
                ['Only when all three have answered', 'One is on a plane.'],
              ),
            ),
            decide(
              'read',
              'A read: whom do you ask?',
              [
                ['two', 'Two, and take the newer version'],
                ['one', 'Any one of them'],
              ],
              'two',
              'Two of three have the new number. If you ask two, can both be old?',
              {
                one: fail(2, 'It asked copy 3, which had just woken up. The old number.', '2 who wrote plus 2 who are asked are more than 3. So at least one saw both. That is a **quorum**.', upset('ravi', 'Wrong number', trip('s1', 'c2'))), // prettier-ignore
              },
              tiny(
                'Two of three friends know the new time.',
                ['Ask two', 'One of them must know.'],
                ['Ask one', 'It may be the wrong one.'],
              ),
            ),
          ],
          waves: [
            { name: 'Copy 3 sleeps', play: glad('asha', 'Saved', trip('s1', 'db')) },
            { name: 'A machine burns', play: glad('asha', 'Still there') },
            { name: 'Copy 3 wakes up', play: glad('ravi', 'The new number') },
          ],
          passed: '2 + 2 > 3. The whole trick is this one line.',
          say: KV_SAY,
        },
        () => THREE,
      ),
    },
    {
      type: 'pick',
      title: 'They push: “Two people write the same key at the same moment”',
      lead: 'On two different machines. Neither version is newer.',
      options: [
        {
          label:
            'Keep both, and let the app join them. Or take the later clock, and say that one write is lost',
          right: true,
          says: 'Both are used in real stores. A shopping basket joins, a “last seen” takes the later one. Say which, and why.',
        },
        { label: 'That can’t happen', says: 'With enough people it happens each minute.' },
        { label: 'Lock the key on all three first', says: 'Then one sleeping machine stops everybody. That is what you wanted to avoid.' }, // prettier-ignore
      ],
    },
    {
      type: 'read',
      title: 'And inside one machine',
      text: [
        'A write goes to a **log** first: a file that only grows, so nothing is lost if the power fails. Then into a sorted table in memory. When that is full, it’s written to disk as one sorted file.',
        'A read looks in memory first, then in the newest files. In the background old files are joined. It’s called an **LSM tree**, and it makes writing very fast.',
      ],
    },
    { type: 'say', title: 'The whole answer, aloud', lines: KV_SAY },
  ],
  twin: onMap(
    {
      title: 'Five judges, one winner',
      lead: 'A decision counts if enough judges have signed. Judges are often ill.',
      facts: [
        decide(
          'how',
          'How many of the five must sign?',
          [
            ['three', 'Three'],
            ['five', 'All five'],
            ['two', 'Two'],
          ],
          'three',
          'Can two groups, of that size, decide two different things?',
          {
            five: fail(0, 'One was ill, and nothing was decided for a month.', 'More than half is enough, and two may be missing.', upset('ravi', 'Still waiting')), // prettier-ignore
            two: fail(1, 'Two signed “Asha”, two others signed “Ravi”.', 'Groups of two needn’t meet. Any two groups of three share at least one judge.', upset('asha', 'I won!')), // prettier-ignore
          },
          tiny(
            'Three friends vote on a film.',
            ['Two agree: decided', 'No other two can decide otherwise.'],
            ['One says so', 'The next one says something else.'],
          ),
        ),
      ],
      waves: [
        { name: 'One judge is ill', play: glad('ravi', 'Decided') },
        { name: 'Two groups', play: glad('asha', 'Only one decision') },
      ],
      passed: 'More than half: then any two groups meet in one person.',
      say: KV_SAY,
    },
    () => THREE,
  ),
};

// ---------------------------------------------------------------- a shared cache

const CACHE_SAY: Design['say'] = [
  { move: 'Follow', claim: 'The app looks into the cache. On a miss it asks the database and fills it.' },
  { move: 'Place', claim: 'Many machines on a ring. A full one drops what was used longest ago.' },
  { move: 'Break', claim: 'If all of the cache dies, each read goes on to the database, and kills it.' },
  {
    move: 'Explain',
    claim: 'I fill it on a miss,',
    reason: 'because then it holds only what people ask for. The cost: an entry can be old until it ends.',
  },
];
export const sharedCache: Level = {
  id: '6.16',
  title: 'Extra room: a shared cache',
  place: 'net2',
  minutes: 20,
  fresh: 'What to throw away, and four ways to write',
  steps: [
    {
      type: 'read',
      title: 'Look inside the yellow box',
      text: [
        'You have used a cache in ten levels. Now somebody asks how it’s built. You have made one yourself in 3.4, the LRU, inside one program.',
        'This one runs on many machines, on a ring as in 5.3.',
      ],
      setup: scene({ servers: 2, cache: true }, trip('lb', 's1', 'cache')),
    },
    {
      type: 'design',
      design: onMap(
        {
          title: 'The price changes. What happens to the copy?',
          lead: 'The price of a shoe is in the cache and in the database. Now it changes from ₹500 to ₹450.',
          setup: phones('₹500', '₹500'),
          facts: [
            decide(
              'write',
              'What does the server do?',
              [
                ['cache', 'Write to the cache only, and to the database later'],
                ['remove', 'Write to the database, then remove the key from the cache'],
                ['both', 'Write to both, one after the other'],
                ['nothing', 'Write to the database only'],
              ],
              'remove',
              'Which of the two is the truth?',
              {
                cache: fail(0, 'The cache died, and the new price was lost.', 'It’s called **write-back**: very fast, and a crash loses data. Fine for counting views, not for prices.', upset('ravi', 'It says 500 again', dies('xc', 'cache'))), // prettier-ignore
                nothing: fail(1, 'The page said ₹500 until the entry ended.', 'Sometimes that’s fine. But you know that it has changed, so remove it.', upset('asha', 'It should be 450!')), // prettier-ignore
              },
              tiny(
                'The menu on the wall is a copy of the one in the kitchen.',
                ['Change the kitchen, then wipe the wall', 'The next one copies it again.'],
                ['Change only the wall', 'The cook knows nothing.'],
              ),
              ['both'],
            ),
            decide(
              'hot',
              'One key gets half of all reads.',
              [
                ['more', 'More machines on the ring'],
                ['own', 'Each server keeps this one key in its own memory for a second'],
              ],
              'own',
              'On how many machines is one key?',
              {
                more: fail(2, 'Ten machines, and one of them does half of the work.', 'A key lives on one machine. More machines share out keys, not one key.', upset('ravi', 'Slow again', flood('xc', 'cache', 'lb', 's1', 'cache'))), // prettier-ignore
              },
              tiny(
                'All guests ask one waiter about the soup.',
                ['Every waiter learns it by heart', 'Good.'],
                ['Hire more waiters', 'They all still ask him.'],
              ),
            ),
          ],
          waves: [
            { name: 'A cache machine dies', play: glad('ravi', '₹450 in the database', dies('xc', 'cache')) },
            { name: 'She looks at the page', play: glad('asha', '₹450!', phones('₹450', '₹450')) },
            { name: 'Everybody wants one shoe', play: glad('ravi', 'Fast', crowd('lb', 's1')) },
          ],
          passed:
            'The database is the truth, the cache is a note. When the truth changes, throw the note away.',
          others: [
            {
              name: 'Also right: write to both',
              text: 'It’s called **write-through**. Reads are fresh, writes are slower. If the second step fails, the two differ, so each entry still needs an end.',
            },
          ],
          say: CACHE_SAY,
        },
        () => ({ servers: 2, cache: true }),
      ),
    },
    {
      type: 'pick',
      title: 'They push: “The whole cache dies on sale day”',
      lead: 'It was doing 24 of 25 reads.',
      options: [
        {
          label:
            'A second copy of the cache stands ready, and only a limited number of reads may pass on to the database',
          right: true,
          says: 'Yes. Without the limit, the database gets 25 times its usual crowd and dies, too. Then you have two problems.',
        },
        { label: 'The database takes over', says: 'It gets 25 times as much as before.' },
        { label: 'Start it again', says: 'It comes back empty. For some minutes each read is a miss.' },
      ],
    },
    { type: 'say', title: 'The whole answer, aloud', lines: CACHE_SAY },
  ],
  twin: onMap(
    {
      title: 'Your fridge is a cache',
      lead: 'The shop is the database. The fridge is small and near.',
      facts: [
        decide(
          'full',
          'It’s full. What goes out?',
          [
            ['lru', 'What nobody has touched for the longest time'],
            ['new', 'What you put in last'],
          ],
          'lru',
          'What will you need tomorrow?',
          {
            new: fail(0, 'The milk of today went out, the jar from 2019 stayed.', 'What was used just now will probably be used again. It’s the LRU from 3.4.', upset('asha', 'Where’s the milk?')), // prettier-ignore
          },
          tiny('Books on your desk.', ['The one from last year goes back', 'Yes.'], ['The open one goes', 'Hey!']), // prettier-ignore
        ),
        decide(
          'end',
          'How long may something stay?',
          [
            ['date', 'Each thing has a date of its own'],
            ['same', 'Everything one week'],
          ],
          'date',
          'Fish and jam.',
          {
            same: fail(1, 'The fish stayed for a week.', 'How old may it be? That question has an answer for each kind of data.', upset('ravi', 'What smells here?')), // prettier-ignore
          },
          tiny('A newspaper and a dictionary.', ['A day, ten years', 'Each its own.'], ['Both a year', 'Old news.']), // prettier-ignore
        ),
      ],
      waves: [
        { name: 'It’s full', play: glad('asha', 'Milk. There') },
        { name: 'A week later', play: glad('ravi', 'All fresh') },
      ],
      passed: 'Drop what nobody uses, and give each thing its own end.',
      say: CACHE_SAY,
    },
    () => ({ cache: true, names: { tcache: 'Fridge', tdb: 'Shop' } }),
  ),
};

// ---------------------------------------------------------------- a message queue

const QUEUE_SAY: Design['say'] = [
  { move: 'Follow', claim: 'A writer adds to the end of a log. Each reader keeps its own place in it.' },
  { move: 'Place', claim: 'The log is cut into parts. Messages that must stay in order get the same key.' },
  { move: 'Break', claim: 'A reader dies after the work and before saving its place, so a message comes twice.' }, // prettier-ignore
  {
    move: 'Explain',
    claim: 'A log and not a list,',
    reason:
      'because many readers can go through it at their own speed, and again after a mistake. The cost is disk, and order only inside one part.',
  },
];
const LOG = { queue: true, worker: true, names: { tqueue: 'Log' } };
export const messageQueue: Level = {
  id: '6.17',
  title: 'Extra room: a message queue',
  place: 'net2',
  minutes: 20,
  fresh: 'A log that only grows, and readers with a bookmark',
  steps: [
    {
      type: 'read',
      title: 'Look inside the queue',
      text: [
        'In 5.4 a job was taken out of the queue when it was done. Big systems do it differently: nothing is taken out.',
        'The queue is a **log**: a long file, and each new message goes to its end. Each reader has a bookmark: “I am at number 812.” Kafka works like that.',
      ],
      setup: scene(LOG, trip('s1', 'queue', 'worker')),
    },
    {
      type: 'design',
      design: onMap(
        {
          title: '“Order placed” goes to three readers',
          lead: 'Mail, stock and statistics all want to know about each order. For one order the steps are: placed, paid, sent.',
          facts: [
            decide(
              'keep',
              'What happens to a message when the mail reader has read it?',
              [
                ['stay', 'It stays. The reader moves its bookmark'],
                ['gone', 'It’s taken out'],
              ],
              'stay',
              'Stock and statistics come a minute later.',
              {
                gone: fail(0, 'The mail went out, and stock never heard of the order.', 'With three readers, nobody may take it away. The bookmark moves, not the message.', upset('ravi', 'Sold, but still on the shelf?')), // prettier-ignore
              },
              tiny(
                'A newspaper in a café.',
                ['Read it, and leave it there', 'The next one is glad.'],
                ['Tear out what you’ve read', 'Hey!'],
              ),
            ),
            decide(
              'parts',
              'The log is cut into 10 parts, so that 10 workers can read. Which part does a message go to?',
              [
                ['turn', 'By turns'],
                ['key', 'By the number of the order'],
              ],
              'key',
              '“Placed” in part 1, “sent” in part 2. Who reads first?',
              {
                turn: fail(1, 'She got “Your parcel is on its way”, and then “Thank you for your order”.', 'There is order only inside one part. What belongs together gets the same key.', upset('asha', 'In that order?')), // prettier-ignore
              },
              tiny(
                'Pages of ten books come out of one printer.',
                ['One pile for each book', 'In order.'],
                ['By turns on ten piles', 'Good luck.'],
              ),
            ),
            decide(
              'twice',
              'A reader dies after sending the mail, before it moves its bookmark.',
              [
                ['id', 'Each message has an ID, and what was done is noted'],
                ['once', 'The queue promises “exactly once”'],
              ],
              'id',
              'Where does the next reader begin?',
              {
                once: fail(2, 'The mail went out twice.', 'The queue can promise “at least once”. Making a repeat harmless is the reader’s work, as in 5.5.', upset('asha', 'Two mails', stops('worker'))), // prettier-ignore
              },
              tiny(
                'You fall asleep while reading. The bookmark is ten pages back.',
                ['You see that you know them', 'Go on.'],
                ['The book knows how far you were', 'Does it?'],
              ),
            ),
          ],
          waves: [
            { name: 'Three readers', play: glad('ravi', 'All three know it', trip('s1', 'queue', 'worker')) },
            { name: 'Placed, paid, sent', play: glad('asha', 'In the right order') },
            { name: 'A reader dies', play: glad('asha', 'One mail', stops('worker')) },
          ],
          passed: 'A file that grows, and bookmarks. So simple, and half of the internet runs on it.',
          say: QUEUE_SAY,
        },
        () => LOG,
      ),
    },
    {
      type: 'pick',
      title: 'They push: “The readers are slower than the writers”',
      lead: 'Ten parts, ten readers, and the bookmark falls further behind each hour.',
      options: [
        {
          label:
            'More parts and more readers. And I say that this must be planned, because it mixes up the order',
          right: true,
          says: 'Right. At most one reader works on one part, so ten parts can’t use twenty readers. That is why people begin with more parts than they need.',
        },
        { label: 'Twenty readers on ten parts', says: 'Ten of them have nothing to do. One part, one reader.' }, // prettier-ignore
        { label: 'Throw away the oldest ones', says: 'These were orders.' },
      ],
    },
    { type: 'say', title: 'The whole answer, aloud', lines: QUEUE_SAY },
  ],
  twin: onMap(
    {
      title: 'A class diary',
      lead: 'The teacher writes each day what was done. Pupils who were ill read it later.',
      facts: [
        decide(
          'read',
          'Asha was ill for a week. How does she know where to begin?',
          [
            ['mark', 'She remembers the last day that she has read'],
            ['teacher', 'The teacher remembers it for all 40'],
          ],
          'mark',
          'Who knows best how far she is?',
          {
            teacher: fail(0, 'The teacher mixed up two pupils.', 'If each reader keeps its own bookmark, one more reader costs nothing.', upset('ravi', 'That was me!')), // prettier-ignore
          },
          tiny('Forty people read one book.', ['Forty bookmarks', 'Easy.'], ['One person knows all pages', 'Poor man.']), // prettier-ignore
        ),
        decide(
          'fix',
          'On Friday it turns out that Wednesday was wrong.',
          [
            ['add', 'Write on Friday: “Wednesday was wrong, it’s …”'],
            ['change', 'Correct the page of Wednesday'],
          ],
          'add',
          'Who has read Wednesday already?',
          {
            change: fail(1, 'Those who had read it never heard of it.', 'A log only grows. A correction is a new message, so everybody comes by.', upset('asha', 'Nobody told me')), // prettier-ignore
          },
          tiny('You told all friends the wrong time.', ['Send a new message', 'They see it.'], ['Edit the old one', 'Who looks there?']), // prettier-ignore
        ),
      ],
      waves: [
        { name: 'She comes back', play: glad('asha', 'From Tuesday on') },
        { name: 'A correction', play: glad('asha', 'Good to know') },
      ],
      passed: 'It only grows, and each reader has a bookmark.',
      say: QUEUE_SAY,
    },
    () => ({ names: { tdb: 'Diary' } }),
  ),
};

// ---------------------------------------------------------------- two regions

const REGION_SAY: Design['say'] = [
  { move: 'Ask', claim: 'What does an hour of silence cost? And may the last two seconds be lost?' },
  { move: 'Place', claim: 'Each user has a home region that takes their writes. The other has a copy.' },
  {
    move: 'Break',
    claim: 'The home goes dark. The copy takes over, and up to two seconds of writes are lost.',
  },
  {
    move: 'Explain',
    claim: 'I wouldn’t begin with two regions,',
    reason:
      'because it doubles the cost, and most teams never test it. If an hour of silence costs more, I do it, and practise the switch each month.',
  },
];
export const twoRegions: Level = {
  id: '6.18',
  title: 'Extra room: two regions',
  place: 'cities',
  minutes: 25,
  fresh: 'A whole region goes dark',
  steps: [
    {
      type: 'read',
      title: '“A whole region goes dark. What happens?”',
      text: [
        'Many HLD rounds end with this question. Not one server dies, but the building, or the city.',
        'You know the hard part from 5.9: if two places both say yes, the truth gets lost. So give each fact one home.',
      ],
      setup: async (s) => {
        s.text('ta', 'Home');
        s.text('tb', 'Copy');
        await s.wait(300);
      },
    },
    {
      type: 'sum',
      title: 'What can get lost?',
      lead: 'The copy is two seconds behind. The home takes 500 writes a second.',
      sums: [
        {
          ask: 'The home goes dark. At most how many writes are lost?',
          unit: 'writes',
          answer: 1000,
          near: 0.05,
          low: 'Two seconds, 500 in each.',
          high: 'Two seconds, 500 in each.',
          means:
            'Up to 1,000. Say this number aloud, interviewers wait for it. They call it **RPO**: how much may be lost. And **RTO**: how long may it take.',
        },
      ],
    },
    {
      type: 'design',
      design: {
        title: 'Delhi goes dark at noon',
        lead: 'A shop with customers in two cities. Photos, products, and payments.',
        setup: async (s) => {
          s.text('ta', 'Home');
          s.text('tb', 'Copy');
        },
        facts: [
          decide(
            'write',
            'Who takes the writes?',
            [
              ['home', 'Each user has a home region. The other one has a copy'],
              ['both', 'Both take all writes, and join them later'],
            ],
            'home',
            'She changes her address in Delhi and in Mumbai in the same second.',
            {
              both: fail(0, 'Two addresses, and two orders for one last shoe.', 'It can be done for some data, like likes. For all others, one home saves you from joining what can’t be joined.', upset('asha', 'Which one is it?')), // prettier-ignore
            },
            tiny(
              'Two secretaries, one diary each, one boss.',
              ['One of them decides, the other copies', 'No clash.'],
              ['Both write', 'He is in two meetings.'],
            ),
          ),
          decide(
            'pay',
            'And payments? Not a single one may be lost.',
            [
              ['wait', '“Saved” only when both regions have it. It takes about 60 ms longer'],
              ['same', 'As with everything else, two seconds behind'],
            ],
            'wait',
            'Two seconds behind means: up to two seconds are gone.',
            {
              same: fail(1, '40 people had paid, and nobody knew it.', 'For payments, wait for the far side. For photos, don’t. You may choose for each kind of data.', upset('ravi', 'I have the receipt!')), // prettier-ignore
            },
            tiny(
              'You send a letter, and one with a million in it.',
              ['The second one with a signature on arrival', 'Slower, and safe.'],
              ['Both in the letter box', 'Brave.'],
            ),
          ),
          decide(
            'back',
            'At three o’clock Delhi is back.',
            [
              ['copy', 'It comes back as a copy, and its last writes are compared'],
              ['main', 'It goes on where it stopped'],
            ],
            'copy',
            'What has Mumbai done in the meantime? And what does Delhi know about that?',
            {
              main: fail(2, 'Now there were two homes, and both took orders.', 'It still thinks that it’s noon. Whoever comes back must ask first who is in charge.', upset('asha', 'My order from two o’clock is gone')), // prettier-ignore
            },
            tiny(
              'You come back from a long holiday.',
              ['Ask what has happened', 'Wise.'],
              ['Go on with the plan from before', 'That was changed last week.'],
            ),
          ),
        ],
        waves: [
          { name: 'A normal day', play: glad('asha', 'All as it should be') },
          {
            name: 'Delhi goes dark',
            play: async (s) => {
              s.hide('delhi');
              s.show('xcable');
              s.text('tb', 'Home');
              await glad('ravi', 'My payment is there')(s);
            },
          },
          {
            name: 'Delhi comes back',
            play: async (s) => {
              s.show('delhi');
              s.hide('xcable');
              s.text('ta', 'Copy');
              s.text('tb', 'Home');
              await glad('asha', 'I noticed nothing')(s);
            },
          },
        ],
        passed: 'One home for each fact, waiting where it matters, and coming back politely.',
        say: REGION_SAY,
      },
    },
    {
      type: 'explain',
      title: '“So, do you want two regions?”',
      lead: 'For a shop with a hundred orders a day. Be honest.',
      good: 'No. It doubles the cost, and a second region that is never tested doesn’t work on the day you need it. I would keep a copy of the data in another place each night, and write down how to start again from it. If an hour of silence ever costs more than a second region, I’ll build it, and practise the switch each month.',
    },
    { type: 'say', title: 'And the whole answer, aloud', lines: REGION_SAY },
  ],
  twin: {
    title: 'A school with two buildings',
    lead: 'The list of pupils is kept in building A. Building B has a copy from last night. Today A has no power.',
    setup: async (s) => {
      s.text('ta', 'List');
      s.text('tb', 'Copy');
    },
    facts: [
      decide(
        'new',
        'Three new pupils come to B today.',
        [
          ['take', 'B takes over the list for today, and everybody is told'],
          ['none', 'They are sent home'],
        ],
        'take',
        'What does no answer cost, and what does an old list cost?',
        {
          none: fail(0, 'Three children stood in the rain.', 'A copy from last night is good enough to go on with.', upset('asha', 'But we moved here!')), // prettier-ignore
        },
        tiny('The captain is ill.', ['The second one leads today', 'And all know it.'], ['The ship stays', 'For a cold?']), // prettier-ignore
      ),
      decide(
        'back',
        'In the evening A has light again.',
        [
          ['join', 'A takes over B’s list, and compares what it wrote before noon'],
          ['old', 'A’s list counts, it’s the real one'],
        ],
        'join',
        'Who knows about the three new ones?',
        {
          old: fail(1, 'On Tuesday the three weren’t on any list.', 'The one who was away must learn what has happened.', upset('ravi', 'We were here yesterday!')), // prettier-ignore
        },
        tiny('You were ill for a week.', ['Copy the notes', 'Yes.'], ['Your own are the real ones', 'With a gap.']), // prettier-ignore
      ),
    ],
    waves: [
      { name: 'A morning without power', play: glad('asha', 'Welcome!') },
      { name: 'The evening', play: glad('ravi', 'All on the list') },
    ],
    passed: 'One leads, the other follows, and after a break they talk first.',
    say: REGION_SAY,
  },
};
