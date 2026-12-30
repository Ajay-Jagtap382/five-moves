// Seven short systems. Each uses parts that you know, and adds one idea.
import type { Design, Level } from '../../engine/types';
import { decide, fail, glad, tiny, upset } from '../plays';
import { crowd, flood, inTurn, onMap, phones, scene, stops, trip } from '../stage5/map';

// ---------------------------------------------------------------- 6.7

const LIMIT_SAY: Design['say'] = [
  { move: 'Follow', claim: 'Each request asks the bucket of its user before any work is done.' },
  {
    move: 'Place',
    claim: 'The buckets from 3.8 move into one shared memory,',
    reason: 'because three servers must agree on one count.',
  },
  { move: 'Break', claim: 'The shared memory is down. I choose by what a wrong “yes” would cost.' },
  {
    move: 'Explain',
    claim: 'One shared count,',
    reason: 'because three counts of ten make thirty. The cost is one short trip for each request.',
  },
];
export const sharedLimiter: Level = {
  id: '6.7',
  title: 'Rate limiter on many servers',
  place: 'net2',
  minutes: 20,
  fresh: 'A shared count, and what to do when it is down',
  steps: [
    {
      type: 'read',
      title: 'Ten requests a minute, and she made twenty',
      text: [
        'In 3.8 you built a bucket with tokens: ten requests a minute for each user, inside one program. Now two servers run it.',
        'These short systems take 20 minutes. Read, and before you tap, say your answer aloud.',
      ],
      setup: scene({ servers: 2 }, inTurn(trip('lb', 's1'), trip('lb', 's2'), phones('20 / 10', 'Shoe'))),
    },
    {
      type: 'design',
      design: onMap(
        {
          title: 'Ten for each user, on all servers together',
          lead: 'A load balancer sends each tap to either server. The same program runs on both.',
          facts: [
            decide(
              'count',
              'Where is the count?',
              [
                ['own', 'Each server counts for itself'],
                ['shared', 'In one fast memory that both use'],
                ['db', 'In the database'],
              ],
              'shared',
              'Two servers each allow ten. How many does she get?',
              {
                own: fail(0, 'She got twenty.', 'Ten from server 1 and ten from server 2. A limit is one number, so it needs one owner.', upset('ravi', 'That’s not ten', inTurn(trip('lb', 's1'), trip('lb', 's2')))), // prettier-ignore
                db: fail(0, 'The database was busier with counting than with orders.', 'Each request would become a write. For a number that is worth nothing after a minute.', upset('ravi', 'Slow', flood('xdb', 'db', 'lb', 's1', 'db'))), // prettier-ignore
              },
              tiny(
                'Two doors, at most ten people in the hall.',
                ['One counter that both doorkeepers see', 'Ten.'],
                ['Each counts at his own door', 'Twenty.'],
              ),
            ),
            decide(
              'step',
              'The server looks at the bucket and takes a token. How?',
              [
                ['two', 'Read the number, then write it back, one smaller'],
                ['one', 'Both in one step, inside the shared memory'],
              ],
              'one',
              'Two servers read “1 left” at the same moment.',
              {
                two: fail(1, 'With fifty taps at once she got fourteen.', 'It is seat 14 again: looking and taking must be one step. The shared memory can run a small program that does both.', upset('asha', 'I got more. Nice?')), // prettier-ignore
              },
              tiny(
                'One biscuit, two hands.',
                ['Take it if it’s there', 'One of them.'],
                ['Look first', 'Two hands in the tin.'],
              ),
            ),
          ],
          waves: [
            { name: 'She taps twenty times', play: glad('asha', '“Slow down, please”', phones('10 / 10')) },
            { name: 'Fifty taps in one moment', play: glad('ravi', 'Exactly ten') },
          ],
          passed: 'Your own bucket from 3.8, moved to a place that all can see.',
          say: LIMIT_SAY,
        },
        (p) => ({ servers: 2, cache: p.count === 'shared', names: { tcache: 'Buckets' } }),
      ),
    },
    {
      type: 'pick',
      title: 'The attack: “The shared memory is down”',
      lead: 'Two doors of your shop use the limiter: the page with products, and the login. What do you do?',
      options: [
        {
          label: 'Products: let them in, with a small limit in each server. Login: stop',
          right: true,
          says: 'Exactly. A few too many page views harm nobody. But a thief who may try a million passwords does. Choose by what a wrong yes costs.',
        },
        { label: 'Let everybody in everywhere', says: 'In that hour somebody tries a million passwords.' },
        { label: 'Stop everything', says: 'Your shop is closed because a counter is broken.' },
      ],
    },
    {
      type: 'explain',
      title: 'In your words: why shared, and what does it cost?',
      lead: 'Three sentences.',
      good: 'The limit is for the user, not for a server, so all servers must look at one count. I keep it in fast memory, because it is asked on each request and worth nothing after a minute. The cost is a short trip each time, and a plan for the day when that memory is down.',
    },
    { type: 'say', title: 'And the whole answer, aloud', lines: LIMIT_SAY },
  ],
  twin: onMap(
    {
      title: 'Five wrong PINs, then the card is blocked',
      lead: 'The bank has 300 cash machines.',
      facts: [
        decide(
          'where',
          'Who counts the wrong tries?',
          [
            ['bank', 'The bank, for each card'],
            ['machine', 'Each machine for itself'],
          ],
          'bank',
          'A thief can walk.',
          {
            machine: fail(0, 'He tried five PINs at each of 300 machines.', 'The limit is for the card. So the count lives with the card.', upset('asha', 'My money!')), // prettier-ignore
          },
          tiny('Three sweets for each child, two bowls.', ['Mother counts', 'Three.'], ['Each bowl counts', 'Six.']), // prettier-ignore
        ),
        decide(
          'down',
          'A machine can’t reach the bank.',
          [
            ['no', 'No money'],
            ['yes', 'It gives money, and tells the bank later'],
          ],
          'no',
          'What does a wrong yes cost?',
          {
            yes: fail(1, 'He cut the cable first.', 'If a thief can switch your check off, it isn’t one.', upset('ravi', 'Who took ₹10,000?')), // prettier-ignore
          },
          tiny('The guard is ill today.', ['The vault stays shut', 'Yes.'], ['Everybody may go in', 'Hm.']),
        ),
      ],
      waves: [
        { name: 'A thief with a stolen card', play: glad('asha', 'Blocked after five') },
        { name: 'The cable is cut', play: glad('ravi', 'Closed. Annoying, and right') },
      ],
      passed: 'The count lives with what it protects.',
      say: LIMIT_SAY,
    },
    () => ({ servers: 2, names: { tdb: 'Bank' } }),
  ),
};

