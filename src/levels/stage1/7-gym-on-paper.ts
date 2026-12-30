import type { Design, Level } from '../../engine/types';
import { fail, glad, upset } from '../plays';

const joins = glad('asha', 'I’m in!', async (s) => {
  s.move('job0', 0, 0, 0.5, 300);
  await s.wait(500);
  s.move('job0', 0, 0, 0, 300);
});
const pays = glad('ravi', 'Paid', async (s) => {
  s.move('job1', 0, 0, 0.5, 300);
  await s.wait(500);
  s.move('job1', 0, 0, 0, 300);
});
const reminds = glad('imran', 'Ends on Friday, thanks', (s) => s.say('owner', 'Whose ends in seven days?'));

const SAY: Design['say'] = [
  { move: 'Follow', claim: 'Join, pay, remind.' },
  { move: 'Place', claim: 'Joining is on Gym,', reason: 'because it needs the list of members.' },
  { move: 'Place', claim: 'Paying is on Membership,', reason: 'because it changes one membership.' },
  {
    move: 'Break',
    claim: 'Without a list in Gym, reminders can’t run,',
    reason: 'because nobody could be found.',
  },
  { move: 'Explain', claim: 'Membership answers “do you end soon?”. The cost is', reason: 'one more call.' },
];

const verbs: Design = {
  title: 'Who does what?',
  lead: 'Read the three stops aloud. Each verb goes to the class that has the facts for it.',
  cards: [
    { id: 'Gym', name: 'Gym', note: 'has the list of members' },
    { id: 'Member', name: 'Member', note: 'has a name' },
    { id: 'Membership', name: 'Membership', note: 'has “paid” and the last day' },
    { id: 'FeeRule', name: 'FeeRule', note: 'has the prices' },
  ],
  facts: [
    {
      id: 'join',
      label: 'add a member',
      good: 'Gym',
      wrong: {
        '*': fail(
          0,
          'Asha joined, and nobody remembers her.',
          'Only Gym has the list. Another class can’t write her into it.',
          upset('asha', 'Am I in or not?'),
        ),
      },
      hint: 'Which class has the list that must get longer?',
      smaller: {
        story: 'A new member comes. What must change?',
        options: [
          { label: 'The list', note: 'Gym has it', right: true, says: 'So Gym adds her.' },
          { label: 'Her name', note: 'Member has it', says: 'Her name was fine before.' },
        ],
      },
    },
    {
      id: 'pay',
      label: 'mark as paid',
      good: 'Membership',
      wrong: {
        Gym: fail(
          1,
          'Ravi paid, and now everybody has paid.',
          'Gym knows all members. “Paid” is about one membership.',
          upset('owner', 'Everybody paid?'),
        ),
        '*': fail(
          1,
          'Ravi paid, and his membership doesn’t know.',
          '“Paid” is a fact of Membership, and it is private. Only Membership can change it.',
          upset('ravi', 'But I paid'),
        ),
      },
      hint: 'Which fact changes when he pays, and who has it?',
      smaller: {
        story: 'Ravi pays. Which class has the fact “paid”?',
        options: [
          { label: 'Membership', note: '', right: true, says: 'So the method belongs there too.' },
          { label: 'Gym', note: '', says: 'It has the list, not the fact.' },
        ],
      },
    },
    {
      id: 'ends',
      label: 'does it end soon?',
      good: 'Membership',
      wrong: {
        '*': fail(
          2,
          'It asks for a date that it doesn’t have.',
          'The last day is kept by Membership. Ask the one who knows.',
          upset('owner', 'Which date?'),
        ),
      },
      hint: 'Who keeps the last day?',
      smaller: {
        story: '“Does it end this week?” Who can answer without asking anybody?',
        options: [
          {
            label: 'Membership',
            note: 'has the last day',
            right: true,
            says: 'It looks, and says yes or no.',
          },
          { label: 'Member', note: 'has a name', says: 'A name has no last day.' },
        ],
      },
    },
    {
      id: 'remind',
      label: 'find everyone to remind',
      good: 'Gym',
      wrong: {
        '*': fail(
          2,
          '“Remind whom?”',
          'To find everyone, you must have everyone. Only Gym has the list.',
          upset('imran', 'Nobody told me'),
        ),
      },
      hint: 'To remind everyone, whom must you find first?',
      smaller: {
        story: 'Two hundred members, and five end this week. Who can go through them all?',
        options: [
          { label: 'Gym', note: 'has the list', right: true, says: 'It asks each one.' },
          { label: 'Membership', note: 'knows only itself', says: 'It has never met the others.' },
        ],
      },
    },
  ],
  waves: [
    { name: 'Asha joins', play: joins },
    { name: 'Ravi pays', play: pays },
    { name: 'Remind all who end in seven days', play: reminds },
  ],
  passed: 'The verb lives where its facts live. That is the shortest rule for methods.',
  others: [
    {
      name: 'Also right: a Reminder class that uses Gym',
      text: 'One class more, and Gym stays small. It pays off when reminders get their own rules.',
    },
  ],
  say: SAY,
  again: {
    title: 'The bookshop, with verbs',
    lead: 'Your three classes from the bookshop. One of these verbs is new.',
    place: 'books',
    cards: [
      { id: 'Book', name: 'Book', note: 'has today’s price' },
      { id: 'BillLine', name: 'BillLine', note: 'has quantity and price paid' },
      { id: 'Bill', name: 'Bill', note: 'has the list of lines' },
    ],
    facts: [
      {
        id: 'add',
        label: 'add a line',
        good: 'Bill',
        wrong: {
          '*': fail(
            0,
            'The second book isn’t on the bill.',
            'Only Bill has the list of lines.',
            upset('ravi', 'I took two books'),
          ),
        },
        hint: 'Which list gets longer?',
        smaller: { story: '', options: [] },
      },
      {
        id: 'cost',
        label: 'what does this line cost?',
        good: 'BillLine',
        wrong: {
          '*': fail(
            1,
            'It asks for a quantity that it doesn’t have.',
            'Quantity and price paid are both on the line.',
            upset('ravi', 'How much is it?'),
          ),
        },
        hint: 'Who has both numbers?',
        smaller: { story: '', options: [] },
      },
      {
        id: 'dearer',
        label: 'change today’s price',
        good: 'Book',
        wrong: {
          '*': fail(
            2,
            'The next buyer pays the old price.',
            'Today’s price is a fact of Book.',
            upset('asha', 'It says ₹200 here'),
          ),
        },
        hint: 'Whose fact changes?',
        smaller: { story: '', options: [] },
      },
    ],
    waves: [
      { name: 'Ravi takes a second book', play: glad('ravi', 'Both are on it') },
      { name: 'He asks what one line costs', play: glad('ravi', '₹400, good') },
      { name: 'A book gets dearer', play: glad('asha', '₹250, all right') },
    ],
    passed: 'Three verbs, three owners, and you only looked at the facts.',
    say: SAY,
  },
};

