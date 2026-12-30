import answer from '../../../java/answers/3-4.java?raw';
import file from '../../../java/3-4.java?raw';
import type { Design, Level } from '../../engine/types';
import type { Stage } from '../../art/Stage';
import { decide, fail, glad, tiny, upset } from '../plays';

const used = async (s: Stage) => {
  s.hide('h0', 'h1', 'h2');
  s.move('k1', 0, 0, 0.9, 350);
  await s.wait(400);
  s.move('k0', 1.6, 0, 0, 450);
  s.move('k1', -1.6, 0, 0.9, 450);
  await s.wait(500);
  s.move('k1', -1.6, 0, 0, 300);
  s.show('h0', 'h1', 'h2');
  await s.wait(500);
};
const dropped = async (s: Stage) => {
  s.hide('h2');
  s.move('k3', 0.6, 1.3, -1, 500);
  await s.wait(600);
  s.hide('k3');
};
const SAY: Design['say'] = [
  { move: 'Ask', claim: 'How big is it, and is it used by one thread?' },
  {
    move: 'Follow',
    claim: 'A read: find it, move it to the front. A write: add in front, drop the last if full.',
  },
  { move: 'Place', claim: 'A map to find, a chain to order.' },
  { move: 'Break', claim: 'I remove from both,', reason: 'or the two disagree.' },
  {
    move: 'Explain',
    claim: 'Two structures,',
    reason:
      'because finding and ordering are different jobs. Both take constant time. The cost is keeping them in step.',
  },
];

const design: Design = {
  title: 'A small shelf by the counter',
  lead: 'It has room for a few things. What you used longest ago goes back to the store room.',
  facts: [
    decide(
      'find',
      'How do you find card 3 among a million?',
      [
        ['walk', 'Walk along the chain'],
        ['map', 'A Map: key → its card'],
        ['sort', 'Keep them sorted by key'],
      ],
      'map',
      'A map finds fast. A chain keeps order. Can you use both?',
      {
        walk: fail(0, 'Every read walks past a million cards.', 'A chain can’t jump. Finding is another job, for a map.', upset('ravi', 'Still walking …')), // prettier-ignore
        sort: fail(1, 'Found quickly, but which one is the oldest?', 'Sorted by key means: not sorted by use.', upset('asha', 'Which one goes?')), // prettier-ignore
      },
      tiny(
        'A phone book with a million names, and you have the name.',
        ['Look it up', 'One step.'],
        ['Read from the start', 'See you tomorrow.'],
      ),
    ),
    decide(
      'read',
      'Somebody reads card 1. What changes?',
      [
        ['nothing', 'Nothing, it was only read'],
        ['front', 'It goes to the front'],
      ],
      'front',
      'The rule is “used longest ago”. Is reading using?',
      {
        nothing: fail(2, 'The card that everybody reads was thrown out.', 'You kept the order of adding, not of using.', upset('asha', 'I need that every minute!', dropped)), // prettier-ignore
      },
      tiny(
        'You use the salt each day. It has been there longest.',
        ['It stays near', 'You used it today.'],
        ['It goes to the cellar, it is old', 'And you walk each evening.'],
      ),
    ),
    decide(
      'full',
      'It is full, and card 5 comes.',
      [
        ['chain', 'Take the last card out of the chain'],
        ['both', 'Take the last card out of the chain and the map'],
        ['clear', 'Empty all and start again'],
      ],
      'both',
      'In how many places is a card written?',
      {
        chain: fail(3, 'A card that was dropped is still found, and the memory fills up.', 'It left the chain, and the map still has it.', upset('ravi', 'You are gone!', dropped)), // prettier-ignore
        clear: fail(2, 'After card 5, everything has to be fetched again.', 'Only one had to go.', upset('asha', 'Where is all of it?')), // prettier-ignore
      },
      tiny(
        'A guest leaves the hotel.',
        ['Out of the room and out of the book', 'Both say the same.'],
        ['Only out of the room', 'The book still sends breakfast.'],
      ),
    ),
  ],
  waves: [
    { name: 'Find one of a million', play: glad('ravi', 'There it is') },
    { name: 'Which one is the oldest?', play: glad('asha', 'The last one. Easy') },
    { name: 'It is full, a new one comes', play: glad('asha', 'My card is still here', used) },
    { name: 'Look for the one that was dropped', play: glad('ravi', 'Gone, in both', dropped) },
  ],
  passed: 'Map and chain together: find in one step, move in one step, drop in one step.',
  others: [
    {
      name: 'Also right: Java’s own `LinkedHashMap`',
      text: 'With access order it does exactly this. Say so in the interview, and then build it yourself if they ask.',
    },
  ],
  say: SAY,
  again: {
    title: 'Another rule: drop what is used least often',
    lead: 'The client says: “Not the oldest. The one that was read the fewest times.”',
    facts: [
      decide(
        'count',
        'What must each card know now?',
        [
          ['times', 'How many times it was read'],
          ['last', 'Only when it was read last'],
        ],
        'times',
        'Read the client’s sentence again.',
        {
          last: fail(0, 'A card that was read 900 times is gone after one quiet hour.', 'That is the old rule. “How often” needs a count.', upset('asha', '900 times!', dropped)), // prettier-ignore
        },
      ),
      decide(
        'tie',
        'Two cards were both read twice.',
        [
          ['older', 'Drop the one used longest ago'],
          ['any', 'Drop any, and don’t mention it'],
        ],
        'older',
        'Your old rule can still help.',
        {
          any: fail(1, 'The test is green today and red tomorrow.', 'With no rule for a tie, nobody can say what is right.', upset('ravi', 'Yesterday it was the other one')), // prettier-ignore
        },
      ),
    ],
    waves: [
      { name: 'A quiet hour', play: glad('asha', '900 times. It stays') },
      { name: 'A tie', play: glad('ravi', 'Always the same answer', dropped) },
    ],
    passed: 'Another rule needs another fact. And a tie needs a rule, before the interviewer asks.',
    say: SAY,
  },
};