// ---------------------------------------------------------------- 6.8

const NOTE_SAY: Design['say'] = [
  { move: 'Ask', claim: 'Which messages can’t wait? The login code.' },
  { move: 'Place', claim: 'Two queues with workers of their own: urgent and normal.' },
  { move: 'Break', claim: 'If the SMS company fails, urgent messages go to a second one.' },
  {
    move: 'Explain',
    claim: 'I split by how urgent it is,',
    reason:
      'because one line makes everything as slow as the largest job. The cost is workers that sometimes have nothing to do.',
  },
];
export const manyNotifications: Level = {
  id: '6.8',
  title: 'Notifications for everybody',
  place: 'net2',
  minutes: 20,
  fresh: 'Urgent first',
  steps: [
    {
      type: 'read',
      title: '“My login code came after half an hour”',
      text: [
        'The shop sends “SALE!” to ten million people. In the same minute Asha wants to log in and waits for her code. It stands in the queue, behind ten million sale messages.',
      ],
      setup: scene({ queue: true, worker: true }, upset('asha', 'Where is my code?', trip('s1', 'queue'))),
    },
    {
      type: 'sum',
      title: 'How long does she wait?',
      lead: 'Your workers send 5,000 messages a second.',
      sums: [
        {
          ask: 'Ten million sale messages: how many minutes?',
          unit: 'minutes',
          answer: 33.3,
          near: 0.12,
          low: '10,000,000 divided by 5,000, then by 60.',
          high: '10,000,000 divided by 5,000, then by 60.',
          means: 'About 33 minutes. Her code is valid for five.',
        },
      ],
    },
    {
      type: 'design',
      design: onMap(
        {
          title: 'The code arrives, whatever the sale does',
          lead: 'Ten million sale messages, and a few login codes each second.',
          facts: [
            decide(
              'lines',
              'How do messages wait?',
              [
                ['one', 'One queue, with ten times more workers'],
                ['two', 'Two queues, urgent and normal, each with its own workers'],
              ],
              'two',
              'What stands in front of the code?',
              {
                one: fail(0, 'It took 3 minutes in place of 33. Still too long for a code.', 'More workers make the line shorter, but the code still stands at its end.', upset('asha', 'Now?')), // prettier-ignore
              },
              tiny(
                'An ambulance in a traffic jam.',
                ['A lane of its own', 'It gets through.'],
                ['A wider road', 'Also full.'],
              ),
            ),
            decide(
              'want',
              'Ravi has switched off sale messages. When do you look at that?',
              [
                ['send', 'Just before sending'],
                ['list', 'When the list is made, the day before'],
              ],
              'send',
              'He switched it off this morning.',
              {
                list: fail(1, 'He got it, and wrote an angry letter.', 'The list was a copy from yesterday. What a person allows is checked at the last moment.', upset('ravi', 'I said no!')), // prettier-ignore
              },
              tiny(
                '“Please don’t ring, the baby sleeps”, says a note at the door since noon.',
                ['Look at the door before you ring', 'Quiet.'],
                ['Yesterday there was no note', 'Waaah!'],
              ),
            ),
          ],
          waves: [
            { name: 'Sale and a login', play: glad('asha', '4711. Thanks', phones('4711', 'SALE!')) },
            { name: 'Ravi doesn’t want any', play: glad('ravi', 'Peace') },
          ],
          passed: 'Two lines, and one last look before sending.',
          others: [
            {
              name: 'Also good: a second company for SMS',
              text: 'If the first one doesn’t answer, urgent messages go through the other. For sale messages it isn’t worth it.',
            },
          ],
          say: NOTE_SAY,
        },
        () => ({ queue: true, worker: true, names: { tqueue: 'Queues' } }),
      ),
    },
    {
      type: 'pick',
      title: 'The attack: “A worker dies after half of the ten million”',
      lead: 'Another one takes over. Who has got the message already?',
      options: [
        {
          label: 'Each message has an ID, such as “sale 12 for user 7”, and a sent one is noted',
          right: true,
          says: 'So a repeat is skipped. Now and then somebody still gets two, when the worker died between sending and noting. For a sale that’s fine.',
        },
        { label: 'Begin again from the start', says: 'Five million people get it twice, and half of them switch you off.' }, // prettier-ignore
        {
          label: 'Leave the rest',
          says: 'And the five million who got nothing? Somebody paid for this sale.',
        },
      ],
    },
    {
      type: 'explain',
      title: 'In your words: why two lines?',
      lead: 'Three sentences, with your number.',
      good: 'Ten million sale messages take about 33 minutes, and a login code is good for five. In one line the code waits behind the sale. So urgent messages get their own queue and their own workers, and those are sometimes idle, which is what I pay for.',
    },
    { type: 'say', title: 'And the whole answer, aloud', lines: NOTE_SAY },
  ],
  twin: onMap(
    {
      title: 'The printer in the hospital',
      lead: 'One printer. The office prints 4,000 pages of statistics. A doctor needs one page, now.',
      facts: [
        decide(
          'line',
          'How do you solve it?',
          [
            ['own', 'Urgent pages have a line of their own that always goes first'],
            ['fast', 'A printer that is twice as fast'],
          ],
          'own',
          'Where does the doctor’s page stand?',
          {
            fast: fail(0, 'He waited 20 minutes in place of 40.', 'Faster is nice. First is what he needs.', upset('ravi', 'One page!')), // prettier-ignore
          },
          tiny(
            'You have one question, and the man in front of you has forty.',
            ['“May I? Just one”', 'Done.'],
            ['He speaks faster', 'Still forty.'],
          ),
        ),
        decide(
          'all',
          'After a week everybody marks everything as urgent.',
          [
            ['who', 'Only some kinds are urgent, and the program decides'],
            ['trust', 'We ask people to be fair'],
          ],
          'who',
          'If all are urgent, who is?',
          {
            trust: fail(1, 'The statistics were urgent, too.', 'If all go first, nobody does. The rule must be in the system.', upset('ravi', 'Again 4,000 pages')), // prettier-ignore
          },
          tiny(
            'Everybody at the airport has a “priority” ticket.',
            ['Only families and the ill', 'It works.'],
            ['Everybody who says so', 'One long line.'],
          ),
        ),
      ],
      waves: [
        { name: 'A doctor in a hurry', play: glad('ravi', 'Thanks!') },
        { name: 'A week later', play: glad('ravi', 'Still works') },
      ],
      passed: 'A lane of its own, and a rule for who may use it.',
      say: NOTE_SAY,
    },
    () => ({ queue: true, worker: true, names: { tworker: 'Printer', ts1: 'Office' } }),
  ),
};

