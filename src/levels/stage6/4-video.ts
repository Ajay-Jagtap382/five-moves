import { BUS, METRO, RULES, ride } from '../../engine/toys';
import type { Design, Level } from '../../engine/types';
import { decide, fail, glad, tiny, upset } from '../plays';
import { crowd, flood, inTurn, onMap, phones, scene, stops, trip } from '../stage5/map';

const SAY: Design['say'] = [
  { move: 'Ask', claim: 'How long are the videos, and live or not?' },
  { move: 'Follow', claim: 'Upload, make the qualities, store, watch.' },
  {
    move: 'Place',
    claim: 'Big files in a file store, facts in the database, copies near the people in a CDN.',
  },
  {
    move: 'Break',
    claim: 'The signal gets weak: the player goes on with the pieces it has,',
    reason: 'and asks for the next one in a lower quality.',
  },
  {
    move: 'Explain',
    claim: 'Small pieces,',
    reason:
      'because each can change its quality and be sent again alone. The cost is storage, about 64 MB for each minute.',
  },
];
const MAP = { cdn: true, files: true, queue: true, worker: true, names: { tdb: 'Facts' } };
const metro = ride(METRO, RULES.speed);
const bus = ride(BUS, RULES.speed);

const design = onMap(
  {
    title: 'From the camera to a phone in the metro',
    lead: 'A thousand hours of video come in each day, and 100,000 people watch at once.',
    setup: phones('▶ 0:00', '▶ 0:00'),
    facts: [
      decide(
        'shape',
        'How is a video stored?',
        [
          ['one', 'One file, in the best quality'],
          ['six', 'Small pieces of 4 seconds, in six qualities'],
          ['three', 'Small pieces of 4 seconds, in three qualities'],
          ['two', 'Small pieces of 4 seconds, in two qualities'],
        ],
        'three',
        'Why must a phone download the end of a film to watch the start?',
        {
          one: fail(0, 'In the metro it stopped after eight seconds.', 'The best quality needs 5 megabits a second, and the tunnel has 1. With one file, there is nothing smaller to ask for.', upset('asha', 'It just turns and turns')), // prettier-ignore
          six: fail(1, 'The disks were full in half of the time.', 'Each quality is stored for each video, and most videos are hardly ever watched. Three are enough to go down gently.', upset('ravi', 'More disks?!')), // prettier-ignore
        },
        tiny(
          'You send a friend a book of 500 pages, page by page.',
          ['He begins to read page 1', 'And if page 7 gets lost, send page 7.'],
          ['He waits for the whole book', 'And if it gets lost, all of it again.'],
        ),
        ['two'],
      ),
      decide(
        'where',
        'Where do the 100,000 people get the pieces?',
        [
          ['store', 'From the file store'],
          ['cdn', 'From a CDN, in a city near them'],
        ],
        'cdn',
        '100,000 people at 2.5 megabits a second are 250 gigabits. Through one door?',
        {
          store: fail(2, 'The file store couldn’t send 250 gigabits a second.', 'Watching is the big number here, not storing. Nearly all of it must come from copies near the people.', upset('ravi', 'It’s stuck', flood('x1', 's1', 's1'))), // prettier-ignore
        },
        tiny(
          'A baker in Pune sells to the whole country.',
          ['A small shop in each city', 'Fresh, and near.'],
          ['Everybody comes to Pune', 'What a crowd.'],
        ),
      ),
      decide(
        'hour',
        'Making all qualities of a long video takes an hour. What does the uploader see?',
        [
          ['low', 'The lowest quality is made first. After a few minutes it can be watched'],
          ['wait', '“Your video is ready in one hour”'],
        ],
        'low',
        'Must all three be ready at the same time?',
        {
          wait: fail(3, 'She uploaded it somewhere else.', 'Show something early, and make it better behind her back. And cut it into parts, so that many workers share the job.', upset('asha', 'One hour?!', stops('worker'))), // prettier-ignore
        },
        tiny(
          'Guests come, and the big dinner needs two hours.',
          ['Put some bread on the table', 'They are happy.'],
          ['Say nothing', 'They look at the empty table.'],
        ),
      ),
    ],
    waves: [
      { name: 'Asha watches in the metro', play: glad('asha', 'It never stopped', trip('cdn')) },
      { name: 'A year of uploads', play: glad('ravi', 'The disks are fine', trip('s1', 'files')) },
      { name: '100,000 people watch', play: inTurn(crowd('cdn'), glad('ravi', 'Smooth')) },
      { name: 'A long upload', play: glad('asha', 'It’s online already', trip('s1', 'queue', 'worker')) },
    ],
    passed: 'Small pieces, few qualities, close to the people, and the first one early.',
    others: [
      {
        name: 'Also right: two qualities',
        text: 'About a third less to store. When the signal falls, people see the picture jump. For a course with slides, that is fine.',
      },
    ],
    say: SAY,
    again: onMap(
      {
        title: 'A live class',
        lead: 'A teacher speaks, and 10,000 pupils listen now. What can’t you do early any more?',
        facts: [
          decide(
            'live',
            'When are the qualities made?',
            [
              ['now', 'While she speaks, in pieces of 2 seconds'],
              ['later', 'When the class is over, by a worker'],
            ],
            'now',
            'A pupil asks a question. When does the teacher hear about it?',
            {
              later: fail(0, 'At the end of the class the first pupil could watch.', 'Live means that nothing can wait. Short pieces, all made on the way, some seconds late.', upset('ravi', 'It’s over?')), // prettier-ignore
            },
          ),
        ],
        waves: [{ name: 'She speaks', play: glad('ravi', 'I can hear her', crowd('cdn')) }],
        passed: 'Same parts, no queue. The word “live” took it away.',
        say: SAY,
      },
      () => ({ cdn: true, files: true, names: { tdb: 'Facts' } }),
    ),
  },
  (p) => ({ ...MAP, cdn: p.where !== 'store' }),
);

