import type { Design, Level } from '../../engine/types';
import { fail, glad, teaIsCalled, upset } from '../plays';

const emptyCup = (who: string) =>
  upset('asha', 'It’s empty!', async (s) => {
    s.say('imran', who);
    await s.wait(1000);
    s.pose('maker', 'reach');
    s.say('maker', 'Token 7!');
    s.show('cup');
    await s.wait(900);
    s.turn('asha', 'back');
    s.move('asha', 0.95, -1.55);
    await s.wait(850);
  });

const SAY: Design['say'] = [
  {
    move: 'Place',
    claim: 'Order keeps its own state, private,',
    reason: 'because then one check protects it everywhere.',
  },
  {
    move: 'Explain',
    claim: 'Only markReady() can change it. The cost is',
    reason: 'that others must ask through a method.',
  },
];

const parcel: Design = {
  title: 'A parcel must be packed, paid and sent',
  lead: 'Two decisions, and one of them is new.',
  facts: [
    {
      id: 'who',
      label: 'Who may write “is it sent?”',
      choices: [
        { id: 'anyone', label: 'Any class that has the parcel' },
        { id: 'only', label: 'Only Parcel itself' },
      ],
      good: 'only',
      wrong: {
        anyone: fail(
          0,
          'A parcel left the shop unpacked.',
          'Another class wrote “sent” and walked past every check.',
          emptyCup('I’ll just mark it sent'),
        ),
      },
      hint: 'Your check is inside send(). Who can still walk around it?',
      smaller: { story: '', options: [] },
    },
    {
      id: 'check',
      label: 'What does send() check?',
      choices: [
        { id: 'packed', label: 'That it is packed' },
        { id: 'paid', label: 'That it is paid' },
        { id: 'both', label: 'That it is packed and paid' },
      ],
      good: 'both',
      wrong: {
        packed: fail(
          1,
          'It was sent before it was paid.',
          'Packed was checked, paid was not.',
          upset('maker', 'Nobody has paid for it'),
        ),
        paid: fail(
          0,
          'A parcel left the shop unpacked.',
          'Paid was checked, packed was not.',
          emptyCup('It’s paid, off it goes'),
        ),
      },
      hint: 'Name everything that must be true before it leaves. How many are there?',
      smaller: { story: '', options: [] },
    },
  ],
  waves: [
    { name: 'Someone sends it too early', play: glad('imran', 'It says no. Good.') },
    { name: 'It is packed, but not paid', play: glad('maker', 'It waits here') },
    { name: 'A normal parcel', play: teaIsCalled('Parcel 7!') },
  ],
  passed: 'One method, two checks, and no way around it.',
  say: SAY,
};

const design: Design = {
  title: 'Fix it with two decisions',
  lead: 'Order may stay almost as it is.',
  facts: [
    {
      id: 'who',
      label: 'Who may write “is it ready?”',
      choices: [
        { id: 'anyone', label: 'Any class that has the order' },
        { id: 'only', label: 'Only Order itself' },
      ],
      good: 'only',
      wrong: {
        anyone: fail(
          0,
          'An empty cup was handed out.',
          'A helper wrote `isReady = true` from outside. No check inside Order could stop that.',
          emptyCup('isReady = true!'),
        ),
      },
      hint: 'Who can write `isReady = true` right now?',
      smaller: {
        story: 'One order, one helper in a hurry. Which one is safe?',
        options: [
          {
            label: 'Private',
            note: 'only Order can write it',
            right: true,
            says: 'The helper has to ask Order, and Order can say no.',
          },
          {
            label: 'Open',
            note: 'everyone can write it',
            says: 'The helper writes “ready” before there is tea.',
          },
        ],
      },
    },
    {
      id: 'check',
      label: 'When may it become ready?',
      choices: [
        { id: 'always', label: 'Whenever someone calls markReady()' },
        { id: 'made', label: 'Only if the tea is made' },
        { id: 'pour', label: 'pour() makes it ready by itself' },
      ],
      good: 'made',
      alsoGood: ['pour'],
      wrong: {
        always: fail(
          0,
          'An empty cup was handed out.',
          'markReady() believed the helper. It never asked if there was tea.',
          emptyCup('markReady()!'),
        ),
      },
      hint: 'A helper calls markReady() before the tea is poured. What does your method answer?',
      smaller: {
        story: 'The cup is empty, and someone calls markReady(). What should happen?',
        options: [
          {
            label: 'Nothing',
            note: 'it checks first',
            right: true,
            says: 'It asks “is it made?”, and stays not ready.',
          },
          { label: 'It says ready', note: 'it does as told', says: 'And Asha drinks air.' },
        ],
      },
    },
  ],
  waves: [
    {
      name: 'A helper is too early',
      play: glad('imran', 'It says: not yet', (s) => s.say('imran', 'markReady()?')),
    },
    { name: 'Someone writes “not ready” by mistake', play: glad('maker', 'They can’t. It’s private.') },
    { name: 'A normal order', play: teaIsCalled() },
  ],
  passed: 'The facts are private, and one check decides.',
  others: [
    {
      name: 'Also right: pour() makes it ready',
      text: 'One method less to call, so nobody can forget it. The cost: no tea can wait between poured and ready, for example for sugar.',
    },
  ],
  say: SAY,
  again: parcel,
};

