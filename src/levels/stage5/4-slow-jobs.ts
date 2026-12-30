import type { Design, Level } from '../../engine/types';
import { decide, fail, glad, tiny, upset } from '../plays';
import { crowd, inTurn, onMap, scene, stops, trip } from './map';

const SAY: Design['say'] = [
  { move: 'Ask', claim: 'What must be done before I say “thank you”? Only the order.' },
  { move: 'Follow', claim: 'Save the order, put a job in the queue, answer. A worker makes the invoice and sends the mail.' }, // prettier-ignore
  { move: 'Place', claim: 'A queue, a worker, and a side place for jobs that failed five times.' },
  {
    move: 'Break',
    claim: 'A worker dies after the mail and before it says “done”, so the job comes again.',
    reason: 'So each job has a number, and I give it to the mail company, which refuses the same one twice.',
  },
  {
    move: 'Explain',
    claim: 'A queue,',
    reason: 'because the buyer needn’t wait. The cost is that work is late, and sometimes done twice.',
  },
];
const parts = (p: Record<string, string>) => ({
  servers: p.where === 'server' ? 2 : 1,
  queue: p.where === 'queue',
  worker: p.where === 'queue' || p.where === 'table',
  jobs: p.where === 'table',
  side: p.bad === 'side' && p.where === 'queue',
});

const design = onMap(
  {
    title: 'She waits five seconds for “Thank you”',
    lead: 'The order takes 0.1 seconds, the invoice 2, the mail 3. She may wait half a second. They can pay 10 coins.',
    facts: [
      decide(
        'where',
        'Who makes the invoice and sends the mail?',
        [
          ['same', 'The server, before it answers'],
          ['server', 'The same, but with a second server: 3 coins'],
          ['queue', 'A worker, who takes jobs from a queue: 2 coins'],
          ['table', 'A worker, who takes jobs from a table in the database: 1 coin'],
        ],
        'queue',
        'Does she need the invoice before she leaves the page?',
        {
          same: fail(0, 'She waited 5.1 seconds, and tapped again.', 'Two of the three things could happen after she is gone.', upset('asha', 'Is it stuck?', trip('s1', 'db'))), // prettier-ignore
          server: fail(0, 'She waited 5.1 seconds, on another server.', 'More servers can serve more people. Each one of them still waits just as long.', upset('asha', 'Is it stuck?', trip('lb', 's2', 'db'))), // prettier-ignore
        },
        tiny(
          'A photo lab. Printing takes an hour.',
          ['“We’ll call you when it is ready”', 'You go and have a coffee.'],
          ['Everybody waits at the counter', 'What a queue. The other kind.'],
        ),
        ['table'],
      ),
      decide(
        'bad',
        'One job is broken: a mail to “asha@@”. It fails each time.',
        [
          ['forever', 'Try until it works'],
          ['side', 'After five tries, put it aside, and a person looks at it'],
          ['drop', 'After one try, throw it away'],
        ],
        'side',
        'It failed five times. Will the sixth help?',
        {
          forever: fail(1, 'All day the worker tried the same mail. 3,000 good ones wait behind it.', 'One bad job blocks the line. It needs a place of its own, which is called a **dead-letter queue**.', upset('ravi', 'Where is my invoice?', inTurn(trip('s1', 'queue', 'worker'), stops('worker')))), // prettier-ignore
          drop: fail(1, 'The mail company had a hiccup. 200 invoices are gone for ever.', 'Many failures go away by themselves. Try a few times, a little later each time.', upset('ravi', 'Where is my invoice?')), // prettier-ignore
        },
        tiny(
          'A key doesn’t turn in the lock. Behind you, ten people wait.',
          ['Try a few times, then step aside', 'The others go in.'],
          ['Try until it opens', 'Ten people hate you.'],
        ),
      ),
      decide(
        'twice',
        'A worker sends the mail and dies before saying “done”. The queue gives the job to another one.',
        [
          ['number', 'Each job has a number, and the mail company refuses the same one twice'],
          ['trust', 'That never happens'],
        ],
        'number',
        'How can anybody notice that it is the same job?',
        {
          trust: fail(2, 'Ravi got the same invoice twice, and called: “Must I pay twice?”', 'The queue can’t know if the mail went out. To be safe, it gives the job again. So the same job may always come twice.', upset('ravi', 'Two invoices?!', inTurn(trip('s1', 'queue', 'worker'), stops('worker')))), // prettier-ignore
        },
        tiny(
          'You get two letters. Is it one order or two?',
          ['Look at the order number', 'The same, so throw one away.'],
          ['Two letters, two orders', 'Now you have two sofas.'],
        ),
      ),
    ],
    waves: [
      { name: 'Asha orders', play: glad('asha', '0.1 seconds!', trip('s1', 'db')) },
      { name: 'A broken job', play: glad('ravi', 'My invoice came', crowd('s1', 'queue')) },
      { name: 'A worker dies in the middle', play: glad('ravi', 'One mail. Good', stops('worker')) },
    ],
    passed: 'She leaves after 0.1 seconds, and the rest happens behind her back.',
    others: [
      {
        name: 'Also right: a table of jobs',
        text: 'The jobs are rows in your database, and a worker looks every few seconds. One part less, and the order and its job are saved in one transaction. With very many jobs, a real queue is better.',
      },
    ],
    say: SAY,
    again: onMap(
      {
        title: 'The photo lab',
        lead: 'A wedding album takes an hour to print, a passport photo ten seconds. Both are in one line.',
        facts: [
          decide(
            'line',
            'A man needs his passport photo now, and an album is in front of him.',
            [
              ['one', 'First come, first served'],
              ['two', 'Two queues: small and large, each with a worker'],
            ],
            'two',
            'How long does he wait for ten seconds of work?',
            {
              one: fail(0, 'He waited an hour for ten seconds of work, and missed his train.', 'Never let a large job stand in front of small ones.', upset('ravi', 'My train!')), // prettier-ignore
            },
          ),
        ],
        waves: [{ name: 'A passport photo, please', play: glad('ravi', 'That was quick') }],
        passed: 'Two kinds of work, two queues. You will use it again when you design YouTube.',
        say: SAY,
      },
      () => ({ queue: true, worker: true }),
    ),
  },
  parts,
  10,
);

