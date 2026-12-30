import answer from '../../../java/answers/3-2.java?raw';
import file from '../../../java/3-2.java?raw';
import type { Design, Level } from '../../engine/types';
import type { Stage } from '../../art/Stage';
import { decide, fail, glad, tiny, upset } from '../plays';

const lost = async (s: Stage) => {
  s.text('sum', '₹99.99');
  s.show('paisa');
  s.bump('bill');
  await s.wait(900);
};
const SAY: Design['say'] = [
  { move: 'Ask', claim: 'Equal shares only, or percent too?' },
  { move: 'Follow', claim: 'Someone pays, the cost is split, balances change.' },
  { move: 'Place', claim: 'The way to split is a slot. Balances live in one ledger.' },
  {
    move: 'Break',
    claim: 'Percent is one new class. The shares must add up to the last paisa,',
    reason: 'so I test exactly that.',
  },
  {
    move: 'Explain',
    claim: 'I use whole paise,',
    reason: 'because a double can’t hold most decimal amounts exactly. The cost is converting on the screen.',
  },
];

const design: Design = {
  title: 'Three friends, one bill',
  lead: 'Four decisions. Every one of them has broken a real app.',
  facts: [
    decide(
      'money',
      'How do you store ₹100?',
      [
        ['double', '`double rupees = 100.0`'],
        ['long', '`long paise = 10000`'],
        ['text', '`String money = "₹100"`'],
      ],
      'long',
      'In Java, 0.1 + 0.2 is 0.30000000000000004.',
      {
        double: fail(1, 'After a thousand small bills, the group is off by a paisa.', 'A `double` can’t hold 0.1 exactly. Every sum adds a tiny mistake.', upset('meena', 'It says I owe 0.0000001', lost)), // prettier-ignore
        text: fail(0, 'You can’t divide “₹100” by three.', 'It is a text. First you would have to read the number out of it, every time.', upset('ravi', 'How much?')), // prettier-ignore
      },
      tiny(
        'You count coins.',
        ['1015 paise', 'Whole things. You can count them.'],
        ['10.15 rupees', 'A part of a thing, and computers round it.'],
      ),
    ),
    decide(
      'rest',
      '₹100 by three. Who pays the last paisa?',
      [
        ['nobody', 'Nobody, 33.33 each is near enough'],
        ['first', 'The first one gets one paisa more'],
        ['all', 'Everybody pays 33.34'],
      ],
      'first',
      'In paise: 10000 by 3 is 3333. How many are left over?',
      {
        nobody: fail(0, 'The bill says ₹100, and they pay ₹99.99.', 'One paisa is in nobody’s share. The sums never meet again.', upset('asha', 'I paid 100!', lost)), // prettier-ignore
        all: fail(0, 'They pay ₹100.02.', 'Now two paise too many. The shares must add up to the bill.', upset('asha', 'I paid 100!')), // prettier-ignore
      },
      tiny(
        'Ten sweets, three children.',
        ['4, 3 and 3', 'All ten are given.'],
        ['3, 3 and 3', 'One is left, and everybody looks at it.'],
      ),
    ),
    decide(
      'owe',
      'How do you remember “Ravi owes Asha ₹30”?',
      [
        ['number', 'One number for each person'],
        ['pair', 'A Map: the pair (Ravi, Asha) → 3000'],
        ['list', 'Read all old bills again each time'],
      ],
      'pair',
      'Ravi owes Asha, and Meena owes Ravi. He asks: to whom?',
      {
        number: fail(2, 'Ravi owes ₹10. To whom?', 'One number per person forgets who the other one is.', upset('ravi', 'And who gets it?')), // prettier-ignore
        list: fail(1, 'The app gets slower with every tea.', 'Three years of bills are read to show one number.', upset('meena', 'It’s still loading')), // prettier-ignore
      },
      tiny(
        '“Ravi owes 30”.',
        ['Write: Ravi to Asha, 30', 'Two names and a number.'],
        ['Write: Ravi, 30', 'Whom does he pay?'],
      ),
    ),
    decide(
      'split',
      'Next month: “split by percent, please.”',
      [
        ['if', 'One more `if` in the ledger'],
        ['slot', 'Split is an interface, percent is a new class'],
      ],
      'slot',
      'You did this with the payment kinds.',
      {
        if: fail(3, 'Percent works, and equal shares are broken.', 'Old code was opened for a new way. That is what a slot is for.', upset('meena', 'Yesterday it was fine')), // prettier-ignore
      },
      tiny(
        'A new way to pay comes every year.',
        ['A new class', 'The old ones stay closed.'],
        ['A new if', 'And every year you open the same file.'],
      ),
    ),
  ],
  waves: [
    { name: '₹100 by three', play: glad('asha', '3334 + 3333 + 3333. All there') },
    { name: 'A thousand small bills', play: glad('meena', 'To the last paisa') },
    { name: '“Whom do I owe?”', play: glad('ravi', 'Asha 30. Fine') },
    { name: 'Split by percent', play: glad('meena', 'And the old way still works') },
  ],
  passed: 'Whole paise, nobody loses one, the pair is remembered, and a new way to split is a new class.',
  others: [
    {
      name: 'Also right: one signed amount for each pair',
      text: 'Put the two names in order, so (Asha, Ravi) is the only pair. Above zero: he owes her. Half the entries, and one more rule to remember.',
    },
  ],
  say: SAY,
  again: {
    title: 'The harder client: settle the group',
    lead: 'Four friends, a week in Goa, thirty bills. They want few payments at the end.',
    facts: [
      decide(
        'net',
        'What do you work out first?',
        [
          ['net', 'For each person: all they get, minus all they owe'],
          ['pairs', 'Each pair settles by itself'],
        ],
        'net',
        'Ravi owes Asha 100, Asha owes Meena 100. How many payments are needed?',
        {
          pairs: fail(0, 'Six payments, and money goes in a circle.', 'Asha got 100 and gave 100. In the net she is at zero, and pays nothing.', upset('ravi', 'Again?')), // prettier-ignore
        },
      ),
      decide(
        'promise',
        'What do you promise the client?',
        [
          ['most', 'With n people, at most n minus 1 payments'],
          ['fewest', 'Always the fewest that are possible'],
        ],
        'most',
        'Each payment brings one person to zero. Is that always the very best?',
        {
          fewest: fail(1, 'Somebody finds a shorter way by hand.', 'The very fewest is a much harder problem. Promise only what you can keep.', upset('meena', 'I found one with two')), // prettier-ignore
        },
      ),
    ],
    waves: [
      { name: 'The last evening', play: glad('ravi', 'One payment, done') },
      { name: 'Somebody checks by hand', play: glad('meena', 'Three at most, as you said') },
    ],
    passed: 'Net first. Then the one who owes most pays the one who gets most, again and again.',
    say: SAY,
  },
};

