import type { Design, Level } from '../../engine/types';
import type { Stage } from '../../art/Stage';
import { decide, fail, glad, small, upset } from '../plays';

const asks = async (s: Stage) => {
  s.move('ravi', 2.2, -0.9);
  await s.wait(700);
  s.say('ravi', 'This dictionary, please');
  await s.wait(1000);
};
const SAY: Design['say'] = [
  { move: 'Ask', claim: 'Do reference copies differ in anything else? No.' },
  { move: 'Follow', claim: 'A reader asks for a copy, and the desk calls lend().' },
  { move: 'Break', claim: 'With a child class that throws an error,', reason: 'every old place that lends can now fail.' }, // prettier-ignore
  { move: 'Place', claim: 'So the difference is a fact inside the copy.' },
  {
    move: 'Explain',
    claim: 'A copy has a lending rule, because not every copy keeps the promise to be borrowed. The cost is',
    reason: 'one check that everybody passes through.',
  },
];

const design: Design = {
  title: 'How do we say “this one stays here”?',
  lead: 'Three decisions. The old desk calls `lend()` on every copy.',
  facts: [
    decide(
      'how',
      'How does a copy show that it may not leave?',
      [
        ['fact', 'A fact on each copy: may it leave?'],
        ['child', 'A child class whose lend() throws an error'],
        ['ifs', 'Ifs that ask which class it is'],
        ['types', 'Two types, and only one of them has lend()'],
      ],
      'fact',
      'Can you hand a ReferenceCopy to code that expects any BookCopy?',
      {
        child: fail(
          0,
          'The desk crashed.',
          'It trusted that every BookCopy can be lent. The child broke that promise.',
          upset('asha', 'It’s all dark now', asks),
        ),
        ifs: fail(
          1,
          'Three ifs to change, and one was forgotten.',
          '“Teachers only” is a third class, and every if must learn about it.',
          upset('ravi', 'The desk said yes!', asks),
        ),
      },
      small(
        'You order “any car” and get one that refuses to drive.',
        ['It was no real car', '', 'If it can’t do what a car promises, it must not be called one.'],
        ['You should have asked', '', 'Every driver, every time? The promise was in the name.'],
      ),
      ['types'],
    ),
    decide(
      'answer',
      'Someone asks for a dictionary. What does lend() do?',
      [
        ['false', 'It answers false'],
        ['silent', 'Nothing, without a word'],
        ['throw', 'It stops the program with an error'],
      ],
      'false',
      'It is a normal question with a normal no. What does the desk need?',
      {
        silent: fail(
          0,
          'He walked out with nothing, and the desk said “thank you”.',
          'Nobody told the desk that it didn’t work.',
          upset('ravi', 'So do I have it?', asks),
        ),
        throw: fail(
          0,
          'The desk crashed.',
          'A “no” is not an accident. It happens ten times a day.',
          upset('asha', 'It’s all dark now', asks),
        ),
      },
      small(
        'You ask in a shop for blue shoes. They have none.',
        ['“No, sorry”', '', 'A clear answer, and you go on.'],
        ['They ring the fire bell', '', 'That is for accidents.'],
        ['They say nothing', '', 'Are you still waiting?'],
      ),
    ),
    decide(
      'list',
      'The desk wants to know which copies must stay. Who knows?',
      [
        ['copy', 'Each copy, it is asked'],
        ['desk', 'The desk keeps its own list'],
      ],
      'copy',
      'A second desk opens on Monday. What does it need?',
      {
        desk: fail(
          2,
          'The new desk lent the atlas.',
          'It had no list. The fact was kept away from the thing it is about.',
          upset('ravi', 'They gave it to me!'),
        ),
      },
      small(
        'Food in a kitchen for ten cooks. Where do you write “not for sale”?',
        ['On the box', '', 'Everybody who takes it can read it.'],
        ['On a list of one cook', '', 'The other nine sell it.'],
      ),
    ),
  ],
  waves: [
    { name: 'Someone asks for a dictionary', play: glad('ravi', 'Ah, I read it here then', asks) },
    { name: 'A third kind: teachers only', play: glad('asha', 'One more value') },
    { name: 'A second desk opens', play: glad('ravi', 'Same answer over there') },
  ],
  passed:
    'A child class must keep every promise of its parent, so that nobody is surprised. That is **Liskov substitution**, the L in SOLID.',
  others: [
    {
      name: 'Also right: two types, and only one can be lent',
      text: 'BookCopy without `lend()`, and LoanCopy with it. Then a dictionary can’t even be asked. The cost: one more type to read.',
    },
  ],
  say: SAY,
  again: {
    title: 'Some may leave, but only at the weekend',
    lead: 'The director has one more wish.',
    facts: [
      decide(
        'ask',
        'What becomes of “may it leave?”',
        [
          ['day', 'A question with a day: mayLeave(today)'],
          ['child', 'A class WeekendCopy'],
          ['flip', 'Somebody switches the fact every Friday evening'],
        ],
        'day',
        'The answer now depends on something. Who hands it in?',
        {
          child: fail(1, 'A weekend copy for teachers only. Which class is it?', 'Two differences, and each copy has only one class.', upset('asha', 'Both, please')), // prettier-ignore
          flip: fail(0, 'On Friday, somebody was ill.', 'Fifty copies stayed inside. And on Monday nobody switched them back.', upset('ravi', 'But it’s Saturday!')), // prettier-ignore
        },
      ),
      decide(
        'today',
        'Who tells the copy which day it is?',
        [
          ['hand', 'Whoever asks hands the day in'],
          ['clock', 'The copy looks at the clock itself'],
        ],
        'hand',
        'How do you test on a Tuesday that Saturday works?',
        {
          clock: fail(2, 'The tests are green only at the weekend.', 'The copy looks at the real clock, so a test can’t choose the day.', upset('asha', 'Wait until Saturday?')), // prettier-ignore
        },
      ),
    ],
    waves: [
      { name: 'It is Saturday', play: glad('ravi', 'See you on Monday') },
      { name: 'For teachers, and only at the weekend', play: glad('asha', 'Two facts, no new class') },
      { name: 'You test it on a Tuesday', play: glad('asha', 'Green') },
    ],
    passed: 'Still a fact of the copy, still no child class. Only the question got longer.',
    say: SAY,
  },
};

