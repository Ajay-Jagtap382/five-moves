import type { Design, Failure, Level, Placed } from '../../engine/types';
import { fail, glad, upset } from '../plays';

const JOBS = ['join', 'fee', 'text', 'print', 'remind'] as const;
const NAME: Record<string, string> = {
  join: 'joining',
  fee: 'the fee',
  text: 'the card text',
  print: 'printing',
  remind: 'reminders',
};

const paperUp = (n: number, who: string, says: string) =>
  glad(who, says, async (s) => {
    s.move('job' + n, 0, 0, 0.5, 300);
    await s.wait(500);
    s.move('job' + n, 0, 0, 0, 300);
  });
const deskCloses = (who: string, says: string) =>
  upset(who, says, async (s) => {
    s.bump(['job0', 'job1', 'job2', 'job3', 'job4']);
    s.show('closed');
    s.pose('owner', 'sad');
    await s.wait(700);
  });

/** Any class may take any role, so we look at which jobs share a class. */
function judgeJobs(p: Placed): Failure[] {
  const result: Failure[] = [];
  const mates = (job: string) => JOBS.filter((j) => j !== job && p[j] === p[job]);
  const withFee = mates('fee');
  if (withFee.length) {
    result.push({
      ...fail(
        0,
        'A new fee closed more than the fee.',
        `${cap(NAME[withFee[0]])} shares a class with the fee. So it was opened too, and had to be tested again.`,
        deskCloses('asha', 'I only want to join'),
      ),
      fact: 'fee',
    });
  }
  if (p.text !== p.print) {
    result.push({
      ...fail(
        1,
        'One new line on the card, two classes to open.',
        'Card text and printing change together. A new line needs both, so they belong in one class.',
        upset('owner', 'Which one do I change first?'),
      ),
      fact: 'print',
    });
  }
  const withCard = mates('text').filter((j) => j === 'join' || (j === 'remind' && p.text !== p.print));
  if (withCard.length) {
    result.push({
      ...fail(
        1,
        'A new line on the card broke something else.',
        `${cap(NAME[withCard[0]])} shares a class with the card text. Nobody asked to change that.`,
        deskCloses('ravi', 'It worked yesterday'),
      ),
      fact: 'text',
    });
  }
  const withReminder = mates('remind').filter((j) => j !== 'fee');
  if (withReminder.length) {
    result.push({
      ...fail(
        2,
        'The printer broke, and other things stopped with it.',
        `Reminders share a class with ${NAME[withReminder[0]]}. One trouble became two.`,
        upset('imran', 'Nobody reminded me'),
      ),
      fact: 'remind',
    });
  } else if (p.print === p.join && p.print === p.text) {
    // already reported through the card text
  } else if (p.print === p.join) {
    result.push({
      ...fail(
        2,
        'The printer broke, and nobody could join.',
        'Printing shares a class with joining.',
        deskCloses('asha', 'I can’t join?'),
      ),
      fact: 'print',
    });
  }
  return result;
}
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

const jobHint = (
  hint: string,
  story: string,
  right: string,
  wrong: string,
  saysRight: string,
  saysWrong: string,
) => ({
  wrong: {},
  hint,
  smaller: {
    story,
    options: [
      { label: right, note: '', right: true, says: saysRight },
      { label: wrong, note: '', says: saysWrong },
    ],
  },
});

const SAY: Design['say'] = [
  { move: 'Place', claim: 'I group jobs by', reason: 'the reason why they change.' },
  {
    move: 'Break',
    claim: 'A new fee edits FeeRule and nothing else,',
    reason: 'because nothing else lives there.',
  },
  {
    move: 'Explain',
    claim: 'Fees and reminders are apart. The cost is',
    reason: 'four small classes to read in place of one.',
  },
];

