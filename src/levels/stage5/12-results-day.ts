import type { Design, Level } from '../../engine/types';
import { decide, fail, glad, tiny, upset } from '../plays';
import { crowd, dies, flood, inTurn, onMap, phones, trip } from './map';

const SAY: Design['say'] = [
  { move: 'Ask', claim: 'How many, how fast, and may the page be late by a minute?' },
  { move: 'Follow', claim: 'She enters a number and a code, we find one result and show it.' },
  { move: 'Place', claim: 'Results never change, so a cache holds all of them since last night.' },
  {
    move: 'Break',
    claim: 'The crowd comes in the first minute, so I open in ten groups.',
    reason: 'If the cache dies, the database can’t take it, so I run two of them.',
  },
  {
    move: 'Explain',
    claim: 'Fill the cache early,',
    reason:
      'because results never change. The cost is that a late correction must be made in the cache, too.',
  },
];

const design = onMap(
  {
    title: 'Exam results for ten lakh pupils',
    lead: 'At ten o’clock the results are out. 10,00,000 pupils want one page each, now. A server does 5,000 taps a second, a database 500, a cache 50,000.',
    setup: phones('10:00'),
    facts: [
      decide(
        'crowd',
        'Everybody presses at ten sharp, and presses again if it’s slow.',
        [
          ['all', 'We open for all at ten, with many servers'],
          ['groups', 'Ten groups, one group each minute. The page counts down by itself'],
        ],
        'groups',
        'Must all of them come in the same second? Who decides that?',
        {
          all: fail(0, '16,700 a second, and each pressed five times. At 10:01 nothing worked.', 'You can buy a lot of machines for one minute in a year. Or you spread the crowd, and that’s free.', upset('asha', 'It won’t load!!', flood('x1', 's1', 'lb', 's1'))), // prettier-ignore
        },
        tiny(
          'A thousand people want to get into the hall.',
          ['Row by row', 'All sit after ten minutes.'],
          ['Open the door, everybody runs', 'Nobody gets in.'],
        ),
      ),
      decide(
        'read',
        'Where does the server find a result?',
        [
          ['db', 'In the database'],
          ['lazy', 'In a cache that fills up as people ask'],
          ['early', 'In a cache that was filled with all results last night'],
        ],
        'early',
        'Everybody asks for another page. What does an empty cache know?',
        {
          db: fail(1, 'The database can do 500. More than 8,000 came.', 'Even with groups it is far too much for one database.', upset('ravi', 'Error 500', flood('xdb', 'db', 'lb', 's1', 'db'))), // prettier-ignore
          lazy: fail(1, 'Each pupil asks for a page that nobody has asked for before. Every tap was a miss.', 'In 4.8 all wanted the same ten pages. Here a million people want a million pages. So fill it before.', upset('ravi', 'Error 500', flood('xdb', 'db', 'lb', 's1', 'db'))), // prettier-ignore
        },
        tiny(
          'A baker knows that 500 people come at eight.',
          ['He bakes at night', 'At eight it’s all there.'],
          ['He bakes when somebody asks', '500 people wait for the oven.'],
        ),
      ),
      decide(
        'who',
        'What must a pupil type in?',
        [
          ['roll', 'The roll number'],
          ['birth', 'The roll number and the date of birth'],
          ['code', 'The roll number and the code on the hall ticket. Five tries an hour'],
        ],
        'code',
        'Who else knows your roll number? And your birthday?',
        {
          roll: fail(2, 'A boy typed all numbers of his class and posted the list.', 'Roll numbers run one after the other. It is 5.10 again: who may see this?', upset('asha', 'Everybody knows my marks!')), // prettier-ignore
          birth: fail(2, 'Her friends knew the date. Others tried: there are only a few thousand.', 'A birthday isn’t a secret, and it is quickly guessed by a program.', upset('asha', 'Everybody knows my marks!')), // prettier-ignore
        },
        tiny(
          'Which of these is a secret?',
          ['A code on paper that only you have', 'Yes.'],
          ['Your birthday', 'There was cake.'],
        ),
      ),
    ],
    waves: [
      { name: 'Ten o’clock', play: glad('asha', 'My turn in 3 minutes', phones('10:03')) },
      { name: 'Each asks for another page', play: inTurn(crowd('lb', 's1', 'cache'), glad('ravi', 'Passed!')) }, // prettier-ignore
      { name: 'A curious boy', play: glad('asha', 'Only I can see it', phones('87%', 'Code?')) },
    ],
    passed:
      'You spread the crowd, baked at night, and locked the door. No new part, only ideas that you know.',
    others: [
      {
        name: 'Also good: send the results by message',
        text: 'If everybody gets theirs by SMS, fewer press at ten. It costs money for each message, and some numbers are old. As a second way it is very good.',
      },
    ],
    say: SAY,
    again: onMap(
      {
        title: 'One mark was wrong',
        lead: 'At noon a teacher corrects one result, from 34 to 43. He changes it in the database.',
        facts: [
          decide(
            'fix',
            'What else must happen?',
            [
              ['both', 'The same step puts the new result into the cache'],
              ['nothing', 'Nothing. The database is the truth'],
            ],
            'both',
            'Where does the page read from? And when does that copy end?',
            {
              nothing: fail(0, 'He was told 43, and the page said 34, all day.', 'You filled this cache for ever, since results never change. Now one did. That was the price, and you must pay it.', upset('ravi', 'It still says failed!', phones('87%', '34'))), // prettier-ignore
            },
          ),
        ],
        waves: [{ name: 'He looks again', play: glad('ravi', '43! Passed!', phones('87%', '43')) }],
        passed: 'Say the cost of your design before they find it. Here it was one line.',
        say: SAY,
      },
      () => ({ servers: 2, cache: true }),
    ),
  },
  (p) => ({ servers: 2, cache: p.read === 'early' || p.read === 'lazy' }),
);

