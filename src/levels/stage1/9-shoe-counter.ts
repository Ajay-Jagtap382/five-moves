import type { Design, Failure, Level, Placed } from '../../engine/types';
import { NOBODY } from '../../engine/judge';
import { fail, glad, upset } from '../plays';

const plain = (
  id: string,
  label: string,
  good: string,
  hint: string,
  story = '',
  right = '',
  wrong = '',
  yes = '',
  no = '',
) => ({
  id,
  label,
  good,
  wrong: {},
  hint,
  smaller: {
    story,
    options: story
      ? [
          { label: right, note: '', right: true, says: yes },
          { label: wrong, note: '', says: no },
        ]
      : [],
  },
});

/** Any card may take any role. The roles are found by the facts that can't be anywhere else. */
function judgeShoes(p: Placed): Failure[] {
  const out: Failure[] = [];
  const add = (fact: string, f: ReturnType<typeof fail>) => out.push({ ...f, fact });
  const together = (a: string, b: string) => p[a] === p[b];
  const lost = (fact: string) => p[fact] === NOBODY.id;

  const askedFor: Record<string, [number, string]> = {
    space: [0, 'Spaces without a number. “Put them somewhere!”'],
    free: [0, 'Nobody knows which space is free.'],
    tag: [0, 'He comes back, and has nothing to show.'],
    which: [0, 'The tag says 7. But where are his shoes?'],
    pairs: [1, 'He brought two pairs, and got one back.'],
    kind: [3, 'Is this tag for shoes or for an umbrella?'],
    name: [3, 'Two rupees. For what?'],
    fee: [3, 'What does an umbrella cost? Nobody wrote it down.'],
  };
  for (const [fact, [wave, see]] of Object.entries(askedFor)) {
    if (lost(fact))
      add(
        fact,
        fail(wave, see, 'This fact was thrown away, and somebody needed it.', upset('ravi', 'Hello?')),
      );
  }
  if (out.length) return out;

  for (const extra of ['colour', 'age']) {
    if (!lost(extra)) {
      add(
        extra,
        fail(
          1,
          extra === 'age'
            ? 'Every visitor is asked their age, and nobody reads it.'
            : 'The helper writes down colours, and the queue grows.',
          'No test needs this fact. Writing it down costs time at the desk.',
          upset('imran', 'Why do you ask?'),
        ),
      );
    }
  }
  if (together('space', 'tag')) {
    add(
      'tag',
      fail(
        2,
        'An old tag opened someone else’s shoes.',
        'The tag is about one visit. The space is used again after lunch, by the next one.',
        upset('asha', 'These aren’t mine'),
      ),
    );
  }
  if (!together('free', 'space')) {
    add(
      'free',
      fail(
        0,
        'Nobody knows which space is free.',
        'The tags are in people’s pockets, or the fact stands beside the wrong thing. “Free” is about the space.',
        upset('ravi', 'Where do they go?'),
      ),
    );
  }
  if (!together('which', 'tag')) {
    add(
      'which',
      fail(
        0,
        'The tag says 7. But where are his shoes?',
        'The tag must point to its space.',
        upset('ravi', 'Can you find them?'),
      ),
    );
  }
  if (!together('pairs', 'tag')) {
    add(
      'pairs',
      fail(
        together('pairs', 'space') ? 2 : 1,
        'He brought two pairs, and the count is somebody else’s.',
        '“How many pairs” is about this visit, so it goes with the tag.',
        upset('ravi', 'I had two pairs'),
      ),
    );
  }
  if (!together('kind', 'tag')) {
    add(
      'kind',
      fail(
        3,
        'Is this tag for shoes or for an umbrella?',
        'The tag must say what was handed in, or nobody knows which fee to take.',
        upset('asha', 'I had an umbrella'),
      ),
    );
  }
  const strayed = (fact: string) => together(fact, 'tag') || together(fact, 'space');
  if (strayed('name')) {
    add(
      'name',
      fail(
        3,
        together('fee', 'name')
          ? 'Umbrellas arrive, and every old card must change.'
          : 'Two rupees. For what?',
        'The name of a kind is there once, for all visits, and its fee stands beside it.',
        upset('imran', 'A new fee? Again?'),
      ),
    );
  }
  if (strayed('fee') && !together('fee', 'name')) {
    add(
      'fee',
      fail(
        3,
        together('fee', 'space') ? 'Ten spaces to change for one new fee.' : 'Two helpers say two prices.',
        'The fee belongs beside the name of the kind. Then an umbrella has its price before the first one comes.',
        upset('asha', 'So what does it cost?'),
      ),
    );
  }
  return out;
}