const CLASSES = ['JoinDesk', 'FeeRule', 'MemberCard', 'Reminder'];
const design: Design = {
  title: 'Pull the five jobs apart',
  lead: 'Put jobs that change for the same reason into one class. You don’t need every class.',
  cards: [1, 2, 3, 4, 5].map((n) => ({
    id: 'c' + n,
    name: 'Class ' + n,
    note: '',
    ourName: CLASSES[n - 1] ?? 'Class 5',
  })),
  facts: [
    {
      id: 'join',
      label: 'add a member',
      good: 'c1',
      ...jobHint(
        'What else changes on the day when joining changes?',
        'Joining gets a new question. What else must change?',
        'Nothing',
        'The fee',
        'So joining stands alone.',
        'The fee is the same as before.',
      ),
    },
    {
      id: 'fee',
      label: 'work out the fee',
      good: 'c2',
      ...jobHint(
        'The fee changed last month. What had to close with it?',
        'The owner says: “₹900 from Monday.” What do you want to open?',
        'Only the fee',
        'The whole desk',
        'One small class, and the desk goes on.',
        'Then every job must be tested again.',
      ),
    },
    {
      id: 'text',
      label: 'write the card’s text',
      good: 'c3',
      ...jobHint(
        'A new line on the card. How many classes do you open?',
        'The card gets a blood group line. Which two change together?',
        'Text and printing',
        'Text and joining',
        'They change for one reason: the card.',
        'Joining works as before.',
      ),
    },
    {
      id: 'print',
      label: 'print the card',
      good: 'c3',
      ...jobHint(
        'When the card’s text changes, who must make room for it?',
        'The text gets one line longer. Who has to know?',
        'The printing',
        'The reminders',
        'So these two stay together.',
        'A reminder has no card in it.',
      ),
    },
    {
      id: 'remind',
      label: 'remind members',
      good: 'c4',
      ...jobHint(
        'The printer breaks. Should reminders stop?',
        'No paper today. What must still work?',
        'Reminders',
        'Nothing, close the gym',
        'So they can’t live with the printer.',
        'A gym doesn’t need paper to be open.',
      ),
    },
  ],
  judge: judgeJobs,
  waves: [
    { name: 'The fee changes', play: paperUp(1, 'owner', 'Done in a minute') },
    { name: 'The card gets a new line', play: paperUp(2, 'ravi', 'Nice card') },
    { name: 'The printer breaks', play: glad('imran', 'I still got my reminder') },
  ],
  passed:
    'Each class has one reason to change. We would call them JoinDesk, FeeRule, MemberCard and Reminder.',
  say: SAY,
  again: {
    title: 'A school office',
    lead: 'Two of these jobs look alike. Look at why they change, not at how they look.',
    cards: [1, 2, 3, 4].map((n) => ({
      id: 's' + n,
      name: 'Class ' + n,
      note: '',
      ourName: ['Admission', 'BusList', 'FeeList', 'Printer'][n - 1],
    })),
    facts: [
      {
        id: 'pupil',
        label: 'add a pupil',
        good: 's1',
        ...jobHint('A new form for new pupils. Must the lists be tested again?', '', '', '', '', ''),
      },
      {
        id: 'bus',
        label: 'make the bus list',
        good: 's2',
        ...jobHint('When does the bus list change? And the fee list?', '', '', '', '', ''),
      },
      {
        id: 'fees',
        label: 'make the fee list',
        good: 's3',
        ...jobHint('When does the fee list change? And the bus list?', '', '', '', '', ''),
      },
      {
        id: 'paper',
        label: 'print any list',
        good: 's4',
        ...jobHint('A new printer comes. How many lists do you want to open?', '', '', '', '', ''),
      },
    ],
    judge: (p) => {
      const out: Failure[] = [];
      const together = (a: string, b: string) => p[a] === p[b];
      if (together('bus', 'fees'))
        out.push({
          ...fail(
            0,
            'A road was closed, and the fees had to be checked again.',
            'Both are lists, but one changes with the roads and one with the prices.',
            upset('owner', 'Why are the fees closed?'),
          ),
          fact: 'bus',
        });
      if (together('bus', 'pupil'))
        out.push({
          ...fail(
            0,
            'A road was closed, and nobody could be added.',
            'Adding a pupil shares a class with the bus list.',
            deskCloses('asha', 'My son is new here'),
          ),
          fact: 'pupil',
        });
      if (together('fees', 'pupil'))
        out.push({
          ...fail(
            1,
            'The fee changed, and nobody could be added.',
            'Adding a pupil shares a class with the fee list.',
            deskCloses('asha', 'My son is new here'),
          ),
          fact: 'pupil',
        });
      for (const list of ['bus', 'fees', 'pupil'])
        if (together(list, 'paper'))
          out.push({
            ...fail(
              2,
              'A new printer came, and a list had to be opened.',
              'Printing shares a class with one of the jobs. The next printer opens it again.',
              upset('owner', 'It is only a printer'),
            ),
            fact: 'paper',
          });
      return out;
    },
    waves: [
      { name: 'A road is closed', play: paperUp(1, 'owner', 'New bus list, done') },
      { name: 'The school fee changes', play: paperUp(2, 'owner', 'New fee list, done') },
      { name: 'A new printer comes', play: glad('owner', 'Plug it in, that’s all') },
    ],
    passed:
      'The two lists look alike and change for different reasons. So they live apart, and both use the printer.',
    say: SAY,
  },
};