export const lru: Level = {
  id: '3.4',
  title: 'LRU cache',
  place: 'cards',
  minutes: 50,
  fresh: 'Two structures that work together',
  steps: [
    {
      type: 'read',
      title: '“Build an LRU cache”',
      text: [
        'One of the most asked coding questions of all. A **cache** is a small shelf close to you, for things that are far away or slow to get. **LRU** means: when it is full, the least recently used one goes.',
        'You have the chain from the last level. Today you only add a map.',
      ],
      setup: used,
      next: 'Ask first',
    },
    {
      type: 'follow',
      move: 'Follow',
      stops: [
        {
          title: 'Room for three: 1, 2, 3 were added',
          question: 'Now somebody reads 1. Then 4 comes. Which one goes?',
          options: [
            { label: '2', right: true },
            { label: '1', says: 'It was added first, but it was just used.' },
            { label: '3', says: '3 came after 2, so 2 has waited longer.' },
          ],
          play: used,
        },
        {
          title: 'Card 3 gets a new value',
          question: 'Where is it now?',
          options: [
            { label: 'in front, with the new value', right: true },
            { label: 'where it was', says: 'Writing is using, too.' },
            { label: 'twice, old and new', says: 'One key, one card.' },
          ],
        },
      ],
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'code',
      title: 'Read a card',
      lead: '`map` goes from the key to the card. `chain` is the one that you built.',
      code: 'Integer get(int key) {\n  Node n = map.get(key);\n  if (n == null) return [[0]];\n  [[1]];\n  return n.value;\n}',
      gaps: [
        {
          options: [
            { code: 'null', right: true, says: '' },
            { code: '0', says: '0 may be a real value. Then nobody can tell the difference.' },
            { code: 'key', says: 'That is what they gave you.' },
          ],
          means:
            'Not there. This happens all the time in a cache, so it is no error. That is why the method gives an `Integer`, which may be `null`, and not an `int`.',
        },
        {
          options: [
            { code: 'chain.addFirst(n)', says: 'It is still in its old place too. Then it is there twice.' },
            { code: 'chain.moveToFront(n)', right: true, says: '' },
            { code: 'map.remove(key)', says: 'It was read, not thrown away.' },
          ],
          means: 'Reading is using, so it goes to the front.',
        },
      ],
      done: 'No loop anywhere. That is what “constant time” means: a million cards take as long as ten.',
      play: used,
    },
    {
      type: 'write',
      title: 'Forget it in both places',
      lead: 'The last card is `old`. It has left the chain. Now take it out of `map` too.',
      before: 'if (map.size() == room) {\n  Node old = chain.last();\n  chain.remove(old);',
      after: '}',
      indent: '  ',
      accept: [/^map\.remove\(old\.key\);$/],
      slips: [
        { test: /remove\(old\)/, says: 'The map is asked by key, not by card. What does the card know?' },
        {
          test: /remove\(key\)/,
          says: '`key` is the new one that comes in. You want to drop the old one’s key.',
        },
        { test: /old\.value/, says: 'A map finds things by their key.' },
        { test: /^map\.(delete|erase)/, says: 'In Java it is called `remove`.' },
        { test: /\)$/, says: 'Nearly. Java wants a `;` at the end.' },
      ],
      hint: 'That is why each card knows its own key.',
      answer: 'map.remove(old.key);',
      means: 'The card knows its key, so the map can forget it in one step.',
      play: dropped,
    },
    {
      type: 'work',
      title: 'Join them',
      lead: 'Node and Chain are ready in the file. Write `get` and `put`. In an interview you have about 25 minutes for this.',
      file,
      answer,
      word: 'SHELF',
    },
    { type: 'say', move: 'Explain', title: 'The whole answer, aloud', lines: SAY },
    {
      type: 'pick',
      title: 'And with two threads?',
      lead: 'Two people read the shelf at the same moment. Both only read. Is that safe?',
      options: [
        {
          label: 'Yes, reading changes nothing',
          says: 'Here it does. A read moves a card, so it changes arrows. Two at once can break the chain.',
        },
        {
          label: 'No, even a read changes the order',
          right: true,
          says: 'Exactly. You need one lock around both methods. What a lock is, comes next.',
        },
      ],
    },
  ],
  twin: {
    title: 'The last five searches',
    lead: 'A phone shows what you searched last. Each search only once, and after ten minutes it is gone.',
    facts: [
      decide(
        'again',
        'You search “shoes” again. It is in place 4.',
        [
          ['front', 'It goes to the front'],
          ['twice', 'It is added again'],
        ],
        'front',
        'Each search only once.',
        {
          twice: fail(0, 'Shoes, shoes, shoes, shoes, shoes.', 'The same key is the same card. Move it.', upset('asha', 'I know!')), // prettier-ignore
        },
        tiny('You use the same pen again.', ['Put it on top', 'One pen.'], ['Buy one more', 'Five pens.']),
      ),
      decide(
        'old',
        'After ten minutes an entry must be gone.',
        [
          ['end', 'Each entry knows its end, checked when it is read'],
          ['timer', 'A clock for each entry that rings'],
          ['never', 'It goes when five new ones came'],
        ],
        'end',
        'When does anybody notice that it is still there?',
        {
          timer: fail(2, 'A million phones, five million clocks.', 'Nobody looks at most of them. Check only when somebody reads.', upset('ravi', 'It’s hot')), // prettier-ignore
          never: fail(1, 'The next day the gift is still on the screen.', 'A quiet day brings no new searches, so nothing leaves.', upset('asha', 'It was a surprise!')), // prettier-ignore
        },
        tiny(
          'Milk in the fridge.',
          ['Read the date when you take it', 'No work before that.'],
          ['An alarm clock for each bottle', 'It rings and rings.'],
        ),
      ),
    ],
    waves: [
      { name: 'The same search again', play: glad('asha', 'Once is enough', used) },
      { name: 'The next day', play: glad('asha', 'Gone. Good') },
      { name: 'A million phones', play: glad('ravi', 'Nothing to do') },
    ],
    passed: 'Move, don’t copy. And write the end on the entry, then nobody has to clean up.',
    say: SAY,
  },
};