export const splitwise: Level = {
  id: '3.2',
  title: 'Splitwise',
  place: 'cafe',
  minutes: 60,
  fresh: 'Exact money, and a pair as a key',
  steps: [
    {
      type: 'read',
      title: 'A new question: “Design Splitwise”',
      text: [
        '“Friends share costs. One pays, the app remembers who owes whom.” This one is asked very often.',
        'Asha paid ₹100 for three. Each owes ₹33.33. Add that up.',
      ],
      setup: upset('asha', '33.33 + 33.33 + 33.33 …', lost),
      next: 'Ask first',
    },
    {
      type: 'ask',
      move: 'Ask',
      title: 'Three questions',
      lead: 'Which answers change your classes?',
      pick: 3,
      own: { lead: 'First write one of your own.', compare: 'Would another answer change a class? Good.' },
      questions: [
        {
          ask: 'Equal shares only, or by percent too?',
          answer: 'Equal now. Percent next month.',
          useful: true,
        },
        { ask: 'What colour is the app?', answer: 'Green.', useful: false },
        { ask: 'Is every bill for the whole group?', answer: 'No, sometimes for two of us.', useful: true },
        {
          ask: 'Should it also settle the whole group at the end?',
          answer: 'Later. First: who owes whom.',
          useful: true,
        },
        { ask: 'How many friends do you have?', answer: 'Enough.', useful: false },
      ],
    },
    {
      type: 'follow',
      move: 'Follow',
      stops: [
        {
          title: 'Asha pays ₹90 for three',
          question: 'Who owes something now?',
          options: [
            { label: 'Ravi and Meena, 30 each, to Asha', right: true },
            { label: 'all three, 30 each', says: 'Asha paid. She doesn’t owe herself.' },
            { label: 'Ravi and Meena, 45 each', says: 'Asha also drank a tea. Her share is hers.' },
          ],
        },
        {
          title: 'Ravi pays ₹30 for Asha and himself',
          question: 'He owed her 30. And now?',
          options: [
            { label: 'he owes her 15', right: true },
            { label: 'nothing', says: 'Half of the 30 was his own.' },
            { label: 'he owes her 45', says: 'He paid for her this time, so it gets less.' },
          ],
        },
      ],
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'read',
      title: 'A pair as a key',
      text: [
        'In a Map you find things by their key. Here the key is two names. For Java, two objects with the same names are still two objects, so it wouldn’t find the first one again.',
        'A **`record`** repairs that. It is a small class for data that never changes, and two records with the same values count as equal.',
      ],
      code: 'record Pair(String a, String b) {}\n\nowes.put(new Pair("Ravi", "Asha"), 3000L);\nowes.get(new Pair("Ravi", "Asha"));   // 3000',
    },
    {
      type: 'code',
      title: 'Nobody loses a paisa',
      lead: '`%` is what is left after dividing: 10000 % 3 is 1.',
      code: 'long each = paise / people.size();\nlong left = [[0]];\nfor (String p : people) {\n  long share = each;\n  if (left > 0) { share++; [[1]] }\n  out.put(p, share);\n}',
      gaps: [
        {
          options: [
            { code: 'paise % people.size()', right: true, says: '' },
            {
              code: 'paise - each',
              says: 'That is everything but one share. Only the rest after dividing is left over.',
            },
            { code: '1', says: 'Right for 100 by three. And 200 by three? There 2 are left.' },
          ],
          means: 'So many paise are in nobody’s share.',
        },
        {
          options: [
            { code: 'left = 0;', says: 'With 2 left over, one of them is lost.' },
            { code: 'left--;', right: true, says: '' },
            { code: 'paise--;', says: 'The bill doesn’t change. What is left over does.' },
          ],
          means: 'One paisa is given away, so one less is left.',
        },
      ],
      done: '3334, 3333, 3333. Add them up.',
      play: glad('asha', 'All there'),
    },
    {
      type: 'write',
      title: 'Don’t owe yourself',
      lead: 'In the loop over `people`, the one who paid is skipped. Write that line. The names are `person` and `paidBy`.',
      before: 'for (String person : people) {',
      after: '  Pair pair = new Pair(person, paidBy);\n  …\n}',
      indent: '  ',
      accept: [
        /^if\((person\.equals\(paidBy\)|paidBy\.equals\(person\))\)continue;$/,
        /^if\((person\.equals\(paidBy\)|paidBy\.equals\(person\))\)\{continue;\}$/,
      ],
      slips: [
        {
          test: /==/,
          says: 'With texts, `==` asks if it is the same object. Use `equals` to compare the letters.',
        },
        { test: /return|break/, says: 'That ends the whole loop. The others are still waiting: `continue`.' },
        {
          test: /^if\(!/,
          says: 'Nearly: that skips everybody else. Or did you want to put the rest inside? Here the line ends with `continue`.',
        },
        { test: /continue$/, says: 'Nearly. Java wants a `;` at the end.' },
      ],
      hint: 'If it is the same name, go on with the next one. The word for that is `continue`.',
      answer: 'if (person.equals(paidBy)) continue;',
      means: '`continue` jumps to the next person in the loop.',
    },
    {
      type: 'work',
      title: 'Now make it run',
      lead: 'Two jobs: the left-over paise, and `addExpense`. Bored? Add a `PercentSplit` with your own test.',
      file,
      answer,
      word: 'RUPEE',
    },
    { type: 'say', move: 'Explain', title: 'The whole answer, aloud', lines: SAY },
  ],
  twin: {
    title: 'Three flatmates share the rent',
    lead: '₹20,000 a month. The rooms are not the same size, and last month Ravi was away when they bought gas.',
    facts: [
      decide(
        'how',
        'How is the rent split?',
        [
          ['size', 'A split by room size, as a class of its own'],
          ['equal', 'Equal, and Meena pays back a part by hand'],
        ],
        'size',
        'The rule is the same each month. Where does it live?',
        {
          equal: fail(0, 'In March she forgot.', 'A rule that lives in somebody’s head is lost one day.', upset('meena', 'I have the small room!')), // prettier-ignore
        },
        tiny(
          'Three rooms, three sizes, every month.',
          ['Write the rule once', 'It works in March too.'],
          ['Repair it by hand', 'Twelve times a year.'],
        ),
      ),
      decide(
        'who',
        'Gas for ₹900. Ravi wasn’t there.',
        [
          ['two', 'The split gets a list with the two others'],
          ['three', 'It always goes over all three'],
        ],
        'two',
        'Who gave the split its list of people?',
        {
          three: fail(1, 'Ravi pays for gas that he never used.', 'The bill must say who is in it.', upset('ravi', 'I was in Pune!')), // prettier-ignore
        },
        tiny(
          'Two of three ate.',
          ['Split between the two', 'Fair.'],
          ['Split between all', 'One pays for nothing.'],
        ),
      ),
    ],
    waves: [
      { name: 'The rent', play: glad('meena', 'Small room, small share') },
      { name: 'Ravi was away', play: glad('ravi', 'Zero. Thanks') },
    ],
    passed: 'The rule is a class, and each bill says who is in it.',
    say: SAY,
  },
};