const SAY: Design['say'] = [
  { move: 'Ask', claim: 'Can one person bring two pairs? Yes.' },
  {
    move: 'Follow',
    claim: 'Shoes come in, a space is found, a tag is given. The tag comes back, and the space is free.',
  },
  { move: 'Place', claim: '“Free” is on the space,', reason: 'because it is used again after lunch.' },
  { move: 'Place', claim: '“How many pairs” is on the tag,', reason: 'because it is about this visit.' },
  {
    move: 'Break',
    claim: 'Umbrellas come with another fee, and I add one kind,',
    reason: 'because the fee stands beside its name.',
  },
  { move: 'Explain', claim: 'I split tag and space. The cost is', reason: 'one more class.' },
];

const comesBack = glad('ravi', 'Both pairs, thanks', async (s) => {
  s.show('pr1', 'pr2');
  await s.wait(800);
  s.hide('pr1', 'pr2');
});

const design: Design = {
  title: 'Three blank cards, ten facts',
  lead: 'Name your classes. Two facts are needed by nobody. You may leave a card empty.',
  cards: [
    { id: 'x', name: '', note: 'class 1', ourName: 'ShelfSpace' },
    { id: 'y', name: '', note: 'class 2', ourName: 'Tag' },
    { id: 'z', name: '', note: 'class 3', ourName: 'ItemKind' },
  ],
  facts: [
    plain(
      'space',
      'space number',
      'x',
      'What is painted on the shelf?',
      'A shelf has ten spaces. What do we need to find one?',
      'a number',
      'a colour',
      'Space 4, second row.',
      'Two of them are brown.',
    ),
    plain(
      'free',
      'is it free?',
      'x',
      'Is a tag free, or a space?',
      'Ravi took his shoes and went home. What is free now?',
      'the space',
      'the tag',
      'The next shoes go there.',
      'His tag is over and done.',
    ),
    plain(
      'tag',
      'tag number',
      'y',
      'Is this fact still about the same person after lunch?',
      'The space is used twice today. How many tags?',
      'two',
      'one',
      'One for each visit.',
      'Then the old tag opens the new shoes.',
    ),
    plain(
      'which',
      'which space',
      'y',
      'She shows you her tag. What must it tell you?',
      'She shows you tag 7. What do you want to read?',
      'where her shoes are',
      'if a space is free',
      'So the tag points to a space.',
      'Not her question.',
    ),
    plain(
      'pairs',
      'how many pairs',
      'y',
      'Two pairs today, one tomorrow. Does the shelf change?',
      'Ravi brings two pairs today and one tomorrow.',
      'on the tag',
      'on the space',
      'It is about the visit.',
      'The space doesn’t change overnight.',
    ),
    plain(
      'kind',
      'which kind',
      'y',
      'What did she hand in: shoes or an umbrella? Who remembers it?',
      'Asha hands in an umbrella. Who must remember that?',
      'her tag',
      'the price list',
      'Then we know which fee to take.',
      'The list knows all kinds, not hers.',
    ),
    plain(
      'name',
      'name of the kind',
      'z',
      '“Umbrella” is there once, for all visitors. Beside which other fact?',
      'Fifty umbrellas today. How often do you write “umbrella, ₹2”?',
      'once',
      'fifty times',
      'One card for the kind.',
      'And the fee changes tomorrow.',
    ),
    plain(
      'fee',
      'today’s fee',
      'z',
      'What does an umbrella cost? Which card answers that, before the first one comes?',
      '“What does an umbrella cost?”',
      'ask the kind',
      'ask a tag',
      'It knows its name and its fee.',
      'There is no umbrella tag yet.',
    ),
    plain(
      'colour',
      'shoe colour',
      NOBODY.id,
      'Which of the four tests needs it?',
      'We have a tag with a number. Do we need the colour?',
      'no',
      'yes',
      'The number finds them.',
      'Two people have black shoes.',
    ),
    plain(
      'age',
      'visitor’s age',
      NOBODY.id,
      'Which of the four tests needs it?',
      'Does the fee change with the age?',
      'no',
      'yes',
      'So don’t ask.',
      'Nobody said so.',
    ),
  ],
  judge: judgeShoes,
  waves: [
    {
      name: 'Find a free space',
      play: glad('ravi', 'Tag 7', async (s) => {
        s.show('sp');
        await s.wait(700);
        s.hide('sp');
        s.show('in7');
      }),
    },
    { name: 'Ravi brings two pairs', play: comesBack },
    {
      name: 'The space is used again after lunch',
      play: glad('asha', 'Mine, tag 8', async (s) => {
        s.hide('in7');
        await s.wait(500);
        s.show('in8');
      }),
    },
    {
      name: 'Umbrellas arrive, for ₹2',
      play: glad('imran', '₹2, fine', async (s) => {
        s.show('um');
        await s.wait(700);
      }),
    },
  ],
  passed: 'Nobody named the classes for you this time. We called them ShelfSpace, Tag and ItemKind.',
  others: [
    {
      name: 'Also right: one tag for each pair',
      text: 'Then nobody needs “how many pairs”, and one pair can go home early. The cost is more tags to hand out.',
    },
  ],
  say: SAY,
};