// ---------------------------------------------------------------- 6.9

const TYPE_SAY: Design['say'] = [
  { move: 'Ask', claim: 'How fast? Before she types the next letter.' },
  { move: 'Place', claim: 'For each beginning, a ready list of ten endings, kept in memory.' },
  { move: 'Break', claim: 'A new word is hot today, so a small list of the last hour is mixed in.' },
  {
    move: 'Explain',
    claim: 'I prepare the answers,',
    reason:
      'because everybody types the same beginnings. The cost is memory, and new words that come a little late.',
  },
];
export const suggestions: Level = {
  id: '6.9',
  title: 'Search suggestions',
  place: 'net2',
  minutes: 20,
  fresh: 'Ready answers for each beginning',
  steps: [
    {
      type: 'read',
      title: 'She types “ca”, and sees: cake, car, camera',
      text: [
        'The list must be there before the next letter: within a tenth of a second. Millions of people type at the same time, and each letter is a question.',
      ],
      setup: scene({ cache: true, names: { tcache: 'Beginnings' } }, phones('ca|', 'c|')),
    },
    {
      type: 'design',
      design: onMap(
        {
          title: 'Ten endings in a tenth of a second',
          lead: 'A billion old searches are stored. How do you find the ten most common ones that begin with “ca”?',
          facts: [
            decide(
              'when',
              'When are the ten found?',
              [
                ['live', 'When she types: count all searches that begin with “ca”'],
                ['ready', 'Each night a job makes the ten for each beginning, and puts them into memory'],
              ],
              'ready',
              'How many people type “ca” today, and how different are their answers?',
              {
                live: fail(0, 'It took nine seconds. She had typed “camera” long before.', 'Everybody who types “ca” gets the same answer. So make it once.', upset('asha', 'Too late', flood('xdb', 'db', 's1', 'db'))), // prettier-ignore
              },
              tiny(
                'All guests ask for the wifi password.',
                ['A sign on the wall', 'Done.'],
                ['Look it up for each', 'All evening.'],
              ),
            ),
            decide(
              'ask',
              'When does the phone ask?',
              [
                ['each', 'After each letter, at once'],
                ['pause', 'When she pauses for a moment, and it remembers what it has asked'],
              ],
              'pause',
              'She types “camera” in one second. Which of the six questions matter?',
              {
                each: fail(1, 'Six questions for one word, and the answers came in the wrong order.', 'Wait for a fifth of a second of silence. That is called **debouncing**, and it saves most of the questions.', upset('ravi', 'It jumps around', crowd('s1', 'cache'))), // prettier-ignore
              },
              tiny(
                'A waiter while you are still thinking.',
                ['He comes when you close the menu', 'Good.'],
                ['He asks after each page', 'Go away!'],
              ),
            ),
            decide(
              'bad',
              'Some searches are ugly, or have the name of a private person in them.',
              [
                ['filter', 'They are taken out before the list is made'],
                ['true', 'People did search for it, so show it'],
              ],
              'filter',
              'You say it now, not they.',
              {
                true: fail(2, 'His name, and next to it an ugly word. For all to see.', 'A suggestion is your voice. Words that can hurt somebody are removed before.', upset('ravi', 'Take that away!')), // prettier-ignore
              },
              tiny(
                'A parrot that repeats everything.',
                ['Don’t put it on the radio', 'Wise.'],
                ['Let it speak', 'Oh no.'],
              ),
            ),
          ],
          waves: [
            { name: 'She types “ca”', play: glad('asha', 'Camera!', phones('camera')) },
            { name: 'She types quickly', play: glad('ravi', 'Calm') },
            { name: 'An ugly search', play: glad('ravi', 'Nothing bad here') },
          ],
          passed: 'The work is done at night, and typing is only looking.',
          say: TYPE_SAY,
        },
        (p) => ({ cache: p.when === 'ready', worker: p.when === 'ready', jobs: p.when === 'ready', names: { tcache: 'Beginnings', tdb: 'Searches' } }), // prettier-ignore
      ),
    },
    {
      type: 'pick',
      title: 'The attack: “A storm has a name since an hour ago”',
      lead: 'Everybody searches for it. Your lists were made last night.',
      options: [
        {
          label: 'A small list of the last hour is made every few minutes, and mixed in',
          right: true,
          says: 'Yes. The big list stays as it is, and the small one is quick to make. Many systems have these two speeds.',
        },
        { label: 'We make the big list each minute', says: 'A billion searches, each minute, because of one word.' }, // prettier-ignore
        { label: 'Tomorrow it will be there', says: 'Tomorrow the storm is over.' },
      ],
    },
    {
      type: 'explain',
      title: 'In your words: why ready, and what is the price?',
      lead: 'Three sentences.',
      good: 'Everybody who types “ca” gets the same ten endings, and wants them in a blink. So a job makes them at night and keeps them in memory, by beginning. The price is memory, and that new words come late, so I mix in a small list of the last hour.',
    },
    { type: 'say', title: 'And the whole answer, aloud', lines: TYPE_SAY },
  ],
  twin: onMap(
    {
      title: 'A phone book on a small phone',
      lead: '3,000 names in a company. She types “ra”.',
      facts: [
        decide(
          'where',
          'Where do you search?',
          [
            ['phone', 'On the phone. The whole list is there'],
            ['server', 'On the server, with ready lists for each beginning'],
          ],
          'phone',
          '3,000 names are about as big as one photo.',
          {
            server: fail(0, 'You built a system for a billion searches, for 3,000 names.', 'How big is it really? The simplest thing that works wins.', upset('ravi', 'For a phone book?')), // prettier-ignore
          },
          tiny('Ten names on a sheet.', ['Look at the sheet', 'There.'], ['Build an index', 'Of ten names?']),
        ),
        decide(
          'left',
          'Somebody left the company yesterday.',
          [
            ['fetch', 'The phone fetches what has changed each morning'],
            ['never', 'The list came with the app'],
          ],
          'fetch',
          'A copy on a phone. How old may it be?',
          {
            never: fail(1, 'She called a man who left two years ago.', 'Each copy needs a way to become fresh.', upset('asha', 'Who is this?')), // prettier-ignore
          },
          tiny('A printed timetable.', ['New one each season', 'Fine.'], ['The one from 1998', 'No train.']),
        ),
      ],
      waves: [
        { name: 'She types “ra”', play: glad('asha', 'Ravi. There') },
        { name: 'The next morning', play: glad('asha', 'Up to date') },
      ],
      passed: 'First ask how big it is. Often the answer fits on the phone.',
      say: TYPE_SAY,
    },
    () => ({ names: { tdb: 'Names' } }),
  ),
};