const oneOf = (
  complaint: string,
  code: string,
  options: { label: string; right?: boolean; says: string }[],
) => ({
  type: 'pick' as const,
  move: 'Follow' as const,
  title: complaint,
  lead: code,
  options,
});

export const gymDesk: Level = {
  id: '1.3',
  title: 'Gym desk',
  place: 'gym',
  minutes: 14,
  fresh: 'One class, one reason to change',
  steps: [
    {
      type: 'read',
      title: '“A new fee, and my desk is closed all day”',
      text: [
        'One class does five jobs: it adds members, works out the fee, writes the card, prints it and reminds people.',
        'Three complaints lie on the counter. Find out what each one has in common.',
      ],
      next: 'Read the first one',
      setup: deskCloses('asha', 'Closed? I want to join'),
    },
    oneOf('“The new fee closed the desk for a day”', 'What is to blame?', [
      {
        label: 'The fee is worked out inside the desk',
        right: true,
        says: 'To change one number, someone had to open the whole desk and test it again.',
      },
      { label: 'The card is printed inside the desk', says: 'Printing worked fine all day.' },
      { label: 'The desk has too few helpers', says: 'More people can’t open a closed class.' },
    ]),
    oneOf('“Reminders stopped when the printer broke”', 'And this one?', [
      {
        label: 'Reminders and printing share one method',
        right: true,
        says: 'Printing failed on line 3, so line 4 never ran.',
      },
      { label: 'The fee is wrong', says: 'The fee didn’t change today.' },
      { label: 'Members don’t read their messages', says: 'None was sent.' },
    ]),
    { type: 'design', move: 'Place', design },
    {
      type: 'read',
      title: 'Your first big word: single responsibility',
      text: [
        'A class should have **one reason to change**. It is the S in SOLID, and interviewers use that name.',
        'It doesn’t mean “one method”. Card text and printing are two jobs with one reason, so they stay together.',
        '**Not when** splitting makes one change touch two classes. That is what you saw with the card.',
      ],
    },
    {
      type: 'code',
      title: 'The desk asks for the fee',
      lead: 'The fee has moved to its own class. How does the desk get it?',
      code: 'class FeeRule {\n  int feeFor(int months) {\n    return months * 1000;\n  }\n}\n\nclass JoinDesk {\n  String join(String name, int months, [[0]]) {\n    return name + " pays " + [[1]];\n  }\n}',
      gaps: [
        {
          options: [
            { code: 'FeeRule fees', right: true, says: '' },
            {
              code: 'int fee',
              says: 'Then whoever calls the desk must work out the fee. The job came back by the side door.',
            },
            { code: 'fees FeeRule', says: 'In Java the type stands first, then the name.' },
          ],
          means: 'The desk is handed a FeeRule, the way a component gets its props.',
        },
        {
          options: [
            { code: 'fees.feeFor(months)', right: true, says: '' },
            { code: 'feeFor(months)', says: 'This desk has no fee method any more. Who has it?' },
            {
              code: 'months * 1000',
              says: 'Now the rule stands in two places. The fee changes, and which of the two do you edit?',
            },
          ],
          means: 'Object, dot, method. The desk asks, and doesn’t know how the fee is made.',
        },
      ],
      done: 'When the fee changes, JoinDesk stays closed.',
    },
    {
      type: 'write',
      title: 'The new price',
      lead: 'A year or longer costs ₹900 a month. Write the line. `>=` means “this much or more”.',
      before: 'int feeFor(int months) {',
      after: '  return months * 1000;\n}',
      indent: '  ',
      accept: [
        /^if\(months(>=12|>11)\)\{?return (months\*900|900\*months);\}?$/,
        /^if\((12<=|11<)months\)\{?return (months\*900|900\*months);\}?$/,
      ],
      slips: [
        { test: /^if\(months>12\)/, says: 'Someone who joins for exactly twelve months pays the old price.' },
        { test: /^if months/, says: 'Java wants brackets around the question: `if (…)`.' },
        { test: /^if\(months(==|=)12\)/, says: 'And someone who joins for thirteen?' },
        { test: /return 900;/, says: 'That is ₹900 for the whole year. It should be for each month.' },
        {
          test: /^if\(months>=12\)(months|return months\*900$)/,
          says: 'Give the answer back with `return`, and end with `;`.',
        },
        { test: /^return/, says: 'This would be for everybody. It is only for a year or longer.' },
      ],
      hint: 'If months is at least 12, give back months times 900.',
      answer: 'if (months >= 12) return months * 900;',
      means: 'After `return`, the method is over. So the old line below is only for shorter stays.',
      play: paperUp(1, 'owner', 'Changed, and the desk is open'),
    },
    {
      type: 'explain',
      move: 'Explain',
      title: 'Why four classes?',
      lead: 'One friend says: “Five jobs, five classes.” Tell them why it is four, and what it costs.',
      good: 'I group jobs by the reason why they change. Card text and printing change together, so they share a class. The fee changes on its own, so it stands alone. The cost is four small classes to read in place of one.',
    },
  ],
  twin: {
    title: 'The school moves house',
    lead: 'The bus list and the fee list both print the school’s address on top.',
    facts: [
      {
        id: 'address',
        label: 'Where does the address live?',
        choices: [
          { id: 'copy', label: 'In both lists, a copy each' },
          { id: 'bus', label: 'In BusList, and FeeList asks it' },
          { id: 'own', label: 'In one small class that both use' },
        ],
        good: 'own',
        wrong: {
          copy: fail(
            0,
            'The fee list still shows the old street.',
            'Two copies of one fact, and only one was changed.',
            upset('asha', 'I went to the old school'),
          ),
          bus: fail(
            1,
            'The bus list was closed, and no fee list came out.',
            'The fee list hung on a class that changes for another reason.',
            upset('owner', 'What have buses to do with fees?'),
          ),
        },
        hint: 'The school moves. How many places do you edit? And who should not notice?',
        smaller: {
          story: 'One street name, two lists.',
          options: [
            { label: 'One place', note: 'both ask it', right: true, says: 'One edit, and both are right.' },
            { label: 'Two copies', note: 'one in each', says: 'One day you forget one.' },
          ],
        },
      },
      {
        id: 'join',
        label: 'Should the two lists become one class now?',
        choices: [
          { id: 'yes', label: 'Yes, they share the address' },
          { id: 'no', label: 'No, they still change for different reasons' },
        ],
        good: 'no',
        wrong: {
          yes: fail(
            2,
            'A road was closed, and the fees had to be checked again.',
            'Sharing one small thing is no reason to share everything.',
            deskCloses('ravi', 'The fees are closed?'),
          ),
        },
        hint: 'When does each list change?',
        smaller: {
          story: 'A road is closed. What must you open?',
          options: [
            { label: 'The bus list', note: 'only that', right: true, says: 'So keep them apart.' },
            { label: 'Both lists', note: 'they are one class', says: 'The fees have no roads in them.' },
          ],
        },
      },
    ],
    waves: [
      { name: 'The school moves', play: paperUp(2, 'owner', 'One edit') },
      { name: 'The bus list is closed for a day', play: glad('ravi', 'My fee list came') },
      { name: 'A road is closed', play: paperUp(1, 'owner', 'Only the bus list') },
    ],
    passed: 'What is shared gets its own small class. What changes apart stays apart.',
    say: [
      {
        move: 'Place',
        claim: 'The address gets its own class,',
        reason: 'because both lists need the same one.',
      },
      { move: 'Explain', claim: 'I don’t join the lists. The cost is', reason: 'one more small class.' },
    ],
  },
};
