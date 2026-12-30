import type { Design, Level } from '../../engine/types';
import { decide, fail, glad, tiny, upset } from '../plays';
import { crowd, flood, inTurn, onMap, phones, scene, stops, trip } from '../stage5/map';

const SAY: Design['say'] = [
  { move: 'Ask', claim: 'Newest first, or ranked? How late may a post appear?' },
  { move: 'Follow', claim: 'One post, from the writer to every reader.' },
  { move: 'Place', claim: 'The post is saved once. Each reader has a ready list with its number.' },
  { move: 'Break', claim: 'A celebrity posts, and preparing would mean ten million changes.' },
  {
    move: 'Explain',
    claim: 'I prepare lists for most people,',
    reason:
      'because reading is far more common. Posts of celebrities I fetch when somebody reads. The cost is two ways to do one thing.',
  },
];
const MAP = {
  servers: 2,
  db: 'big' as const,
  cache: true,
  queue: true,
  worker: true,
  names: { tcache: 'Lists' },
};

const design = onMap(
  {
    title: 'When is the feed made?',
    lead: 'A feed is opened 580 times a second, and 12 posts are written. A normal person has 200 followers, a celebrity ten million.',
    facts: [
      decide(
        'when',
        'Asha opens the app. Where does her feed come from?',
        [
          ['ask', 'The database looks for the newest posts of all 200 people she follows, each time'],
          [
            'all',
            'From a ready list. Whenever somebody posts, workers add the number to the lists of all followers',
          ],
          ['mix', 'From a ready list, and only the posts of celebrities are fetched when she opens the app'],
          ['mem', 'Nothing is ready. Eight big memories hold all new posts in full, and are asked each time'],
        ],
        'mix',
        'A feed is read 50 times for each post that is written. When should the work be done?',
        {
          ask: fail(0, 'The database got 116,000 questions a second.', '580 opens times 200 people. The same work is done again and again, for people who only look.', upset('asha', 'It loads and loads', flood('xdb', 'db', 'lb', 's1', 'db'))), // prettier-ignore
          all: fail(1, 'A film star posted. Ten million lists had to change, and the lists of all others came two hours late.', 'Preparing is right for most. For somebody with ten million followers, one post is as much work as a week of everybody else.', upset('ravi', 'News from this morning', inTurn(crowd('lb', 's1', 'queue'), stops('worker')))), // prettier-ignore
        },
        tiny(
          'You cook for a school of 500. One child wants a cake for the whole town.',
          ['Cook lunch early, and make the cake only when somebody asks for a piece', 'Both work.'],
          ['Everything early', 'You bake all night for people who don’t come.'],
        ),
        ['mem'],
      ),
      decide(
        'what',
        'What is in a ready list?',
        [
          ['numbers', 'Only the numbers of the posts'],
          ['posts', 'The whole posts, with text and photo'],
        ],
        'numbers',
        'He corrects a word in his post. In how many places does it stand?',
        {
          posts: fail(2, 'He deleted a photo. In 200 lists it was still there.', 'One post, 200 copies, and nobody can catch them all. Save it once, and let lists point to it. If the post is gone, skip it.', upset('ravi', 'I deleted that!')), // prettier-ignore
        },
        tiny(
          'You tell 200 people about a book.',
          ['Give them the shelf number', 'If the book changes, they see the new one.'],
          ['Copy the book 200 times', 'And then there’s a mistake on page 3.'],
        ),
      ),
    ],
    waves: [
      { name: 'An ordinary evening', play: inTurn(crowd('lb', 's1', 'cache'), glad('asha', 'All there')) },
      { name: 'A film star posts', play: glad('ravi', 'Seen it already', trip('lb', 's1', 'db')) },
      { name: 'Somebody deletes a post', play: glad('ravi', 'Gone, for everybody') },
    ],
    passed:
      'Work early what is read often, and late what is read by everybody anyway. This one idea is the question.',
    others: [
      {
        name: 'Also right: eight memories, and nothing prepared',
        text: 'Each holds all new posts in full, so no question ever goes on to the database. Posting is simple, each open is slower. For a smaller network this is the simpler design.',
      },
    ],
    say: SAY,
    again: onMap(
      {
        title: 'Now the feed is ranked',
        lead: '“Not the newest first. The most interesting first, for each person.”',
        facts: [
          decide(
            'rank',
            'When is the order made?',
            [
              ['open', 'A few hundred candidates are ready. They are sorted when she opens the app'],
              ['early', 'All is sorted early, when the post is written'],
            ],
            'open',
            'A post gets 10,000 hearts within an hour. Does its place change?',
            {
              early: fail(0, 'At noon she saw what was interesting at eight.', 'What is interesting changes each minute. Collect early, sort late.', upset('asha', 'That’s old')), // prettier-ignore
            },
          ),
        ],
        waves: [{ name: 'She opens the app', play: glad('asha', 'Oh, interesting') }],
        passed: 'Collect early, sort late. A video home page works in the same way.',
        say: SAY,
      },
      () => MAP,
    ),
  },
  (p) => ({ ...MAP, queue: p.when === 'mix' || p.when === 'all', worker: p.when === 'mix' || p.when === 'all', cache: p.when !== 'ask' }), // prettier-ignore
);