// ---------------------------------------------------------------- 6.10

const SYNC_SAY: Design['say'] = [
  { move: 'Follow', claim: 'A file is cut into blocks, and only changed blocks are sent.' },
  { move: 'Place', claim: 'Each file has a version. Saving says: “I changed version 5.”' },
  {
    move: 'Break',
    claim: 'Two laptops changed version 5. The second is refused, and saved beside the first.',
  },
  {
    move: 'Explain',
    claim: 'I keep both,',
    reason: 'because nobody’s work may be thrown away. The cost is an extra file now and then.',
  },
];
export const fileSync: Level = {
  id: '6.10',
  title: 'File sync',
  place: 'net2',
  minutes: 20,
  fresh: 'Versions, and two people who change the same file',
  steps: [
    {
      type: 'read',
      title: '“Design Dropbox”',
      text: [
        'A file on her laptop shall also be on his. When she changes it, his changes too. Easy, until both are on a train without the net, and both write.',
      ],
      setup: scene({ files: true }, phones('v5', 'v5')),
    },
    {
      type: 'design',
      design: onMap(
        {
          title: 'One file, two laptops',
          lead: 'A report of 200 MB. She corrects one word.',
          setup: phones('v5', 'v5'),
          facts: [
            decide(
              'send',
              'What is sent?',
              [
                ['all', 'The whole file'],
                ['blocks', 'The file is cut into blocks of 4 MB. Only the changed block'],
              ],
              'blocks',
              'She changed one word. How much must travel?',
              {
                all: fail(0, '200 MB for one word, ten times an afternoon.', 'Cut it into blocks and give each a fingerprint, a hash. If the hash is the same, the other side has it already.', upset('asha', '3 hours left?!', crowd('s1', 'files'))), // prettier-ignore
              },
              tiny(
                'A mistake on page 7 of a book.',
                ['Send a new page 7', 'A minute.'],
                ['Print and send the book again', 'A week.'],
              ),
            ),
            decide(
              'both',
              'Both changed version 5 on the train. She saves first, it’s version 6 now. Then he saves.',
              [
                ['last', 'His is newer, so it replaces hers'],
                [
                  'keep',
                  'He says “I changed version 5”, but it’s 6. So his is saved beside it: “report (Ravi’s laptop)”',
                ],
                ['join', 'The program joins both texts'],
              ],
              'keep',
              'Both changed version 5. Which one is version 6?',
              {
                last: fail(1, 'Her afternoon was gone, without a word.', 'The last one wins, and the first one loses her work. Say which version you changed, and let the server refuse.', upset('asha', 'I wrote for four hours!')), // prettier-ignore
                join: fail(1, 'It was a picture. Now it is noise.', 'Joining is only right if you know the format, as with plain text or code. For all other files, keep both.', upset('ravi', 'What is this?')), // prettier-ignore
              },
              tiny(
                'Two children painted on the same sheet at the same time. How is that possible? You had copied it.',
                ['Hang up both', 'Both are happy.'],
                ['Throw one away', 'Tears.'],
              ),
            ),
          ],
          waves: [
            { name: 'She corrects one word', play: glad('asha', '2 seconds', trip('s1', 'files')) },
            { name: 'Both come out of the train', play: glad('asha', 'Both are here. Let me look', phones('v6', 'v6 + 1')) }, // prettier-ignore
          ],
          passed: 'Send little, and lose nothing.',
          say: SYNC_SAY,
        },
        () => ({ files: true, names: { tdb: 'Versions' } }),
      ),
    },
    {
      type: 'pick',
      title: 'The attack: “How does his laptop know that something changed?”',
      options: [
        {
          label: 'It keeps a line open, and the server says: “report, version 6”. Then it fetches the blocks',
          right: true,
          says: 'As in the chat. The message is tiny, and the big blocks come from the file store.',
        },
        { label: 'It fetches all files each minute', says: '40 GB, each minute, to find out that nothing happened.' }, // prettier-ignore
        { label: 'She sends him a mail', says: 'That is what people did before.' },
      ],
    },
    {
      type: 'explain',
      title: 'In your words: who wins, and why?',
      lead: 'Three sentences.',
      good: 'Nobody wins, I keep both. Whoever saves says which version was changed. If that isn’t the newest any more, the server refuses and saves it beside the other, so no work is lost, and a person decides.',
    },
    { type: 'say', title: 'And the whole answer, aloud', lines: SYNC_SAY },
  ],
  twin: onMap(
    {
      title: 'Your own progress in this game',
      lead: 'You play on the phone in the metro without the net, and on the laptop at home. Both have done different levels.',
      facts: [
        decide(
          'join',
          'Both meet again. What now?',
          [
            ['union', 'Join them: a level that is done on one side is done'],
            ['new', 'The newer one replaces the older one'],
          ],
          'union',
          'Here you know the format: a list of finished levels.',
          {
            new: fail(0, 'You had finished 3.4 in the metro. Now it’s open again.', 'Here joining is right, since “done” never becomes “not done”. This is how the game that you are playing works.', upset('asha', 'I did that already!')), // prettier-ignore
          },
          tiny(
            'Two shopping lists for one party.',
            ['Buy what is on either', 'All there.'],
            ['Take the newer list', 'No bread.'],
          ),
        ),
        decide(
          'where',
          'When is it saved?',
          [
            ['local', 'On the device first, then in the cloud'],
            ['cloud', 'In the cloud. Without the net you can’t play'],
          ],
          'local',
          'You are in a tunnel.',
          {
            cloud: fail(1, '“No connection. Please try again.”', 'Offline is normal on a phone. The device has its own copy, and the cloud joins them.', upset('ravi', 'But I’m on the train')), // prettier-ignore
          },
          tiny(
            'A diary.',
            ['Write it now, copy it at home', 'Yes.'],
            ['Remember it until you’re home', 'Hm.'],
          ),
        ),
      ],
      waves: [
        { name: 'Phone and laptop meet', play: glad('asha', 'Everything is there') },
        { name: 'In the tunnel', play: glad('ravi', 'It just works') },
      ],
      passed: 'When things only grow, joining is easy. Look for such data, it saves you a lot of trouble.',
      say: SYNC_SAY,
    },
    () => ({ names: { tdb: 'Cloud' } }),
  ),
};

