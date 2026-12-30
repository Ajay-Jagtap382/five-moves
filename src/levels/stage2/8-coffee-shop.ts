import type { Design, Level } from '../../engine/types';
import { decide, fail, glad, small, teaIsCalled, upset } from '../plays';

const SAY: Design['say'] = [
  { move: 'Ask', claim: 'Can extras be combined freely? Yes.' },
  { move: 'Follow', claim: 'Pick a drink, add extras, get a price.' },
  { move: 'Place', claim: 'Each extra adds its own cost', reason: 'and asks the drink inside for the rest.' },
  { move: 'Break', claim: 'Honey is one class,', reason: 'and not twelve more.' },
  {
    move: 'Explain',
    claim:
      'Wrapping, because extras combine freely. The cost is many small objects. If extras only change the price,',
    reason: 'a drink with a list of extras is simpler, and I would take that.',
  },
];

const design: Design = {
  title: 'Twelve classes, and honey is coming',
  lead: 'Tea, coffee, chocolate. Each plain, with milk, with sugar, or with both.',
  facts: [
    decide(
      'extras',
      'How do extras work?',
      [
        ['wrap', 'An extra wraps a drink, and is a drink itself'],
        ['mix', 'One class for each mix'],
        ['list', 'A drink has a list of extras'],
        ['flags', 'Each drink has “milk?” and “sugar?”'],
      ],
      'wrap',
      'Milk, sugar, both, neither. How many classes will honey add?',
      {
        mix: fail(
          0,
          'Honey adds twelve classes.',
          'Every mix there is, once more with honey. Each new extra doubles them all.',
          upset('maker', 'Twelve more?!'),
        ),
        flags: fail(
          0,
          'Three drinks were opened for honey.',
          'Each has a yes-or-no for each extra. And double milk can’t be said at all.',
          upset('maker', 'All of them again?'),
        ),
      },
      small(
        'One drink, two extras: milk and sugar.',
        ['Two extras that fit on anything', 'cinnamon makes three', 'You add one, and all mixes work.'],
        ['One class for each mix: four', 'cinnamon makes eight', 'It doubles each time.'],
      ),
      ['list'],
    ),
    decide(
      'price',
      'Coffee with milk and sugar. Who works out the price?',
      [
        ['each', 'Each part adds its own cost to the rest'],
        ['table', 'A table with a price for every mix'],
        ['till', 'The person at the till'],
      ],
      'each',
      'Milk gets ₹2 dearer. How many numbers do you want to change?',
      {
        table: fail(
          1,
          'Milk got dearer, and six prices had to change.',
          'The price of milk is hidden in every mix that has milk in it.',
          upset('asha', 'Why is mine cheaper?'),
        ),
        till: fail(1, 'Two people, two prices for one drink.', 'A rule in somebody’s head can’t be tested.', upset('asha', 'Yesterday it was less')), // prettier-ignore
      },
      small(
        'Coffee ₹40, milk ₹10, sugar ₹5.',
        ['40, plus 10, plus 5', '', 'Each part knows one number.'],
        ['A list with “coffee, milk, sugar: 55”', '', 'And one more line for each mix.'],
      ),
    ),
    decide(
      'beans',
      'Coffee must grind beans. Where does grindBeans() go?',
      [
        ['small', 'Into a small slot, NeedsBeans, only for coffee'],
        ['drink', 'Into Drink, so that all can do it'],
      ],
      'small',
      'What will you write inside it for tea?',
      {
        drink: fail(
          2,
          'The grinder ran for a tea.',
          'Tea was made to have a method it can’t use. You know that from the penguin.',
          upset('maker', 'Beans in the tea?'),
        ),
      },
      small(
        'A form for all pets asks: “How high does it fly?” You have a dog.',
        ['A form of its own for birds', '', 'The dog isn’t asked.'],
        ['Write 0', '', 'And somebody will read it as a fact.'],
      ),
    ),
  ],
  waves: [
    { name: 'Honey arrives', play: glad('maker', 'One new class!', teaIsCalled('Tea with honey!')) },
    { name: 'Milk gets ₹2 dearer', play: glad('asha', 'Right everywhere') },
    { name: 'Somebody orders a plain tea', play: glad('asha', 'Just tea. Nice', teaIsCalled('One tea!')) },
  ],
  passed:
    'A thing that wraps another thing of its own kind is a **Decorator**. Twelve classes became six: one slot, three drinks, two extras.',
  others: [
    {
      name: 'Also right: a drink with a list of extras',
      text: 'It is simpler while extras only change the price. Wrap when an extra also changes what the drink does. KISS: take the simple one until you need the other.',
    },
  ],
  say: SAY,
  again: {
    title: 'A pizza with toppings',
    lead: 'Double cheese is allowed. Two bases are not.',
    facts: [
      decide(
        'double',
        'How do you say “double cheese”?',
        [
          ['twice', 'Cheese around cheese around the pizza'],
          ['class', 'A class DoubleCheese'],
        ],
        'twice',
        'A topping wraps anything that is a pizza. What is a pizza with cheese?',
        {
          class: fail(0, 'Double olives need one more class.', 'And triple cheese? The wrapper could do it already.', upset('maker', 'One for each?')), // prettier-ignore
        },
      ),
      decide(
        'no',
        '“No cheese, please”, says Asha. The margherita comes with it.',
        [
          ['leave', 'Leave it off when the pizza is built'],
          ['minus', 'A wrapper NoCheese that takes it away'],
        ],
        'leave',
        'A wrapper can add. How does it take out something from deep inside?',
        {
          minus: fail(1, 'The price is right, and the cheese is there.', 'A wrapper sees only the outside of what it wraps.', upset('asha', 'I said no cheese!')), // prettier-ignore
        },
      ),
    ],
    waves: [
      { name: 'Double olives', play: glad('maker', 'Twice around') },
      { name: 'No cheese, please', play: glad('asha', 'Thank you') },
    ],
    passed: 'Double cheese works by itself: a wrapper around a wrapper. Taking away is not a wrapper.',
    say: SAY,
  },
};