export const resultsDay: Level = {
  id: '5.12',
  title: 'Exam results day',
  place: 'net2',
  minutes: 40,
  fresh: 'A question you have never seen, with a crowd',
  steps: [
    {
      type: 'read',
      title: 'A new question: “Exam results for ten lakh pupils, at ten sharp”',
      text: [
        'No new words. Everything in it was in stages 4 and 5. Before you go on, take a sheet of paper and ten minutes: numbers, requests, tables, map.',
        'Then play it, and compare.',
      ],
      setup: phones('9:59'),
      next: 'I have a sheet',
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
          ask: 'How many pupils, and when do they come?',
          answer: '10,00,000, and all at ten.',
          useful: true,
        },
        { ask: 'Does a result change after it is out?', answer: 'Almost never. A few are corrected.', useful: true }, // prettier-ignore
        { ask: 'Who may see a result?', answer: 'Only the pupil.', useful: true },
        { ask: 'What was the hardest subject?', answer: 'Maths. As always.', useful: false },
        { ask: 'Is it bad if somebody waits ten minutes?', answer: 'No. If they know that it’s only ten.', useful: true }, // prettier-ignore
        { ask: 'Which font?', answer: 'Please.', useful: false },
      ],
    },
    {
      type: 'sum',
      title: 'Your numbers',
      lead: 'Round, and say what you assume.',
      sums: [
        {
          ask: 'All 10,00,000 come within the first minute. How many a second?',
          unit: 'a second',
          answer: 16667,
          near: 0.1,
          low: 'A million divided by 60 seconds.',
          high: 'A million divided by 60 seconds.',
          means: 'About 16,700. And they press again and again.',
        },
        {
          ask: 'In ten groups, one each minute: 1,00,000 in a minute, and each presses five times. How many a second?',
          unit: 'a second',
          answer: 8333,
          near: 0.1,
          low: '1,00,000 × 5, divided by 60.',
          high: '1,00,000 × 5, divided by 60.',
          means: 'About 8,300. Two servers can do that, and a third one is the spare.',
        },
        {
          ask: '10,00,000 results of 1 KB. How many GB?',
          unit: 'GB',
          answer: 1,
          near: 0.1,
          low: '1 GB is a million KB.',
          high: '1 GB is a million KB.',
          means: 'One. All results of the country fit into the memory of one machine.',
        },
      ],
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'pick',
      move: 'Break',
      title: 'They push: “Your cache dies at 10:02”',
      lead: '8,300 taps a second. Behind the cache is a database that can do 500.',
      options: [
        {
          label: 'I run two caches with all results, and either can do it alone',
          right: true,
          says: 'Yes. One GB is cheap. If a part must not die on that one day, have it twice, and test it the day before.',
        },
        {
          label: 'The database takes over',
          says: 'With 500 of 8,300. It would fall within a second.',
          play: inTurn(dies('xc', 'cache'), flood('xdb', 'db', 'lb', 's1', 'db')),
        },
        { label: 'That won’t happen', says: 'It will. On that day.' },
      ],
    },
    {
      type: 'explain',
      move: 'Explain',
      title: 'Now you: the whole answer, in six sentences',
      lead: 'Numbers, request, data, map, what breaks, what it costs.',
      good: 'A million pupils in one minute would be about 16,700 a second, so I open in ten groups, and with repeated taps I plan for 8,300. A pupil sends the roll number and the code from the hall ticket with POST, and gets five tries an hour. Results don’t change, so last night I put all of them into a cache, about one GB. The map is a load balancer, three servers, two caches and a database. If one cache dies, the other can do it alone. The cost is that a corrected mark must also be changed in the cache.',
    },
    { type: 'say', title: 'And once more, aloud', lines: SAY },
  ],
  twin: onMap(
    {
      title: 'Votes for the school captain',
      lead: '2,000 pupils vote on their phones between nine and ten. Each may vote once. The winner is told at noon.',
      facts: [
        decide(
          'once',
          'How do you make sure that each votes once?',
          [
            ['row', 'One row for each voter, and the table allows only one'],
            ['phone', 'The phone remembers that it has voted'],
          ],
          'row',
          'The reply gets lost, and she taps again. Or she has two phones.',
          {
            phone: fail(0, 'He voted on four phones.', 'Never trust the phone. The table must say no.', upset('asha', 'He has 4 votes?')), // prettier-ignore
          },
          tiny(
            'A vote on paper.',
            ['Cross the name out on the list', 'Once.'],
            ['Ask: “Did you vote already?”', '“No, no.”'],
          ),
        ),
        decide(
          'count',
          'When do you count?',
          [
            ['later', 'At ten, once'],
            ['live', 'After each vote, for everybody to see'],
          ],
          'later',
          'When do they need the number? And what happens if everybody sees it early?',
          {
            live: fail(1, 'At half past nine everybody saw who leads, and the rest didn’t vote.', 'Nobody asked for a live number. It costs work, and here it even does harm.', upset('ravi', 'It’s over anyway')), // prettier-ignore
          },
          tiny('The exam ends at noon.', ['Mark it after noon', 'Yes.'], ['Mark each page as it’s written', 'Why?']), // prettier-ignore
        ),
        decide(
          'size',
          '2,000 votes in an hour. How many servers?',
          [
            ['one', 'One, and one database'],
            ['many', 'Two servers, a cache and a queue'],
          ],
          'one',
          '2,000 divided by 3,600 seconds.',
          {
            many: fail(2, 'Less than one vote a second, and four parts to look after.', 'After results day everything looks like a crowd. Do the sum first.', upset('ravi', 'For 2,000 votes?')), // prettier-ignore
          },
          tiny('Two letters a day.', ['A letter box', 'Fine.'], ['A post office', 'With two counters.']),
        ),
      ],
      waves: [
        { name: 'She taps again', play: glad('asha', '“You have voted.” Good', trip('s1', 'db')) },
        { name: 'Between nine and ten', play: glad('ravi', 'Exciting') },
        { name: 'The bill comes', play: glad('ravi', '7 coins') },
      ],
      passed: 'One row for each voter. The rest is small, and you kept it small.',
      say: SAY,
    },
    (p) => (p.size === 'many' ? { servers: 2, cache: true, queue: true } : {}),
  ),
};