// ---------------------------------------------------------------- 6.11

const CRAWL_SAY: Design['say'] = [
  {
    move: 'Follow',
    claim: 'Take an address, fetch the page, find new addresses in it, put them in the queue.',
  },
  { move: 'Place', claim: 'A queue, workers, and a store of addresses that we have seen.' },
  {
    move: 'Break',
    claim: 'A calendar makes a new address for each day, for ever. So each site has a limit.',
  },
  {
    move: 'Explain',
    claim: '“Have I seen this?” comes before each new address,',
    reason: 'because the web has circles. The cost is a big memory of addresses.',
  },
];
export const crawler: Level = {
  id: '6.11',
  title: 'Web crawler',
  place: 'net2',
  minutes: 20,
  fresh: '“Have I seen this page?”',
  steps: [
    {
      type: 'read',
      title: '“Design the program that reads the web for a search engine”',
      text: [
        'It fetches a page, finds the links in it, and fetches those. In Java it’s a loop and a queue. The web is only a bit bigger.',
      ],
      setup: scene({ queue: true, worker: true, part: 'The web' }, trip('s1', 'queue', 'worker')),
    },
    {
      type: 'design',
      design: onMap(
        {
          title: 'Read the web, and don’t get lost',
          lead: 'Page A links to B, and B links to A. And there are very small sites.',
          facts: [
            decide(
              'seen',
              'How do you know when to stop?',
              [
                ['never', 'The queue will be empty one day'],
                ['set', 'A store of all addresses that were seen. Only new ones go into the queue'],
              ],
              'set',
              'A links to B, B links to A.',
              {
                never: fail(0, 'It read the same two pages 40,000 times.', 'The web has circles. Look before you add, not after.', upset('ravi', 'It turns in circles', trip('s1', 'queue', 'worker'))), // prettier-ignore
              },
              tiny(
                'You walk through a maze.',
                ['Leave a mark at each corner', 'You find out.'],
                ['Just walk', 'Haven’t I been here?'],
              ),
            ),
            decide(
              'kind',
              'A small site of a village school has 5,000 pages.',
              [
                ['fast', '100 workers fetch it, done in a minute'],
                [
                  'slow',
                  'One queue for each site: one page at a time, with a pause. And first read what the site allows',
                ],
              ],
              'slow',
              'Whose computer does the work on the other side?',
              {
                fast: fail(1, 'The school’s site fell over. They called the police.', 'You are a guest. The file `robots.txt` says what you may read, and a pause leaves room for others.', upset('asha', 'Who did that?!', flood('xpart', 'part', 's1', 'part'))), // prettier-ignore
              },
              tiny(
                'A buffet at a friend’s house.',
                ['One plate, then a pause', 'You are invited again.'],
                ['Ten friends with ten plates', 'Never again.'],
              ),
            ),
            decide(
              'trap',
              'A calendar has a link “next day”. And the next day has one, too.',
              [
                ['limit', 'For each site a limit on pages and on depth'],
                ['seen', 'Nothing, we have the store of seen addresses'],
              ],
              'limit',
              'Is the page for 4 March 2950 an address that you have seen?',
              {
                seen: fail(2, 'It is in the year 3127 now, and still reading.', 'Each day is a new address. The store of seen ones doesn’t help here, only a limit does.', upset('ravi', 'What year is it?')), // prettier-ignore
              },
              tiny(
                'A child asks “why?”, for ever.',
                ['After the fifth: “Because.”', 'Bedtime.'],
                ['Answer each new question', 'It is morning.'],
              ),
            ),
          ],
          waves: [
            { name: 'Two pages in a circle', play: glad('ravi', 'Seen, seen, done') },
            { name: 'A small school', play: glad('asha', 'I didn’t even notice') },
            { name: 'A calendar without an end', play: glad('ravi', 'Enough of that site') },
          ],
          passed: 'Seen, polite, and with a limit. Three small rules around a queue.',
          say: CRAWL_SAY,
        },
        () => ({ queue: true, worker: true, part: 'School', names: { tdb: 'Seen' } }),
      ),
    },
    {
      type: 'pick',
      title: 'The attack: “Ten billion addresses don’t fit into memory”',
      options: [
        {
          label: 'A Bloom filter: a small table that says “surely new” or “probably seen”',
          right: true,
          says: 'It is tiny, and it never calls a seen address new. But sometimes it says “seen” about a new one, so you miss a few pages. For a crawler that’s fine. Say this price.',
        },
        { label: 'Forget the older half', says: 'Then you read half of the web again. And again.' },
        { label: 'Buy more memory', says: 'It’s possible, and many do it with several machines. But they want to hear if you know the cheaper way.' }, // prettier-ignore
      ],
    },
    {
      type: 'explain',
      title: 'In your words: which three rules, and why?',
      lead: 'Three sentences.',
      good: 'Before I add an address, I look if I have seen it, because the web has circles. I fetch from each site slowly and follow its rules, because I’m a guest there. And each site has a limit, because some make new pages for ever.',
    },
    { type: 'say', title: 'And the whole answer, aloud', lines: CRAWL_SAY },
  ],
  twin: onMap(
    {
      title: 'Collect the prices of 200 shops',
      lead: 'A site that compares prices visits 200 shops, each with thousands of products.',
      facts: [
        decide(
          'often',
          'How often do you look?',
          [
            ['learn', 'Often where prices change often, rarely elsewhere'],
            ['same', 'Everything each hour'],
          ],
          'learn',
          'When did the price of a wardrobe change last?',
          {
            same: fail(0, '95 of 100 visits found nothing new.', 'Remember when something changed last. That tells you when to come again.', upset('ravi', 'The bill!')), // prettier-ignore
          },
          tiny(
            'Your letter box.',
            ['Once a day', 'The post comes once.'],
            ['Every ten minutes', 'Still empty.'],
          ),
        ),
        decide(
          'no',
          'One shop says in its rules: please don’t.',
          [
            ['ok', 'Leave it out, or ask them'],
            ['hide', 'Come with another name'],
          ],
          'ok',
          'You are a guest.',
          {
            hide: fail(1, 'A letter from their lawyer.', 'A “no” is an answer. Often they have a file with all prices and are glad to give it.', upset('asha', 'Oh.')), // prettier-ignore
          },
          tiny('A sign: “No photos”.', ['Put the camera away', 'Yes.'], ['Take them secretly', 'Really?']),
        ),
      ],
      waves: [
        { name: 'A normal week', play: glad('ravi', 'Few visits, fresh prices') },
        { name: 'A shop says no', play: glad('asha', 'They sent us a file') },
      ],
      passed: 'Come as often as it’s worth it, and only where you are welcome.',
      say: CRAWL_SAY,
    },
    () => ({ queue: true, worker: true, part: 'Shops' }),
  ),
};

