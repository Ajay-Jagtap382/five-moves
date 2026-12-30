import type { Design, Level } from '../../engine/types';
import type { Stage } from '../../art/Stage';
import { decide, fail, glad, small, upset } from '../plays';

const run = (word: string) => async (s: Stage) => {
  s.text('tests', '…');
  await s.wait(500);
  s.text('tests', word);
  await s.wait(500);
};
const SAY: Design['say'] = [
  { move: 'Ask', claim: 'I first name the problem, then the pattern.' },
  { move: 'Place', claim: 'Here ten facts are optional, so a Builder makes the call readable.' },
  { move: 'Break', claim: 'One object for the current user mixes two users,', reason: 'so I pass the user with each request.' }, // prettier-ignore
  { move: 'Explain', claim: 'If I can’t name the problem,', reason: 'I leave the pattern out.' },
];

const design: Design = {
  title: 'Four boxes on the shelf',
  lead: 'Somebody has learnt patterns, and used them all. Which ones help? Two do, two don’t.',
  facts: [
    decide(
      'book',
      'TokenBook: made once at the start, and handed to both tea counters',
      [
        ['keep', 'Keep it'],
        ['away', 'Each counter makes its own'],
      ],
      'keep',
      'What happened at the second counter, before there was one book?',
      {
        away: fail(
          0,
          'Two people called out token 7.',
          'Two books, each counting for itself. You have seen that before.',
          upset('asha', 'I’m 7 too!', run('red')),
        ),
      },
      small(
        'Two counters give out numbers.',
        ['One book for both', '', 'No number comes twice.'],
        ['A book for each', '', 'Two sevens.'],
      ),
    ),
    decide(
      'user',
      'CurrentUser: one object that every class can reach, with the name of who is logged in',
      [
        ['away', 'Out. Hand the user in with each request'],
        ['keep', 'Keep it, it is so handy'],
      ],
      'away',
      'Ravi logs in while Asha is reading. Whose name is on her page?',
      {
        keep: fail(
          1,
          'Asha sees Ravi’s orders.',
          'There is one current user for the whole server, and two people are using it.',
          upset('asha', 'These aren’t mine!', run('red')),
        ),
      },
      small(
        'Ten guests in a restaurant, one waiter.',
        ['Each order has a table number', '', 'Ten orders, ten tables.'],
        ['A board: “current guest”', '', 'It is right for one of ten.'],
      ),
    ),
    decide(
      'trip',
      'TripBuilder: a trip has ten facts, and most of them are optional',
      [
        ['keep', 'Keep it'],
        ['away', 'Use a constructor with ten values'],
      ],
      'keep',
      'Read the call aloud: new Trip("Goa", 3, true, false, true …). Which one is the hotel?',
      {
        away: fail(
          2,
          'She has no hotel, but two breakfasts.',
          'Ten values in a row, and two of them were swapped. Java didn’t notice: both are true or false.',
          upset('asha', 'Where do I sleep?', run('red')),
        ),
      },
      small(
        '`new Trip("Goa", 3, true, false)`. Is there a hotel?',
        ['Better: .days(3).withHotel()', '', 'You can read it aloud.'],
        ['It is the third value. Or the fourth?', '', 'That is the problem.'],
      ),
    ),
    decide(
      'pair',
      'PairBuilder: for a class with two facts, width and height',
      [
        ['away', 'Out. new Size(3, 4) says it all'],
        ['keep', 'Keep it, a builder is good style'],
      ],
      'away',
      'Cover the name of the pattern. What problem is left?',
      {
        keep: fail(
          3,
          'Thirty lines for two numbers.',
          'A new colleague needed ten minutes to find out that nothing happens there.',
          upset('ravi', 'What does it do?'),
        ),
      },
      small(
        'You want to say “3 by 4”.',
        ['new Size(3, 4)', 'one line', 'Nobody asks what it does.'],
        ['new SizeBuilder().width(3).height(4).build()', '', 'The same, and one class more.'],
      ),
    ),
  ],
  waves: [
    { name: 'Two counters, one morning', play: glad('asha', '7, and he is 8', run('green')) },
    { name: 'Two people log in', play: glad('ravi', 'My orders, only mine', run('green')) },
    { name: 'Asha books a trip', play: glad('asha', 'Goa, three days, a hotel', run('green')) },
    { name: 'A new colleague reads the code', play: glad('ravi', 'Ah, a size', run('green')) },
  ],
  passed:
    'One object for everybody is called a **Singleton**. One that puts a thing together step by step is a **Builder**. Both are fine when there is a problem they solve.',
  say: SAY,
  again: {
    title: 'Three more boxes',
    lead: 'Other code, the same question: which problem does it solve?',
    facts: [
      decide(
        'factory',
        'A factory that makes only one kind of thing',
        [
          ['away', 'Out, use the constructor'],
          ['keep', 'Keep it, more kinds may come'],
        ],
        'away',
        'Is there a second kind today?',
        {
          // prettier-ignore
          keep: fail(0, 'One more stop, and nothing there.', 'You aren’t gonna need it. When the second kind comes, it takes ten minutes.', upset('ravi', 'And where is it made?')), // prettier-ignore
        },
      ),
      decide(
        'rule',
        'A slot for the price, with three rules in it',
        [
          ['keep', 'Keep it'],
          ['away', 'Put the three rules into one method'],
        ],
        'keep',
        'How often do prices change here?',
        {
          // prettier-ignore
          away: fail(1, 'A new price, and the parking lot was opened.', 'This slot solves a problem that comes every month.', upset('asha', 'The gate is stuck')), // prettier-ignore
        },
      ),
      decide(
        'log',
        'One settings object, made in main and handed in',
        [
          ['keep', 'Keep it'],
          ['global', 'Make it a Singleton, then nobody has to hand it in'],
        ],
        'keep',
        'A test wants other settings. How does it get them?',
        {
          // prettier-ignore
          global: fail(2, 'One test changed it, and three others went red.', 'They all share the same object, and nobody can see that from outside.', upset('asha', 'It was green alone!', run('red'))), // prettier-ignore
        },
      ),
    ],
    waves: [
      { name: 'A new colleague reads the code', play: glad('ravi', 'Clear', run('green')) },
      { name: 'Prices change', play: glad('asha', 'One new class', run('green')) },
      { name: 'All tests run together', play: glad('asha', 'All green', run('green')) },
    ],
    passed: 'Handing a thing in beats reaching for it. Then a test can hand in another one.',
    say: SAY,
  },
};