export const busyMorning: Level = {
  id: '1.2',
  title: 'Busy morning',
  place: 'tea',
  minutes: 12,
  fresh: 'private: a class looks after its own facts',
  steps: [
    {
      type: 'read',
      title: 'Two complaints before breakfast',
      text: [
        '“An empty cup was handed out.”',
        '“My tea was ready, and then it wasn’t.”',
        'The classes from yesterday are right. Something else is wrong.',
      ],
      next: 'Look at the code',
      setup: emptyCup('isReady = true!'),
    },
    {
      type: 'pick',
      move: 'Follow',
      title: 'What let this happen?',
      code: 'class Order {\n  boolean isMade = false;\n  boolean isReady = false;\n\n  void pour()      { isMade = true; }\n  void markReady() { isReady = true; }\n}',
      options: [
        {
          label: 'Every class can write `isReady`, at any time',
          right: true,
          says: 'A helper in a hurry wrote it, before there was tea.',
        },
        {
          label: '`isReady` should be on MenuItem',
          says: 'Then three people come for one cup again. The place is right.',
        },
        { label: '`isReady` starts as `false`', says: 'It has to. A new order isn’t ready.' },
      ],
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'read',
      title: 'The word for it: private',
      text: [
        '`private` means: only this class may touch it. Others call a method, and the method can say no.',
        'In TypeScript, `private` is checked while you write. In Java it is kept while the program runs too.',
        'Interviewers call this **encapsulation**: a class looks after its own facts.',
      ],
    },
    {
      type: 'code',
      title: 'Close it, and check',
      lead: 'Two small changes in the same class.',
      code: 'class Order {\n  private boolean isMade = false;\n  [[0]] boolean isReady = false;\n\n  void pour() { isMade = true; }\n\n  void markReady() {\n    [[1]]\n  }\n}',
      gaps: [
        {
          options: [
            { code: 'private', right: true, says: '' },
            { code: 'final', says: '`final` means that it never changes again. This one must change once.' },
            { code: 'public', says: 'That opens the door even wider.' },
          ],
          means: 'Now only the code inside Order can write it.',
        },
        {
          options: [
            { code: 'if (isMade) isReady = true;', right: true, says: '' },
            {
              code: 'if (isReady) isReady = true;',
              says: 'You ask the fact that you want to set. What must have happened before?',
            },
            { code: 'isMade = true;', says: 'That says that there is tea. Nobody has poured any.' },
          ],
          means: 'If the tea isn’t made, nothing happens. The helper can call it as often as they like.',
        },
      ],
      done: 'Two changes, and both complaints are gone.',
    },
    {
      type: 'write',
      title: 'Let others look',
      lead: '`isReady` is private now, so the board can’t read it. Write the line that gives the answer back.',
      before: 'boolean isReady() {',
      after: '}',
      indent: '  ',
      accept: [/^return (this\.)?isReady;$/],
      slips: [
        { test: /^return (this\.)?isReady$/, says: 'Nearly. Java wants a `;` at the end.' },
        {
          test: /^return isReady\(\);?$/,
          says: 'That calls this same method again, and again, for ever. Give back the fact, without `()`.',
        },
        {
          test: /^isReady;?$/,
          says: 'You name the fact, but you don’t hand it over. Which word gives an answer back?',
        },
        { test: /^return (true|false);?$/, says: 'Then every order gives the same answer.' },
        { test: /=/, says: 'This would change it. The board only wants to look.' },
      ],
      hint: 'One word that gives back, then the name of the fact, then `;`.',
      answer: 'return isReady;',
      means: '`return` hands the answer to whoever asked. They can read it, and still not change it.',
    },
    {
      type: 'explain',
      move: 'Explain',
      title: 'Why private?',
      lead: 'From now on you say it in your own words. A choice, a reason from this stall, a cost.',
      good: 'I keep “is it ready?” private in Order, because then one check protects it from every helper in a hurry. The cost is that others must ask through a method.',
    },
  ],
  twin: {
    title: 'The parcel comes back',
    lead: 'A parcel is packed and delivered. The customer sends it back, and tomorrow it goes out once more.',
    facts: [
      {
        id: 'who',
        label: 'Who may write “delivered”?',
        choices: [
          { id: 'only', label: 'Only Parcel itself' },
          { id: 'driver', label: 'The driver’s app, directly' },
        ],
        good: 'only',
        wrong: {
          driver: fail(
            0,
            'An unpacked parcel says “delivered”.',
            'The driver’s app wrote it, and no check could stop it.',
            upset('asha', 'Nothing came'),
          ),
        },
        hint: 'Where does your check live, and who can walk around it?',
        smaller: {
          story: 'The driver taps “delivered” by mistake.',
          options: [
            {
              label: 'Ask Parcel',
              note: 'through a method',
              right: true,
              says: 'Parcel checks, and says no.',
            },
            {
              label: 'Write it',
              note: 'straight into the fact',
              says: 'Now it is delivered, and nobody has it.',
            },
          ],
        },
      },
      {
        id: 'back',
        label: 'What does returned() clear?',
        choices: [
          { id: 'nothing', label: 'Nothing. It is still packed and delivered' },
          { id: 'delivered', label: 'Only “delivered”' },
          { id: 'both', label: '“Delivered” and “packed”' },
        ],
        good: 'both',
        wrong: {
          nothing: fail(
            1,
            'It can’t go out again.',
            'It still says delivered, so the shop thinks that all is well.',
            upset('maker', 'It says it is at her home'),
          ),
          delivered: fail(
            2,
            'It went out in a torn box.',
            'It was opened at home. “Packed” is no longer true.',
            upset('imran', 'The box is open'),
          ),
        },
        hint: 'After it comes back, which of the two facts are still true?',
        smaller: {
          story: 'A returned box stands on the counter, opened.',
          options: [
            {
              label: 'Packed: no',
              note: 'and delivered: no',
              right: true,
              says: 'It has to be packed again first.',
            },
            { label: 'Packed: yes', note: 'it was packed once', says: 'Look at it. It is open.' },
          ],
        },
      },
    ],
    waves: [
      { name: 'Someone taps “delivered” too early', play: glad('imran', 'It says: not yet') },
      { name: 'It comes back', play: glad('maker', 'Back on the shelf') },
      { name: 'It goes out once more', play: teaIsCalled('Parcel 7!') },
    ],
    passed: 'A fact that was true once isn’t true for ever. The class that keeps it must also take it back.',
    say: [
      { move: 'Place', claim: 'returned() clears both facts,', reason: 'because the box was opened.' },
      {
        move: 'Explain',
        claim: 'Parcel does it itself. The cost is',
        reason: 'one more method to remember.',
      },
    ],
  },
};