// ---------------------------------------------------------------- 6.12

const LEDGER_SAY: Design['say'] = [
  { move: 'Follow', claim: 'Write “started”, ask the bank, write the result.' },
  { move: 'Place', claim: 'A ledger: at least two rows for each payment, and together they are zero.' },
  {
    move: 'Break',
    claim: 'My server dies after the bank said yes.',
    reason: 'The row says “started”, so a job asks the bank and finishes it.',
  },
  {
    move: 'Explain',
    claim: 'Two rows, and never change one,',
    reason: 'because then the sum shows each mistake. The cost is more rows, and a job that checks.',
  },
];
export const ledger: Level = {
  id: '6.12',
  title: 'Payments',
  place: 'net2',
  minutes: 25,
  fresh: 'A ledger that must add up',
  steps: [
    {
      type: 'read',
      title: '“₹40,000 are missing. Where did they go?”',
      text: [
        'A company moves money between customers and shops. Each account has a column `balance`. Last night the sum of all balances was ₹40,000 smaller than the evening before.',
        'Nobody can say why, since the old numbers were written over.',
      ],
      setup: scene({ bank: 'Bank' }, phones('₹1,000', '₹500')),
    },
    {
      type: 'design',
      design: onMap(
        {
          title: 'Money can’t vanish',
          lead: 'Asha pays Ravi ₹300. A year later somebody asks what happened.',
          setup: phones('₹1,000', '₹500'),
          facts: [
            decide(
              'how',
              'What do you write?',
              [
                ['balance', 'Her balance: 700. His balance: 800'],
                ['one', 'One row: “Asha paid 300”'],
                ['two', 'Two rows: Asha −300, Ravi +300. A balance is the sum of the rows'],
              ],
              'two',
              'Money can’t appear or vanish. How would your tables show it, if it did?',
              {
                balance: fail(0, 'It says 700. Why? Nobody knows.', 'You wrote over the past. With rows, each number has a story.', upset('asha', 'It was more yesterday!')), // prettier-ignore
                one: fail(1, 'It left her, and arrived nowhere.', 'One side alone can’t be checked. With two rows, the sum of everything must be zero, always. It’s called **double entry**, and it’s 500 years old.', upset('ravi', 'I got nothing')), // prettier-ignore
              },
              tiny(
                'You lend a friend ₹100.',
                ['Both write it down', 'Two books that must agree.'],
                ['Only he writes it', 'Ask him later …'],
              ),
            ),
            decide(
              'wrong',
              'It was a mistake: 300 should have been 30.',
              [
                ['edit', 'Change 300 to 30 in both rows'],
                ['new', 'Add two new rows: +270 and −270'],
              ],
              'new',
              'She has a mail that says 300.',
              {
                edit: fail(2, 'Her mail says 300, the table says 30. Who is lying?', 'What happened, happened. A correction is a new event, so it gets new rows.', upset('asha', 'Look, here it says 300!')), // prettier-ignore
              },
              tiny(
                'A mistake in a diary.',
                ['Write today: “Yesterday I was wrong”', 'Honest.'],
                ['Tear out the page', 'What was on it?'],
              ),
            ),
          ],
          waves: [
            {
              name: '“What happened in March?”',
              play: glad('asha', '−300, on the 4th', phones('₹700', '₹800')),
            },
            { name: 'The nightly sum', play: glad('ravi', 'Zero. As it should be') },
            { name: 'A mistake is corrected', play: glad('asha', 'I can see both', phones('₹970', '₹530')) },
          ],
          passed: 'Rows that never change, and a sum that must be zero. Now a mistake can’t hide.',
          say: LEDGER_SAY,
        },
        () => ({ bank: 'Bank', names: { tdb: 'Ledger' } }),
      ),
    },
    {
      type: 'write',
      title: 'A balance is a sum',
      lead: 'The table `entries` has `account` and `amount`. The start is there. Write the end for account 7.',
      before: 'SELECT SUM(amount)',
      after: '',
      indent: '',
      accept: [/^FROM entries WHERE account=7;$/i],
      slips: [
        { test: /^FROM entries;?$/i, says: 'That is the sum of all accounts. It should be zero, by the way. Which account?' }, // prettier-ignore
        { test: /^WHERE/i, says: 'First: from which table?' },
        { test: /==/, says: 'In SQL one `=` compares.' },
        { test: /7$/, says: 'Nearly. The line ends with a `;`.' },
      ],
      hint: 'FROM the table, WHERE it’s account 7.',
      answer: 'FROM entries WHERE account = 7;',
      means: 'And without the WHERE it must be 0. One line that checks the whole company each night.',
    },
    {
      type: 'pick',
      title: 'The attack: “The bank says yes, and your server dies before it saves that”',
      options: [
        {
          label:
            'Before asking, the payment was saved as “started”, with its key. A job asks the bank about that key',
          right: true,
          says: 'It is 5.5 again. A crash must leave a trace. And each night all payments are compared with the bank’s own list.',
        },
        { label: 'Ask her if she paid', says: 'She did. And she wants her shoes.' },
        { label: 'Start again with a new payment', says: 'Now she has paid twice.' },
      ],
    },
    {
      type: 'explain',
      title: 'In your words: why two rows?',
      lead: 'Explain it to somebody who only knows a column `balance`.',
      good: 'If I only change a number, nobody can say later why it is what it is. So I write rows: minus from one account, plus to another. Together they are zero, so if the sum of everything isn’t zero, I know that something is wrong, and I can find the row. The cost is more rows and a job that checks.',
    },
    { type: 'say', title: 'And the whole answer, aloud', lines: LEDGER_SAY },
  ],
  twin: onMap(
    {
      title: 'Points in a coffee shop',
      lead: 'Each coffee gives 10 points, and 100 points are a free coffee.',
      facts: [
        decide(
          'how',
          'What do you write?',
          [
            ['rows', 'A row for each change: +10, +10, −100'],
            ['number', 'One number for each customer'],
          ],
          'rows',
          '“I had 120, and now I have 20!”',
          {
            number: fail(0, 'It says 20. She says 120. And now?', 'With rows you see it: free coffee on Tuesday. Points are money for the customer.', upset('asha', 'You stole my points!')), // prettier-ignore
          },
          tiny('A score in a card game.', ['Write each round', 'Everybody can check.'], ['Only the total', '“You’re cheating!”']), // prettier-ignore
        ),
        decide(
          'twice',
          'The till sends “+10” twice, since the answer got lost.',
          [
            ['key', 'Each row has the number of the receipt, and it may exist only once'],
            ['ok', 'Ten points, who cares'],
          ],
          'key',
          'You know this one.',
          {
            ok: fail(1, 'Somebody found out how to do it on purpose.', 'What can be repeated for free will be repeated.', upset('ravi', '400 free coffees?!')), // prettier-ignore
          },
          tiny('A stamp on a card.', ['One stamp for each receipt', 'Fair.'], ['“Did I stamp already?”', 'Free coffee!']), // prettier-ignore
        ),
      ],
      waves: [
        { name: 'She asks about Tuesday', play: glad('asha', 'Oh, right. The free one') },
        { name: 'The till tries again', play: glad('ravi', 'Ten points, once') },
      ],
      passed: 'Whatever people count, write down each change, once.',
      say: LEDGER_SAY,
    },
    () => ({ names: { ts1: 'Till', tdb: 'Points' } }),
  ),
};