export const patternShelf: Level = {
  id: '2.9',
  title: 'The pattern shelf',
  place: 'tools',
  minutes: 20,
  fresh: 'Singleton and Builder, and when to leave a pattern out',
  steps: [
    {
      type: 'read',
      title: '“We use all the patterns!”',
      text: [
        'The client is proud. The code runs, but nobody dares to touch it.',
        'You know six patterns now by what they do: a slot for a rule, for a step, many listeners, a factory, a wrapper, one thing inside another. Today you learn to say no to one.',
      ],
      setup: async (s) => {
        s.say('owner', 'All of them!');
        s.bump(['b1', 'b2', 'b3', 'b4']);
        await s.wait(1200);
      },
    },
    {
      type: 'pick',
      title: 'One question for each box',
      lead: 'An interviewer points at a pattern in your design. What do they want to hear?',
      options: [
        { label: 'Its name and who invented it', says: 'Nobody gets hired for that.' },
        {
          label: 'Which problem it solves here',
          right: true,
          says: 'Yes. And if you can’t say it, take it out.',
        },
        { label: 'That it is best practice', says: 'For which problem? You will be asked next.' },
      ],
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'read',
      title: 'How a Builder reads',
      text: [
        'Each method sets one fact and gives the builder back. So you can go on with the next dot.',
        'What you don’t say keeps its normal value: one day, no hotel.',
      ],
      code: 'Trip t = new Trip.Builder("Goa")\n    .days(3)\n    .withHotel()\n    .build();',
    },
    {
      type: 'code',
      title: 'Inside the builder',
      lead: 'Why can you put a dot after `days(3)`?',
      code: 'static class Builder {\n  private final String to;\n  private int days = 1;\n  private boolean hotel = false;\n\n  Builder(String to) { this.to = to; }\n  Builder days(int d) { days = d; return [[0]]; }\n  Builder withHotel() { hotel = true; return this; }\n  Trip build() { return [[1]]; }\n}',
      gaps: [
        {
          options: [
            { code: 'd', says: 'That is a number. `3.withHotel()` doesn’t work.' },
            { code: 'this', right: true, says: '' },
            { code: 'new Builder(to)', says: 'A fresh one, and the three days are forgotten.' },
          ],
          means: 'It gives itself back, so the next dot has something to stand on.',
        },
        {
          options: [
            { code: 'this', says: 'That is still the builder. We want the trip.' },
            { code: 'new Trip(this)', right: true, says: '' },
            { code: 'to', says: 'That is only the name of the town.' },
          ],
          means: 'The trip takes all facts from the builder at once, and is finished.',
        },
      ],
      done: 'Only `to` is asked for at the start, because no trip works without it.',
    },
    {
      type: 'write',
      title: 'Hand it in',
      lead: 'CurrentUser is gone. The method `showOrders` gives nothing back and now gets the user. Write its first line. The type is `User`, the name `user`.',
      before: '',
      after: '  for (Order o : orders.of(user)) print(o);\n}',
      indent: '',
      accept: [/^((public|private) )?void showOrders\(User user\)\{$/],
      slips: [
        { test: /^showOrders/, says: 'What does it give back? Nothing, so `void` in front.' },
        { test: /user:User/, says: 'In Java the type stands in front: `User user`.' },
        { test: /showOrders\(\)/, says: 'Then it would have to reach for the user again. Hand it in.' },
        { test: /showOrders\(user\)/, says: 'Java wants the type too: `User user`.' },
        { test: /static/, says: '`static` belongs to the class. We just got rid of that.' },
        { test: /\)$/, says: 'Nearly. Now open the method with `{`.' },
      ],
      hint: '`void`, the name, and in brackets what it gets: type and name. Then `{`.',
      answer: 'void showOrders(User user) {',
      means: 'Now everybody can see from outside what it needs. And two users don’t meet.',
      play: glad('asha', 'Only mine', run('green')),
    },
    {
      type: 'pick',
      title: '“Write me a Singleton that is safe with threads”',
      lead: 'Some interviewers still ask it. What is the shortest safe one in Java?',
      options: [
        {
          label: 'enum Settings { ONE; }',
          right: true,
          says: 'Java makes it exactly once, also with many threads. Then add: “I would rather make one at the start and hand it in, because a test can use another.”',
        },
        {
          label: 'if (one == null) one = new Settings();',
          says: 'Two threads can both see null, and make two.',
        },
        { label: 'A comment: “please make only one”', says: 'Somebody won’t read it.' },
      ],
    },
    { type: 'say', move: 'Explain', title: 'The whole answer, aloud', lines: SAY },
  ],
  twin: {
    title: 'Your own old project',
    lead: 'Think of code that you wrote some months ago. Three things stand in it. Decide.',
    facts: [
      decide(
        'one',
        'An interface with one class behind it, and no second one in sight',
        [
          ['away', 'Out'],
          ['keep', 'Keep it, in case'],
        ],
        'away',
        'What does it cost to add it on the day you need it?',
        {
          keep: fail(0, 'Every search ends at the interface.', 'You click, land in an empty promise, and click again. A hundred times a week.', upset('ravi', 'Where is the code?')), // prettier-ignore
        },
        small(
          'You might get a dog one day.',
          ['Buy the lead when you have the dog', '', 'It takes ten minutes.'],
          ['Buy it now', '', 'You walk around it for years.'],
        ),
      ),
      decide(
        'pay',
        'A slot for the bank, with the real bank and a fake one for tests',
        [
          ['keep', 'Keep it'],
          ['away', 'Out, there is only one bank'],
        ],
        'keep',
        'Count again. How many classes fit into this slot?',
        {
          away: fail(1, 'Each test run moved real money.', 'The fake one was the second class. That is a real reason.', upset('asha', 'My account!')), // prettier-ignore
        },
        small(
          'One real thing, and one for tests.',
          ['That makes two', '', 'So the slot has work to do.'],
          ['Tests don’t count', '', 'Then how do you test without paying?'],
        ),
      ),
      decide(
        'global',
        'A list that every file can change',
        [
          ['away', 'Out. One owner, others ask it'],
          ['keep', 'Keep it, it is handy'],
        ],
        'away',
        'It is empty, and it shouldn’t be. Who did it?',
        {
          keep: fail(2, 'It was empty, and nobody knew why.', 'Forty files could have done it.', upset('ravi', 'It wasn’t me!')), // prettier-ignore
        },
        small(
          'A shared fridge, no names on anything.',
          ['One person looks after it', '', 'You know whom to ask.'],
          ['Everybody takes', '', 'And the milk is gone.'],
        ),
      ),
    ],
    waves: [
      { name: 'You read it again after months', play: glad('ravi', 'I understand it!') },
      { name: 'You run the tests', play: glad('asha', 'All green, no money moved', run('green')) },
      { name: 'Something is wrong, and you search', play: glad('ravi', 'Found it. One owner') },
    ],
    passed:
      'Now do it for real: open an old project, find one pattern you could remove, and say what trouble it was there for.',
    say: SAY,
  },
};