export const slowJobs: Level = {
  id: '5.4',
  title: 'Slow jobs',
  place: 'net2',
  minutes: 30,
  fresh: 'A queue, and workers',
  steps: [
    {
      type: 'read',
      title: '“I tapped, and nothing happened”',
      text: [
        'After an order, the server makes an invoice and sends a mail. Only then does it say “Thank you”. Asha waits five seconds and taps again.',
        'A **queue** is a line of jobs. The server puts a job at the end and goes on. A **worker** is a program that takes jobs from the front, one after the other. Each of them costs 1 coin.',
      ],
      setup: scene({ queue: true, worker: true }, trip('s1', 'queue', 'worker')),
    },
    {
      type: 'follow',
      move: 'Follow',
      stops: [
        {
          title: 'She taps “Buy”',
          question: 'What must be done before you say “Thank you”?',
          options: [
            { label: 'the order is saved', right: true },
            { label: 'the mail is sent', says: 'If the mail comes ten seconds later, will she be angry?' },
            { label: 'the invoice is made', says: 'She will look at it tonight, or never.' },
          ],
          play: scene({}, trip('s1', 'db')),
        },
        {
          title: 'The order is saved',
          question: 'And the invoice?',
          options: [
            { label: 'a job goes into the queue, then the server answers', right: true },
            { label: 'the server does it quickly', says: '“Quickly” is two seconds.' },
          ],
          play: scene({ queue: true }, trip('s1', 'queue')),
        },
        {
          title: 'A job is in the queue',
          question: 'Who does it?',
          options: [
            { label: 'a worker, when it has time', right: true },
            { label: 'her phone', says: 'She has closed the app.' },
          ],
          play: scene({ queue: true, worker: true }, trip('s1', 'queue', 'worker')),
        },
      ],
    },
    {
      type: 'trim',
      title: 'A friend has built it: 13 coins',
      lead: 'The shop has 10 orders a minute, and a job takes 5 seconds. Take away what it doesn’t need.',
      parts: [
        { name: 'Server', note: '3 coins', needed: true, says: 'And who answers the phone?' },
        { name: 'Database', note: '4 coins', needed: true, says: 'The orders live there.' },
        {
          name: 'Queue',
          note: '1 coin',
          needed: true,
          says: 'Without it, the job is lost when a worker is busy.',
        },
        { name: 'Second queue', note: '1 coin', needed: false, says: 'All jobs here are small, so one line is enough.' }, // prettier-ignore
        { name: 'Worker', note: '1 coin', needed: true, says: 'Somebody must do the work.' },
        {
          name: 'Second worker',
          note: '1 coin',
          needed: false,
          says: 'One can do 12 jobs a minute, and 10 come.',
        },
        { name: 'Third worker', note: '1 coin', needed: false, says: 'It would sleep all day.' },
        {
          name: 'Cache',
          note: '1 coin',
          needed: false,
          says: 'Nobody reads the same invoice twice a second.',
        },
      ],
      hint: 'Which part would nobody miss?',
      done: 'Smaller, and nothing is missing.',
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'sum',
      move: 'Break',
      title: 'Festival week. Does one worker keep up?',
      lead: 'Now 20 orders come each minute. A job still takes 5 seconds.',
      sums: [
        {
          ask: 'How many jobs can one worker do in a minute?',
          unit: 'jobs',
          answer: 12,
          near: 0.01,
          low: '60 seconds, 5 for each job.',
          high: '60 seconds, 5 for each job.',
          means: '12. But 20 come. The queue grows by 8 each minute, all day.',
        },
        {
          ask: 'So how many workers do you need?',
          unit: 'workers',
          answer: 2,
          near: 0.01,
          low: 'One does 12, and 20 come.',
          high: 'Two do 24. That is enough for 20.',
          means:
            'Two. A queue hides a short crowd, but it can’t hide that you are too slow. Watch the age of the oldest job.',
        },
      ],
    },
    {
      type: 'explain',
      move: 'Explain',
      title: '“The order is saved, and then the queue is down”',
      lead: 'The job never got into the queue. So no invoice, ever. What do you do?',
      good: 'I save the job in the same transaction as the order, in a small table. Either both are there, or neither. Another program moves the jobs from that table to the queue, and tries again until it works. That table is called an outbox.',
    },
    { type: 'say', title: 'And the whole answer, aloud', lines: SAY },
  ],
  twin: onMap(
    {
      title: 'A video of the school play',
      lead: 'Parents upload videos. Making them small enough for a phone takes ten minutes.',
      facts: [
        decide(
          'when',
          'What does the parent see after the upload?',
          [
            ['now', '“Got it. We’ll tell you when it’s ready”'],
            ['wait', 'A wheel that turns for ten minutes'],
          ],
          'now',
          'What must be done while the parent waits?',
          {
            wait: fail(0, 'After three minutes she closed the page, and all was lost.', 'Take the video, save it, say thanks. The rest is a job.', upset('asha', 'Forget it')), // prettier-ignore
          },
          tiny(
            'You bring your bike to be repaired.',
            ['They take it, and call you', 'You go home.'],
            ['You stand beside it', 'For two days.'],
          ),
        ),
        decide(
          'dies',
          'A worker dies after nine minutes.',
          [
            ['again', 'The job goes back into the line'],
            ['gone', 'The parent must upload it again'],
          ],
          'again',
          'The video is saved. Who still knows that there is something to do?',
          {
            gone: fail(1, '“Please upload again.” Nobody did.', 'A job stays in the queue until somebody says “done”. That is what a queue is for.', upset('asha', 'Again?!', stops('worker'))), // prettier-ignore
          },
          tiny(
            'A baker falls ill with a cake half done.',
            ['Another one takes the order from the wall', 'The note still hangs there.'],
            ['The note was thrown away when he started', 'What cake?'],
          ),
        ),
      ],
      waves: [
        { name: 'The upload', play: glad('asha', 'Done already?', trip('s1', 'queue')) },
        { name: 'A worker dies', play: glad('asha', 'It’s ready. Nice', stops('worker')) },
      ],
      passed: 'Take it, say thanks, do it later. And a job is only gone when somebody says “done”.',
      say: SAY,
    },
    () => ({ queue: true, worker: true }),
  ),
};