export const video: Level = {
  id: '6.4',
  title: 'Video',
  place: 'net2',
  minutes: 45,
  fresh: 'Small pieces in several qualities, and a film that must not stop',
  steps: [
    {
      type: 'read',
      title: '“Design YouTube”',
      text: [
        'First you will be the player on a phone in the metro. You have 8 seconds of film saved, and a signal that comes and goes.',
        'Each piece holds 4 seconds. You choose its quality. A better one takes longer to fetch, and meanwhile the film goes on.',
      ],
      setup: scene({ cdn: true }, trip('cdn')),
      next: 'Get on the metro',
    },
    {
      type: 'film',
      title: 'Don’t let the film stop',
      lead: 'Low needs 1 megabit for each second of film, medium 2.5, high 5. The bars show the signal, and you see only two pieces ahead.',
      signals: METRO,
      points: 12,
      changes: 2,
      way: ['high', 'high', 'high', 'high', 'low', 'low', 'low', 'high', 'high', 'high'],
      hint: 'Go down before the tunnel, not in it. And go down only once.',
      done: 'It never stopped, and the picture was good. You did by hand what each video player does all day.',
    },
    {
      type: 'pick',
      title: 'Now write the rule for the player',
      lead: 'Which rule keeps the film going, in the metro and also in a bus with another signal?',
      options: [
        {
          label:
            'If the last piece took more than 4 seconds, one step down. Less than 2 seconds: one step up',
          right: true,
          says: `We tried it. Metro: never stopped, ${metro.points} points. Bus: never stopped, ${bus.points} points. The time of the last piece tells you about the signal before the tank is empty. It’s called **adaptive bitrate**.`,
        },
        {
          label: 'Always take the best, and wait if needed',
          says: 'We tried it: the film stopped, in the metro and in the bus.',
        },
        {
          label: 'Take the best, and go low when less than 4 seconds are saved',
          says: 'We tried it: it stopped in both. When the tank is nearly empty, it is too late to begin saving.',
        },
      ],
    },
    {
      type: 'sum',
      title: 'Numbers',
      lead: 'Three qualities: 5, 2.5 and 1 megabits for each second of film. 8 megabits are 1 megabyte.',
      sums: [
        {
          ask: 'One minute of film, all three qualities together: how many MB? 8.5 × 60 / 8',
          unit: 'MB',
          answer: 63.75,
          near: 0.08,
          low: '8.5 megabits a second, 60 seconds, 8 megabits in a megabyte.',
          high: 'Did you divide by 8?',
          means: 'About 64 MB for a minute.',
        },
        {
          ask: 'A thousand hours come in each day. How many TB is that? (64 MB × 60 × 1,000, and 1 TB is a million MB)',
          unit: 'TB',
          answer: 3.84,
          near: 0.1,
          low: '64 × 60 × 1,000 are 3,840,000 MB.',
          high: '64 × 60 × 1,000 are 3,840,000 MB.',
          means: 'About 3.8 TB, each day. So big files never go into the database.',
        },
        {
          ask: '100,000 people watch at 2.5 megabits a second. How many gigabits a second?',
          unit: 'gigabits',
          answer: 250,
          near: 0.05,
          low: '250,000 megabits. 1,000 megabits are a gigabit.',
          high: '250,000 megabits. 1,000 megabits are a gigabit.',
          means: '250. This is the biggest number of the whole system, and only a CDN can carry it.',
        },
      ],
    },
    { type: 'design', design },
    {
      type: 'pick',
      title: 'They push: “The upload breaks off at 90%”',
      lead: 'A film of 2 GB, over a weak line. The connection is gone, and comes back a minute later.',
      options: [
        {
          label: 'The phone asks which pieces have arrived, and sends only the missing ones',
          right: true,
          says: 'Right. The upload is cut into pieces, too. A piece that arrives twice does no harm, because it has a number.',
        },
        { label: 'It starts again from zero', says: 'With this line, it will never arrive.' },
        { label: 'The server keeps the line open and waits', says: 'The line is what broke.' },
      ],
    },
    {
      type: 'explain',
      title: '“How would you save money?”',
      lead: 'The client looks at the bill: storage and traffic. Where do you begin?',
      good: 'Most videos are hardly ever watched. So at first I make only the low quality, and the others when people come. Films that nobody has opened for months move to a slower, cheaper store. For the traffic I look at how often the CDN has a piece already, because each miss is paid twice.',
    },
    { type: 'say', title: 'And the whole answer, aloud', lines: SAY },
  ],
  twin: onMap(
    {
      title: 'A course with recorded lessons',
      lead: '300 lessons, watched on phones in villages with a weak signal. Pupils also want to watch without any net.',
      facts: [
        decide(
          'weak',
          'What helps most with a weak signal?',
          [
            ['low', 'A quality with little picture and good sound'],
            ['high', 'The best quality, it’s for learning'],
          ],
          'low',
          'It is a teacher at a blackboard. What must arrive?',
          {
            high: fail(0, 'They saw a wheel that turned, in the best quality.', 'If the sound arrives, they can learn. If it stops, they can’t.', upset('asha', 'It loads …')), // prettier-ignore
          },
          tiny(
            'A phone call from the mountains.',
            ['Voice only', 'You understand each other.'],
            ['With video', '“Hello? Hel… lo?”'],
          ),
        ),
        decide(
          'off',
          'How do they watch without the net?',
          [
            ['pieces', 'The app saves the pieces of tomorrow’s lesson at night'],
            ['never', 'They can’t'],
          ],
          'pieces',
          'When does the school have a good signal?',
          {
            never: fail(1, 'Half of the village stopped after a week.', 'Fetch it while there is a signal, and play it when there is none. It’s the full tank from the metro.', upset('ravi', 'No net again')), // prettier-ignore
          },
          tiny(
            'A long bus ride without a shop.',
            ['Buy bread before', 'Of course.'],
            ['Hope for a shop', 'Hungry.'],
          ),
        ),
      ],
      waves: [
        { name: 'A weak evening', play: glad('asha', 'I can hear her') },
        { name: 'No net at all', play: glad('ravi', 'Lesson 12 is here') },
      ],
      passed: 'Send what matters first, and fill the tank while you can.',
      say: SAY,
    },
    () => ({ cdn: true, files: true, names: { tdb: 'Lessons' } }),
  ),
};