const cloakroom: Design = {
  title: 'A cloakroom at a wedding',
  lead: 'Another counter, on your own. Coats hang on hooks. One guest leaves early with one of two coats.',
  cards: [
    { id: 'x', name: '', note: 'class 1', ourName: 'Hook' },
    { id: 'y', name: '', note: 'class 2', ourName: 'Ticket' },
  ],
  facts: [
    plain('hook', 'hook number', 'x', 'What is painted on the wall?'),
    plain('free', 'is it free?', 'x', 'Is a ticket free, or a hook?'),
    plain('ticket', 'ticket number', 'y', 'One guest, one paper. What is on it?'),
    plain('where', 'which hook', 'y', 'She shows you her ticket. What must it tell you?'),
    plain(
      'gone',
      'already collected?',
      'y',
      'An old ticket comes back at midnight. What tells you that it was used?',
    ),
  ],
  judge: (p) => {
    const out: Failure[] = [];
    const add = (fact: string, f: ReturnType<typeof fail>) => out.push({ ...f, fact });
    if (p.hook === p.ticket) {
      add(
        'ticket',
        fail(
          1,
          'An old ticket opened someone else’s coat.',
          'The hook is used again. The ticket is about one coat of one guest.',
          upset('asha', 'Not my coat'),
        ),
      );
      return out;
    }
    if (p.free !== p.hook)
      add(
        'free',
        fail(
          0,
          'Nobody knows which hook is free.',
          '“Free” is about the hook.',
          upset('ravi', 'Where does it go?'),
        ),
      );
    if (p.where !== p.ticket)
      add(
        'where',
        fail(
          0,
          'The ticket says 7. But where is the coat?',
          'The ticket must point to its hook.',
          upset('ravi', 'Can you find it?'),
        ),
      );
    if (p.gone !== p.ticket)
      add(
        'gone',
        fail(
          1,
          'The same ticket worked twice.',
          'The hook has a new coat by then. Only the ticket can remember that it was used.',
          upset('asha', 'Who took my coat?'),
        ),
      );
    return out;
  },
  waves: [
    { name: 'A coat comes in', play: glad('ravi', 'Ticket 7') },
    { name: 'An old ticket comes back at midnight', play: glad('asha', 'My coat is still here') },
  ],
  passed: 'The hook and the ticket live for different times. That is why they are two classes.',
  say: SAY.slice(2),
};
design.again = cloakroom;