const LINKS = [
  { id: 'one', label: 'has one' },
  { id: 'many', label: 'has many' },
  { id: 'none', label: 'no link' },
];
const linkSmaller = (story: string, right: string, wrong: string, a: string, b: string) => ({
  story,
  options: [
    { label: right, note: '', right: true, says: a },
    { label: wrong, note: '', says: b },
  ],
});
const links: Design = {
  title: 'Now draw the lines between them',
  lead: 'An interviewer wants to see how classes know each other.',
  facts: [
    {
      id: 'gm',
      label: 'Gym → Member',
      choices: LINKS,
      good: 'many',
      wrong: {
        one: fail(
          0,
          'Ravi joined, and Asha is gone.',
          'There is room for one member. The new one takes the place.',
          upset('asha', 'I was here first'),
        ),
        none: fail(
          2,
          '“Remind whom?”',
          'Gym knows nobody, so it can’t go through them.',
          upset('imran', 'Nobody told me'),
        ),
      },
      hint: 'How many members does one gym have?',
      smaller: linkSmaller(
        'Two people join the same gym.',
        'has many',
        'has one',
        'Both are in.',
        'The second one pushes the first one out.',
      ),
    },
    {
      id: 'mm',
      label: 'Member → Membership',
      choices: LINKS,
      good: 'one',
      wrong: {
        many: fail(
          1,
          'Ravi paid. For which one?',
          'He has one membership at a time. A list makes everybody ask “which?”.',
          upset('owner', 'Which of them?'),
        ),
        none: fail(
          1,
          'Ravi paid, and there is nothing to mark.',
          'He has no way to his membership.',
          upset('ravi', 'But I paid'),
        ),
      },
      hint: 'How many memberships does a member have at the same time?',
      smaller: linkSmaller(
        'Ravi pays at the desk.',
        'has one',
        'has many',
        'So we know which one is paid.',
        '“Which one, please?”',
      ),
    },
    {
      id: 'fm',
      label: 'FeeRule → Member',
      choices: LINKS,
      good: 'none',
      wrong: {
        '*': fail(
          2,
          'A new kind of member closed the fees.',
          'FeeRule needs a number of months, and no person. A line that isn’t needed is one more thing that can break.',
          upset('owner', 'Why are the fees closed?'),
        ),
      },
      hint: 'What does FeeRule need to work out a fee?',
      smaller: linkSmaller(
        'feeFor(3). What does it need to know?',
        'only the months',
        'who the member is',
        'So it needs no line to Member.',
        'Three months cost the same for everybody.',
      ),
    },
  ],
  waves: [
    { name: 'Two people join', play: joins },
    { name: 'Ravi pays', play: pays },
    { name: 'Remind all who end in seven days', play: reminds },
  ],
  passed: 'Three boxes, two lines, and one line that you left out on purpose. That is a **class diagram**.',
  say: SAY,
};