// ---------------------------------------------------------------- 6.13

const JOB_SAY: Design['say'] = [
  { move: 'Follow', claim: 'A worker takes a job with one conditional update, and works.' },
  { move: 'Place', claim: 'The job has an end time for the worker: a lease. While he works, he makes it longer.' }, // prettier-ignore
  { move: 'Break', claim: 'He stops. The lease ends, and another one takes the job. So it may run twice.' },
  {
    move: 'Explain',
    claim: 'A lease and not a lock,',
    reason:
      'because a dead worker can’t unlock. The cost is that some jobs run twice, so I make them safe to repeat.',
  },
];
export const jobScheduler: Level = {
  id: '6.13',
  title: 'Job scheduler',
  place: 'net2',
  minutes: 25,
  fresh: 'A lease: a lock that ends by itself',
  steps: [
    {
      type: 'read',
      title: '“Run this job each night at two”',
      text: [
        'Thousands of jobs: reports, backups, reminders. Each has a time. Many workers look for jobs that are due.',
        'With one worker it’s an alarm clock. With many there are two questions: who takes it, and what if he falls asleep?',
      ],
      setup: scene({ worker: true, jobs: true, names: { tdb: 'Jobs' } }, trip('s1', 'db')),
    },
    {
      type: 'design',
      design: onMap(
        {
          title: 'Each job runs, and nobody holds it for ever',
          lead: 'It’s two o’clock. Three workers see job 12.',
          facts: [
            decide(
              'take',
              'How does a worker take a job?',
              [
                ['look', 'He reads the list, takes the first one, and begins'],
                ['cond', '“Set job 12 to mine, only if nobody has it”'],
              ],
              'cond',
              'Three workers read the same list in the same second.',
              {
                look: fail(0, 'The report was sent three times.', 'All three saw it. Looking and taking must be one step, as with seat 14.', upset('ravi', 'Three reports?')), // prettier-ignore
              },
              tiny(
                'Jobs on slips of paper on a wall.',
                ['Take the slip down', 'Now it’s yours.'],
                ['Read it and go', 'Two others read it, too.'],
              ),
            ),
            decide(
              'dies',
              'A worker takes job 12, and his machine dies.',
              [
                ['lock', 'The job stays locked until he unlocks it'],
                [
                  'lease',
                  'It’s his for 60 seconds. While he works, he makes it longer. If he stops, it ends',
                ],
              ],
              'lease',
              'Can a dead worker unlock anything?',
              {
                lock: fail(1, 'No backup for nine days. The job was “running”.', 'A lock waits for somebody who will never come. A **lease** ends by itself.', upset('ravi', 'Since when?!', stops('worker'))), // prettier-ignore
              },
              tiny(
                'A towel on a chair at the pool.',
                ['After an hour it may be taken away', 'Fair.'],
                ['It stays until he comes', 'He went home on Sunday.'],
              ),
            ),
            decide(
              'slow',
              'He wasn’t dead, only slow. The lease ended, a second one does the job. Now the first wakes up and saves his old result.',
              [
                [
                  'number',
                  'Each lease has a number that grows. The store takes no result with an older number',
                ],
                ['fine', 'That can’t happen'],
              ],
              'number',
              'How can the store know which one is allowed?',
              {
                fine: fail(2, 'The old result replaced the new one.', 'A long pause looks just like death. So give each lease a rising number, a **fencing token**, and refuse the older one.', upset('asha', 'Yesterday’s numbers?')), // prettier-ignore
              },
              tiny(
                'A new captain takes over the ship. The old one still shouts orders.',
                ['Follow order number 8, not 7', 'Clear.'],
                ['Follow whoever shouts last', 'Rocks!'],
              ),
            ),
          ],
          waves: [
            { name: 'Two o’clock', play: glad('ravi', 'One report') },
            { name: 'A worker dies', play: glad('ravi', 'A minute late. Fine', stops('worker')) },
            { name: 'A sleeper wakes up', play: glad('asha', 'The right numbers') },
          ],
          passed: 'Take it in one step, keep it for a while, and count the owners.',
          say: JOB_SAY,
        },
        () => ({ worker: true, jobs: true, names: { tdb: 'Jobs' } }),
      ),
    },
    {
      type: 'pick',
      title: 'The attack: “So a job can run twice. Is that all right?”',
      lead: 'Job 12 sends the salary to 300 people.',
      options: [
        {
          label: 'Only if the job is safe to repeat: each payment has a key, “salary, December, user 7”',
          right: true,
          says: 'Right. You can’t promise “exactly once” for running. You can promise that a second run changes nothing.',
        },
        { label: 'It’s very rare', says: '300 double salaries, very rarely.' },
        { label: 'We make sure that it runs exactly once', says: 'How? A worker can die at any line. Interviewers love to hear you explain why that can’t be promised.' }, // prettier-ignore
      ],
    },
    {
      type: 'explain',
      title: 'In your words: lock or lease?',
      lead: 'Three sentences.',
      good: 'With a lock, a dead worker keeps the job for ever, because nobody else may open it. A lease ends by itself, so another one can go on. The price is that a slow worker and a new one may both run it, so the job must be safe to repeat.',
    },
    { type: 'say', title: 'And the whole answer, aloud', lines: JOB_SAY },
  ],
  twin: onMap(
    {
      title: 'Night watch in a museum',
      lead: 'Each hour somebody walks through all rooms. Four guards, one round each hour.',
      facts: [
        decide(
          'who',
          'Who takes the round at three?',
          [
            ['board', 'Whoever writes a name on the board first. One line for each round'],
            ['talk', 'They will see'],
          ],
          'board',
          'Four guards, one round.',
          {
            talk: fail(0, 'At three nobody went. Each thought that another one did.', 'One place that says who. Then it’s either somebody, or visibly nobody.', upset('ravi', 'I thought you …')), // prettier-ignore
          },
          tiny(
            'Who brings the cake?',
            ['A list with names', 'One cake.'],
            ['“Somebody”', 'No cake. Or five.'],
          ),
        ),
        decide(
          'asleep',
          'The guard sits down in room 4 and falls asleep.',
          [
            ['check', 'He presses a button in each room. If none comes for 20 minutes, another one goes'],
            ['wait', 'Wait until he’s back'],
          ],
          'check',
          'How do the others notice?',
          {
            wait: fail(1, 'In the morning a painting was gone.', 'Silence must mean something. That is a lease: speak up, or somebody else takes over.', upset('asha', 'Where’s the painting?')), // prettier-ignore
          },
          tiny('A diver in the sea.', ['He pulls the rope each minute', 'He’s fine.'], ['He’ll come up', 'Will he?']), // prettier-ignore
        ),
      ],
      waves: [
        { name: 'Three o’clock', play: glad('ravi', 'It’s my round') },
        { name: 'One falls asleep', play: glad('asha', 'All paintings are there') },
      ],
      passed: 'A name on the board, and a sign of life.',
      say: JOB_SAY,
    },
    () => ({ worker: true, jobs: true, names: { tworker: 'Guard', tdb: 'Board' } }),
  ),
};