export const shoeCounter: Level = {
  id: '1.9',
  title: 'Shoe counter',
  place: 'shoes',
  minutes: 22,
  fresh: 'A question you have never seen, and nobody names the parts',
  steps: [
    {
      type: 'read',
      title: 'A new question: shoes at a temple',
      text: [
        '“People leave their shoes with us and get a tag. After lunch the same space is used again. Soon we take umbrellas too, for another fee.”',
        'This is like an interview: a story you haven’t seen, and an empty page. The five moves still work.',
      ],
      next: 'Start with the facts',
    },
    {
      type: 'explain',
      move: 'Follow',
      title: 'Which facts must this counter remember?',
      lead: 'Follow one visitor from the door to the way home. Write down every fact that someone needs, with commas.',
      good: 'Space number, is it free. Tag number, which space, how many pairs, which kind. Name of the kind and today’s fee. In your list, “choice, reason, cost” isn’t needed yet: only look for facts that you missed.',
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'write',
      title: 'A tag works once',
      lead: 'Asha’s old tag must not open the new shoes. If this tag was used before, say no. Write that line.',
      before: 'class Tag {\n  private boolean used = false;\n\n  boolean use() {',
      after: '    used = true;\n    return true;\n  }\n}',
      indent: '    ',
      accept: [/^if\((this\.)?used(==true)?\)\{?return false;\}?$/],
      slips: [
        { test: /^if\(!used\)/, says: 'That says no to the first visit. When is it “no”?' },
        { test: /^if\(used\)\{?return true/, says: 'A used tag gets a yes?' },
        { test: /^if used/, says: 'Java wants brackets around the question: `if (…)`.' },
        {
          test: /^if\(used=true\)/,
          says: 'One sign gives a value: now every tag is used. To ask, `used` alone is enough.',
        },
        { test: /^return/, says: 'This would be for every tag. Only a used one gets a no.' },
        { test: /return false$/, says: 'Nearly. Java wants a `;` at the end.' },
      ],
      hint: 'If it is used, give back `false`.',
      answer: 'if (used) return false;',
      means: 'After `return`, the method is over. So the lines below run only for a fresh tag.',
      play: glad('asha', 'It says: used before'),
    },
    {
      type: 'write',
      title: 'Find a free space',
      lead: 'The loop visits every space. If this one is free, fill it and give it back. Write the one line inside the loop, with `{ }`.',
      before: 'ShelfSpace find() {\n  for (ShelfSpace s : spaces) {',
      after: '  }\n  return null;   // full: there is no space\n}',
      indent: '    ',
      accept: [/^if\(s\.isFree\(\)(==true)?\)\{s\.fill\(\);return s;\}$/],
      slips: [
        {
          test: /^if\(s\.isFree\(\)\)return s;$/,
          says: 'You hand it over, and it still says free. The next visitor gets the same one.',
        },
        { test: /return s;s\.fill/, says: 'After `return` nothing more runs. Fill it first.' },
        { test: /^if\(s\.isFree\)/, says: 'It is a method. Call it with `()`.' },
        { test: /^if\(isFree/, says: 'Which space? The loop calls it `s`.' },
        {
          test: /^if\(s\.isFree\(\)\)s\.fill\(\);return s;$/,
          says: 'Without `{ }`, only the first part belongs to the `if`. This gives back the first space, free or not.',
        },
        { test: /^if\(!/, says: 'That fills a space that is taken.' },
        { test: /^s\.fill/, says: 'Ask first if it is free.' },
      ],
      hint: '`if (s.isFree()) {` then `s.fill();` then `return s;` then `}`.',
      answer: 'if (s.isFree()) { s.fill(); return s; }',
      means:
        '`null` in the last line means “nothing”. It is Java’s only word for it: there is no `undefined`.',
      play: glad('ravi', 'Space 4', async (s) => {
        s.show('sp');
        await s.wait(700);
      }),
    },
    { type: 'say', move: 'Explain', title: 'Your first whole question, aloud', lines: SAY },
    {
      type: 'explain',
      move: 'Explain',
      title: 'Why are tag and space two classes?',
      lead: 'An interviewer says: “Put it all in one class, it’s simpler.” Answer them.',
      good: 'I keep them apart, because the space is used again after lunch, and the tag is about one visit. In one class, an old tag would open the next visitor’s shoes. The cost is one more class, and that is fine here.',
    },
    {
      type: 'pick',
      title: 'And one more, from somewhere else',
      lead: 'A monthly parking pass runs out on the 31st. Who switches it off at midnight?',
      options: [
        {
          label: 'Nobody. Every check compares the last day with today',
          right: true,
          says: 'One fact, the last day. The answer is worked out when somebody asks, so it can’t be forgotten.',
        },
        { label: 'A helper, every midnight', says: 'One night they are ill, and all old passes work.' },
        { label: 'The driver', says: 'They have no reason to.' },
      ],
    },
    {
      type: 'read',
      title: 'Stage 1 is done',
      text: [
        'You took a story you had never seen, found the classes, tested them and said why. That is what a design round asks, in small.',
        'Now take a sheet of paper: “Design a bicycle rental stand.” Ten minutes, aloud. After five minutes, add: “Electric bicycles cost more.”',
        'Compare it with the sheet you wrote before you started.',
      ],
      next: 'Back to the town',
    },
  ],
  twin: cloakroom,
};