export const referenceShelf: Level = {
  id: '2.5',
  title: 'The reference shelf',
  place: 'books',
  minutes: 20,
  fresh: 'extends, and the promise of a parent',
  steps: [
    {
      type: 'read',
      title: '“The desk crashed when someone lent a dictionary”',
      text: [
        'Some copies must never leave the building: dictionaries, atlases, old maps.',
        'A colleague had a neat idea and made a **child class**. First see what that is. Then find out why it hurts.',
      ],
      setup: upset('asha', 'It’s all dark now', asks),
    },
    {
      type: 'read',
      title: 'New Java: extends',
      text: [
        '`class ReferenceCopy extends BookCopy` means: a ReferenceCopy **is a** BookCopy. It gets everything the parent has, and may change some of it.',
        '`super(...)` runs the constructor of the parent first. It is the same in TypeScript.',
      ],
      code: 'class ReferenceCopy extends BookCopy {\n  ReferenceCopy(int id) { super(id); }\n\n  void lend() {\n    throw new IllegalStateException("Stays here");\n  }\n}',
    },
    {
      type: 'pick',
      move: 'Break',
      title: 'Where does it crash?',
      lead: 'This line at the desk is two years old. Nobody has touched it.',
      code: 'void lendAll(List<BookCopy> basket) {\n  for (BookCopy c : basket) c.lend();\n}',
      options: [
        {
          label: 'Nowhere, a ReferenceCopy is a BookCopy',
          says: 'Java agrees, and lets it into the list. That is the trap.',
        },
        {
          label: 'Here, when a dictionary is in the basket',
          right: true,
          says: 'Old code, never touched, and now it can fail. The books after it aren’t lent either.',
          play: upset('ravi', 'And my other books?', asks),
        },
        { label: 'In the class ReferenceCopy', says: 'It does exactly what was written there.' },
      ],
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'code',
      title: 'One class, one more fact',
      lead: 'Everybody who lends now gets a clear answer.',
      code: 'class BookCopy {\n  private final boolean canLeave;\n  private boolean onLoan = false;\n\n  boolean isFree() { return [[0]]; }\n\n  boolean lend() {\n    if ([[1]]) return false;\n    onLoan = true;\n    return true;\n  }\n}',
      gaps: [
        {
          options: [
            { code: 'canLeave && !onLoan', right: true, says: '' },
            {
              code: 'canLeave || !onLoan',
              says: '`||` means or. Then a dictionary on the shelf counts as free.',
            },
            { code: '!onLoan', says: 'Then the dictionary goes home with him.' },
          ],
          means: 'It may leave, and it is here. Both must be true.',
        },
        {
          options: [
            { code: 'isFree()', says: 'That is turned round: the free ones get a no.' },
            { code: 'onLoan', says: 'And the dictionary?' },
            { code: '!isFree()', right: true, says: '' },
          ],
          means: 'One question, asked in one place. DRY again.',
        },
      ],
      done: 'The child class is gone. The desk was not touched.',
    },
    {
      type: 'write',
      title: 'Make a dictionary',
      lead: 'The constructor is `BookCopy(boolean canLeave)`. Write the line that makes a copy that must stay, and call it `atlas`.',
      before: '',
      after: '',
      indent: '',
      accept: [/^(final )?BookCopy atlas=new BookCopy\(false\);$/, /^var atlas=new BookCopy\(false\);$/],
      slips: [
        { test: /BookCopy\(true\)/, says: '`true` means: it may leave. This one must stay.' },
        { test: /^(const|let)/, says: 'In Java the type stands in front: `BookCopy atlas = …`.' },
        { test: /ReferenceCopy/, says: 'We just took that class away. A value is enough.' },
        { test: /=BookCopy\(/, says: 'A new object needs the word `new`.' },
        { test: /BookCopy\(\)/, says: 'The constructor wants to know: may it leave?' },
        { test: /\)$/, says: 'Nearly. Java wants a `;` at the end.' },
      ],
      hint: 'Type, name, `=`, `new`, and the answer to “may it leave?” in brackets.',
      answer: 'BookCopy atlas = new BookCopy(false);',
      means: 'A difference in one value needs no class of its own.',
    },
    {
      type: 'pick',
      title: 'So is extends always wrong?',
      options: [
        {
          label: 'It is right when the child keeps every promise and only adds something',
          right: true,
          says: 'Yes. A BigPrintCopy that can be lent like any other, and also knows its letter size, is a real child.',
        },
        { label: 'Yes, never use it', says: 'It is a normal tool. It only needs an honest “is a”.' },
        { label: 'It is right when two classes share some lines', says: 'Sharing lines is not enough. A slot or a small helper does that too, without a promise.' }, // prettier-ignore
      ],
    },
    { type: 'say', move: 'Explain', title: 'The whole answer, aloud', lines: SAY },
  ],
  twin: {
    title: 'A penguin under Bird',
    lead: 'The zoo has a class Bird with `fly()`. Now a penguin moves in.',
    facts: [
      decide(
        'fly',
        'What do you do with fly()?',
        [
          ['small', 'Its own small slot, CanFly, only for birds that fly'],
          ['throw', 'Penguin has fly(), and it throws an error'],
          ['empty', 'Penguin has fly(), and it does nothing'],
        ],
        'small',
        'Should anybody be made to have a method that they can’t use?',
        {
          throw: fail(0, 'The show stopped at the penguin.', 'The old line “all birds, fly!” trusted the promise of Bird.', upset('asha', 'What happened?')), // prettier-ignore
          empty: fail(0, 'The visitors waited for a penguin to fly.', 'The sign said that it flies, because Bird says so.', upset('ravi', 'It just stands there')), // prettier-ignore
        },
        small(
          'A remote control for a fan has a button “cook”.',
          ['Take the button off', '', 'Only what the thing can do.'],
          ['Leave it, it does nothing', '', 'Somebody will press it and wait.'],
        ),
      ),
      decide(
        'wing',
        'A parrot has broken a wing and can’t fly for a month.',
        [
          ['fact', 'A fact on this one bird'],
          ['class', 'Move it to a class without CanFly'],
        ],
        'fact',
        'Is that about all parrots, or about this one, this month?',
        {
          class: fail(1, 'In a month it must become another bird.', 'An object can’t change its class. And it is still a parrot.', upset('asha', 'It’s healthy again!')), // prettier-ignore
        },
        small(
          'Ravi has a cold today.',
          ['Ravi, with a cold', '', 'It passes. Ravi stays Ravi.'],
          ['A new kind of person', '', 'For a week?'],
        ),
      ),
    ],
    waves: [
      { name: 'All birds, please fly', play: glad('ravi', 'The penguin swims. Fine') },
      { name: 'The parrot is healthy again', play: glad('asha', 'It flies') },
    ],
    passed:
      'Small slots, so that nobody has a method they can’t use. That is **interface segregation**, the I in SOLID.',
    say: [
      { move: 'Break', claim: 'If Penguin gets fly(), old code that trusts Bird can fail.' },
      { move: 'Place', claim: 'So flying is a small interface of its own,', reason: 'and only birds that fly take it.' }, // prettier-ignore
      {
        move: 'Explain',
        claim: 'The cost is one more interface to know,',
        reason: 'and nobody is surprised.',
      },
    ],
  },
};