export const newsFeed: Level = {
  id: '6.2',
  title: 'News feed',
  place: 'net2',
  minutes: 40,
  fresh: 'Prepare early, or build when asked',
  steps: [
    {
      type: 'read',
      title: '“Design the feed of a social network”',
      text: [
        'You follow people. When you open the app, you see their newest posts. It sounds like one line of SQL.',
        'And with ten people it is. The question is asked so often because the simple answer breaks in such an interesting way.',
      ],
      setup: scene(MAP, phones('Feed')),
      next: 'Ask first',
    },
    {
      type: 'ask',
      move: 'Ask',
      title: 'Four questions',
      lead: 'Which answers change your design?',
      pick: 4,
      own: { lead: 'First write one of your own.', compare: 'Would another answer change the design? Good.' },
      questions: [
        {
          ask: 'How many people open it, and how often?',
          answer: 'Ten million, five times a day.',
          useful: true,
        },
        { ask: 'How many posts are written?', answer: 'A million a day.', useful: true },
        { ask: 'How many followers has the biggest account?', answer: 'Ten million. Why do you ask?', useful: true }, // prettier-ignore
        { ask: 'May a post appear a few seconds late?', answer: 'Nobody will notice.', useful: true },
        { ask: 'What is the name of the app?', answer: 'We are still fighting about it.', useful: false },
        { ask: 'Can we use blockchain?', answer: 'No.', useful: false },
      ],
    },
    {
      type: 'sum',
      title: 'Numbers',
      lead: 'Ten million people, five opens a day. A million posts a day.',
      sums: [
        {
          ask: 'Opens a second, on average? 50,000,000 / 86,400',
          unit: 'a second',
          answer: 579,
          near: 0.15,
          low: '50 million divided by 86,400.',
          high: '50 million divided by 86,400.',
          means: 'About 580. And 12 posts. So for each post, the feed is read about 50 times.',
        },
        {
          ask: '12 posts a second, each to 200 followers. How many list changes a second?',
          unit: 'a second',
          answer: 2400,
          near: 0.12,
          low: '12 times 200.',
          high: '12 times 200.',
          means: '2,400 small changes. Fine for a fast memory with a few workers.',
        },
        {
          ask: 'A star with 10,000,000 followers posts once. At 2,400 changes a second, how many minutes does it take?',
          unit: 'minutes',
          answer: 69,
          near: 0.15,
          low: '10,000,000 divided by 2,400, then by 60.',
          high: '10,000,000 divided by 2,400, then by 60.',
          means: 'More than an hour for one post. And everybody else waits behind it. Remember this number.',
        },
      ],
    },
    {
      type: 'write',
      title: 'Requests: older posts',
      lead: 'She scrolls down. The last post she saw has the number 812. The request `GET /feed` gives the newest ones. Add what gives her the posts **before** 812. A question mark starts it: `?name=value`.',
      before: '',
      after: '',
      indent: '',
      accept: [/^GET\/feed\?before=812$/i],
      slips: [
        { test: /\?page=/i, says: 'While she reads, new posts come, and page 2 begins somewhere else. She would see posts twice. Say after which post, not which page.' }, // prettier-ignore
        { test: /^GET\/feed$/i, says: 'That gives the newest ones again.' },
        {
          test: /^GET\/feed\/before/i,
          says: 'Nearly. It’s a detail of the question, so it comes after a `?`.',
        },
        { test: /before:812|before812/i, says: 'Name and value have a `=` between them.' },
      ],
      hint: 'The name is `before`, the value is 812.',
      answer: 'GET /feed?before=812',
      means:
        'A place in the list, and not a page number. New posts at the top don’t move it. It’s called a **cursor**.',
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'pick',
      move: 'Break',
      title: 'They push: “Half of your workers stop”',
      lead: 'The queue grows. What does Asha see?',
      options: [
        {
          label: 'Her feed opens as fast as always, and new posts come later',
          right: true,
          says: 'Yes, and that is the beauty of it. Reading doesn’t wait for writing. Watch the age of the oldest job, and add workers.',
        },
        {
          label: 'Her feed no longer opens',
          says: 'Why? The ready list is still there. It is only a bit old.',
        },
        { label: 'Posts get lost', says: 'The post is saved before the job goes into the queue. And the job waits.' }, // prettier-ignore
      ],
    },
    {
      type: 'explain',
      move: 'Explain',
      title: '“Why not one simple way for everybody?”',
      lead: 'The interviewer thinks that your two ways are too much. What do you say?',
      good: 'With one way, somebody always suffers. If I prepare everything, one post of a star makes ten million changes, and that takes more than an hour. If I prepare nothing, each open must ask 200 people, 580 times a second. So I prepare for most, and fetch the few stars when somebody reads. The cost is two ways to test and explain. For a small network I would start with one.',
    },
    { type: 'say', title: 'And the whole answer, aloud', lines: SAY },
  ],
  twin: onMap(
    {
      title: 'The home page of a video site',
      lead: 'Each person sees ten videos when the page opens. New videos come each second.',
      facts: [
        decide(
          'when',
          'When are the ten chosen?',
          [
            ['two', 'Some hundreds are collected each hour, and ten are picked when the page opens'],
            ['open', 'All ten million videos are compared when the page opens'],
          ],
          'two',
          'How long may the page take?',
          {
            open: fail(0, 'The page took forty seconds.', 'The big work can be done before. Only the last choice needs to be fresh.', upset('asha', 'I’m gone')), // prettier-ignore
          },
          tiny(
            'You choose clothes in the morning.',
            ['Three sets hang ready, pick one', 'A minute.'],
            ['Everything lies on the floor', 'You miss the bus.'],
          ),
        ),
        decide(
          'gone',
          'A video was deleted five minutes ago, and is in the collected ones.',
          [
            ['skip', 'When the page opens, look if it still exists, else skip it'],
            ['show', 'Show it, the list says so'],
          ],
          'skip',
          'A ready list is a copy. Copies are old.',
          {
            show: fail(1, 'A black box: “This video isn’t available.”', 'Lists hold numbers. Look at the real thing before you show it.', upset('ravi', 'Again nothing')), // prettier-ignore
          },
          tiny(
            'A shopping list from last week.',
            ['Look into the fridge first', 'There’s still milk.'],
            ['Buy all of it', 'Now there are three.'],
          ),
        ),
      ],
      waves: [
        { name: 'She opens the page', play: glad('asha', 'Nice ones', trip('lb', 's1', 'cache')) },
        { name: 'A video is gone', play: glad('ravi', 'I noticed nothing') },
      ],
      passed: 'Collect early, choose late, and look twice before you show something.',
      say: SAY,
    },
    () => ({ ...MAP, names: { tcache: 'Ready' } }),
  ),
};