export const coffeeShop: Level = {
  id: '2.8',
  title: 'Coffee shop',
  place: 'coffee',
  minutes: 25,
  fresh: 'Decorator: wrap it, and cut twelve classes to six',
  steps: [
    {
      type: 'read',
      title: '“We have twelve classes for three drinks”',
      text: [
        'Tea, TeaWithMilk, TeaWithSugar, TeaWithMilkAndSugar. The same for coffee, and for chocolate.',
        'It works. But next week honey comes, and the owner has started to cry.',
        'Ask the question of the second counter: **what can I take away?**',
      ],
      setup: (s) => s.say('maker', 'Honey is coming'),
    },
    {
      type: 'pick',
      title: 'With honey: how many classes?',
      lead: 'Three drinks. Three extras, each yes or no.',
      options: [
        {
          label: '15',
          says: 'Three more would be nice. But honey also goes with milk, with sugar, and with both.',
        },
        { label: '24', right: true, says: 'Three drinks, times 2 × 2 × 2 mixes. Each new extra doubles it.' },
        {
          label: '13',
          says: 'Only if honey is one thing that fits everywhere. That is where we want to go!',
        },
      ],
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'code',
      title: 'Milk is a drink, and holds a drink',
      lead: 'Two gaps, and the whole pattern is in them.',
      code: 'interface Drink { int cost(); }\n\nclass Milk implements [[0]] {\n  private final Drink inside;\n  Milk(Drink inside) { this.inside = inside; }\n  public int cost() { return [[1]]; }\n}',
      gaps: [
        {
          options: [
            { code: 'Drink', right: true, says: '' },
            { code: 'Extra', says: 'Then sugar can’t go around it. Sugar wraps drinks.' },
            { code: 'Coffee', says: 'And milk in the tea?' },
          ],
          means: 'So milk with a coffee inside counts as a drink again, and can be wrapped once more.',
        },
        {
          options: [
            { code: '10', says: 'Then coffee with milk costs ₹10, and the coffee is free.' },
            { code: 'inside.cost() + 10', right: true, says: '' },
            { code: 'cost() + 10', says: 'It asks itself, for ever. Ask the one inside.' },
          ],
          means: 'It asks inside, and adds its own part.',
        },
      ],
      done: 'It doesn’t know what is inside, and it doesn’t need to.',
    },
    {
      type: 'write',
      title: 'Order one',
      lead: 'Make a coffee with milk and sugar, and call it `order`. The classes are `Coffee`, `Milk` and `Sugar`. Start from the inside.',
      before: '',
      after: 'order.cost();     // 55',
      indent: '',
      accept: [
        /^(final )?(Drink|var) order=new Sugar\(new Milk\(new Coffee\(\)\)\);$/,
        /^(final )?(Drink|var) order=new Milk\(new Sugar\(new Coffee\(\)\)\);$/,
      ],
      slips: [
        { test: /^(Coffee|Milk|Sugar) order/, says: 'It works, but say what matters: it is a `Drink`.' },
        {
          test: /new Coffee\(new Milk|new Coffee\(new Sugar/,
          says: 'Turned round. The coffee is inside, the extras go around it.',
        },
        {
          test: /new Coffee\(\)\.|\.milk|\+/,
          says: 'Nothing is added up here. Put one inside the brackets of the other.',
        },
        { test: /new (Sugar|Milk)\((Coffee|Milk|Sugar)\(/, says: 'Each new object needs its own `new`.' },
        { test: /new Coffee\(\)\)$|new Coffee\(\);$/, says: 'Two extras, please. And count the brackets.' },
        { test: /\)\)$/, says: 'Nearly. Java wants a `;` at the end.' },
      ],
      hint: '`new Coffee()` is in the middle. Around it `new Milk(…)`, and around that `new Sugar(…)`.',
      answer: 'Drink order = new Sugar(new Milk(new Coffee()));',
      means: 'Sugar asks milk, milk asks coffee: 40, then 50, then 55.',
      play: teaIsCalled('Coffee, milk, sugar!'),
    },
    {
      type: 'trim',
      title: 'Now throw the old ones out',
      lead: 'Tap every class that nobody needs any more.',
      parts: [
        {
          name: 'Drink',
          note: 'the slot',
          needed: true,
          says: 'Without it, milk can’t hold any drink. It stays.',
        },
        { name: 'Tea', note: 'plain', needed: true, says: 'And what would you wrap? It stays.' },
        { name: 'TeaWithMilk', note: '₹30', needed: false, says: 'It is `new Milk(new Tea())` now.' },
        { name: 'Milk', note: 'wraps a drink', needed: true, says: 'It does the work of six old classes.' },
        { name: 'TeaWithMilkAndSugar', note: '₹35', needed: false, says: 'Two wrappers do it.' },
        { name: 'CoffeeWithSugar', note: '₹45', needed: false, says: 'Sugar fits around coffee.' },
      ],
      hint: 'Can you make it out of the others? Then it can go.',
      done: 'Six are left out of twelve, and honey makes seven.',
    },
    { type: 'say', move: 'Explain', title: 'The whole answer, aloud', lines: SAY },
  ],
  twin: {
    title: 'Messages: secret, short, or both',
    lead: 'An app sends text. Some messages are locked with a key, some are packed small, some both.',
    facts: [
      decide(
        'how',
        'How do you build “locked and packed”?',
        [
          ['wrap', 'Locked wraps packed wraps the sender'],
          ['class', 'A class LockedPackedSender'],
        ],
        'wrap',
        'Next month messages can also be counted. How many mixes?',
        {
          class: fail(0, 'Counting came, and four classes became eight.', 'Each new extra doubles the mixes.', upset('maker', 'Eight?')), // prettier-ignore
        },
        small(
          'Gift, paper, ribbon.',
          ['Paper around the gift, ribbon around the paper', '', 'Any gift, any mix.'],
          ['A new kind of gift for each mix', '', 'Ribbon without paper? One more kind.'],
        ),
      ),
      decide(
        'order',
        'Pack first, or lock first?',
        [
          ['pack', 'Pack, then lock'],
          ['lock', 'Lock, then pack'],
        ],
        'pack',
        'Packing looks for things that repeat. What does a locked text look like?',
        {
          lock: fail(1, 'It didn’t get any smaller.', 'A locked text looks like noise. Nothing in it repeats, so there is nothing to pack.', upset('asha', 'Still so big?')), // prettier-ignore
        },
        small(
          '“ha ha ha ha” against “x7#q!z2k”. Which can you say in a shorter way?',
          ['The first: 4 × ha', '', 'Something repeats in it.'],
          ['The second', '', 'Nothing repeats. That is why locking comes last.'],
        ),
      ),
    ],
    waves: [
      { name: 'Messages are counted too', play: glad('maker', 'One more wrapper') },
      { name: 'A long message', play: glad('asha', 'Small, and still secret') },
    ],
    passed: 'With milk and sugar the order didn’t matter. Here it does. Always ask that about wrappers.',
    say: SAY,
  },
};