export const gymOnPaper: Level = {
  id: '1.7',
  title: 'The gym on paper',
  place: 'gym',
  minutes: 14,
  fresh: 'Verbs find their class, and lines between classes',
  steps: [
    {
      type: 'read',
      title: '“I started today, and I don’t get this code”',
      text: [
        'A new person joined the gym’s team. They need one page that shows who does what.',
        'In an interview, that page is what you draw on the board.',
      ],
      next: 'Follow one member',
    },
    {
      type: 'follow',
      move: 'Follow',
      stops: [
        {
          title: 'Asha comes in for the first time',
          question: 'What is the verb?',
          options: [
            { label: 'join', right: true },
            { label: 'member', says: 'That is a thing. Things become classes. What happens?' },
            { label: 'be happy', says: 'Nice, but the code can’t do that.' },
          ],
        },
        {
          title: 'Ravi stands at the desk with money',
          question: 'And now?',
          options: [
            { label: 'pay', right: true },
            { label: 'fee', says: 'That is a fact. What does he do?' },
            { label: 'stand', says: 'Nothing in the gym’s books changes by that.' },
          ],
        },
        {
          title: 'Imran’s month ends on Friday',
          question: 'What should the gym do?',
          options: [
            { label: 'remind', right: true },
            { label: 'calendar', says: 'A thing again. Look for the verb.' },
            { label: 'close', says: 'Only if he doesn’t pay.' },
          ],
        },
      ],
    },
    { type: 'design', move: 'Place', design: verbs },
    { type: 'design', move: 'Place', design: links },
    {
      type: 'code',
      title: 'From the page to Java',
      lead: 'A method’s first line is its **signature**: what comes back, its name, what it needs. `LocalDate` is a day.',
      code: 'class Membership {\n  private LocalDate endsOn;\n  private boolean paid = false;\n\n  [[0]] endsWithin([[1]], LocalDate today) { … }\n}\n\nclass Gym {\n  private List<Member> members;\n\n  [[2]] toRemind(LocalDate today) { … }\n}',
      gaps: [
        {
          options: [
            { code: 'boolean', right: true, says: '' },
            { code: 'void', says: 'Who hears the answer? `void` gives nothing back.' },
            { code: 'LocalDate', says: 'We asked “does it end soon?”. That is a yes or a no.' },
          ],
          means: 'A question that starts with “does it” gives back a boolean.',
        },
        {
          options: [
            { code: 'int days', right: true, says: '' },
            { code: 'Member m', says: 'It is asked about itself. It already knows whose it is.' },
            { code: 'boolean days', says: 'Seven isn’t a yes or a no.' },
          ],
          means: 'A whole number. Today it is seven, next year maybe three.',
        },
        {
          options: [
            { code: 'List<Member>', right: true, says: '' },
            { code: 'Member', says: 'Five people end this week. This gives back one.' },
            { code: 'int', says: 'That tells you how many, but not who.' },
          ],
          means: '`List<Member>` is Java’s `Member[]`: many of one kind.',
        },
      ],
      done: 'Anyone can read these three lines and know what the gym can do.',
    },
    {
      type: 'write',
      title: 'Write one yourself',
      lead: 'Ravi pays. Write the whole method `markPaid` in one line. It needs nothing and gives nothing back.',
      before: 'class Membership {\n  private boolean paid = false;',
      after: '}',
      indent: '  ',
      accept: [/^(public )?void markPaid\(\)\{(this\.)?paid=true;\}$/],
      slips: [
        { test: /^(public )?boolean markPaid/, says: 'It gives nothing back. Which word says “nothing”?' },
        { test: /markPaid\(\w+/, says: 'You ask it to pay for somebody. It already knows whose it is.' },
        { test: /^markPaid/, says: 'What does it give back? That word stands in front.' },
        { test: /paid==true/, says: 'Two signs ask a question. One sign gives a value.' },
        { test: /paid=true\}$/, says: 'Nearly. There is a `;` missing before `}`.' },
        {
          test: /markpaid|MarkPaid/,
          says: 'Method names start small, and each new word gets a capital: `markPaid`.',
        },
      ],
      hint: 'What comes back, the name, `()`, and then in `{ }` the one fact that changes.',
      answer: 'void markPaid() { paid = true; }',
      means: '`void` gives nothing back, `()` needs nothing, and the body changes one private fact.',
      play: pays,
    },
    {
      type: 'explain',
      move: 'Explain',
      title: 'Why is “remind” on Gym?',
      lead: 'And why does Gym ask each membership, and not look at the dates itself?',
      good: 'Reminding needs everyone, and only Gym has the list, so it is there. Gym asks each membership “do you end soon?”, because the last day is private there. The cost is one more call for each member.',
    },
    {
      type: 'pick',
      title: 'A quick one, from somewhere else',
      lead: 'A school bus has a list of pupils. Every morning someone ticks who is on board. Where does “is on board” go?',
      options: [
        {
          label: 'On Trip, one for each morning',
          right: true,
          says: 'She can be on board on Monday and at home on Tuesday. Pupil, Stop and Trip: three classes.',
        },
        { label: 'On Pupil', says: 'Then Tuesday wipes out Monday, and nobody can say who was there.' },
        { label: 'On Bus', says: 'Then the whole bus is on board, or nobody.' },
      ],
    },
  ],
  twin: {
    title: 'Which book was sold forty times?',
    lead: 'The bookshop owner asks a new question. Your classes are Shop, Bill, BillLine and Book.',
    place: 'books',
    facts: [
      {
        id: 'who',
        label: 'Who can answer it?',
        choices: [
          { id: 'book', label: 'Book' },
          { id: 'bill', label: 'Bill' },
          { id: 'shop', label: 'Shop, which has all bills' },
        ],
        good: 'shop',
        wrong: {
          book: fail(
            0,
            '“I don’t know who bought me.”',
            'Book has no line to any bill, and it shouldn’t.',
            upset('asha', 'Nobody knows?'),
          ),
          bill: fail(
            0,
            '“I only know this one visit.”',
            'One bill can’t count the others.',
            upset('asha', 'Only today?'),
          ),
        },
        hint: 'To count all sales, what must you have?',
        smaller: {
          story: 'Forty sales on forty bills. Who can go through them all?',
          options: [
            { label: 'The shop', note: 'has all bills', right: true, says: 'It asks each one.' },
            { label: 'The book', note: 'has a title', says: 'It has never seen a bill.' },
          ],
        },
      },
      {
        id: 'link',
        label: 'Should Book now get a list of its bills?',
        choices: [
          { id: 'yes', label: 'Yes, then it can count' },
          { id: 'no', label: 'No, the line goes one way' },
        ],
        good: 'no',
        wrong: {
          yes: fail(
            1,
            'A bill was cancelled, and the book still counts it.',
            'Now two places know about each sale, and they must agree for ever.',
            upset('ravi', 'I gave it back'),
          ),
        },
        hint: 'A sale is cancelled. How many places must hear about it?',
        smaller: {
          story: 'Bill knows Book. Does Book have to know Bill?',
          options: [
            { label: 'No', note: 'one way', right: true, says: 'One place to change.' },
            { label: 'Yes', note: 'both ways', says: 'Two places that can disagree.' },
          ],
        },
      },
    ],
    waves: [
      { name: 'The owner asks', play: glad('asha', 'Forty, thank you') },
      { name: 'A sale is cancelled', play: glad('ravi', 'Gone from the list') },
    ],
    passed:
      'Whoever has them all can count them. And a line in one direction is enough until somebody needs the other.',
    say: [
      { move: 'Place', claim: 'Shop counts the sales,', reason: 'because it has all the bills.' },
      {
        move: 'Explain',
        claim: 'The line goes one way. The cost is',
        reason: 'going through all bills to count.',
      },
    ],
  },
};
