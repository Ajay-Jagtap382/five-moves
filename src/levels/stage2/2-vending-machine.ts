import type { Design, Level } from '../../engine/types';
import type { Stage } from '../../art/Stage';
import { decide, fail, glad, small, upset } from '../plays';

const coin = async (s: Stage) => {
  s.show('coin');
  await s.wait(350);
  s.move('coin', 0.45, -1.1, 1.2, 500);
  await s.wait(550);
  s.hide('coin');
  s.text('screen', '₹40');
};
const press = async (s: Stage) => {
  s.show('press');
  await s.wait(300);
  s.hide('press');
};
const oneCan = async (s: Stage) => {
  await coin(s);
  await press(s);
  s.show('can');
  s.text('screen', '₹0');
  await s.wait(500);
};
const twoCans = async (s: Stage) => {
  await oneCan(s);
  await press(s);
  s.show('can2');
  await s.wait(500);
};
const powerCut = async (s: Stage) => {
  await coin(s);
  await press(s);
  s.move('plug', -0.5, -0.4, 0.4, 300);
  s.show('dark');
  s.text('screen', '');
  await s.wait(1000);
  s.hide('dark');
  s.move('plug', 0, 0, 0, 300);
  await s.wait(500);
};

const SAY: Design['say'] = [
  { move: 'Ask', claim: 'Can I cancel, and does it give change?' },
  { move: 'Follow', claim: 'Coin, coin, button, drink, change.' },
  { move: 'Place', claim: 'The machine keeps which step it is in,', reason: 'and the step decides what a button does.' }, // prettier-ignore
  { move: 'Break', claim: 'Press twice, and nothing happens,', reason: 'because the second press finds the step “giving”.' }, // prettier-ignore
  {
    move: 'Explain',
    claim:
      'I start with an enum, because there are few steps. If they keep growing, each gets its own class. The cost is',
    reason: 'more classes to read.',
  },
];

const design: Design = {
  title: 'Three decisions',
  lead: 'What does the machine remember, how, and when?',
  facts: [
    decide(
      'what',
      'How does the machine know if the button may work?',
      [
        ['step', 'It knows its step: waiting, has money, giving'],
        ['flags', 'Two yes-or-no facts: “paid” and “busy”'],
        ['money', 'It looks only at the money'],
      ],
      'step',
      'The same button, before and after paying. What is different at that moment?',
      {
        flags: fail(
          1,
          '“Paid” and “busy” are both true. It hangs.',
          'Two yes-or-no facts make four mixtures, and only three of them make sense.',
          upset('asha', 'It took my coin and stopped', coin),
        ),
        money: fail(
          0,
          'Two cans for one payment.',
          'The money was still there while the first can was falling.',
          upset('ravi', 'Two? Good for me!', twoCans),
        ),
      },
      small(
        'A door is open or closed, and locked or not. Can it be open and locked?',
        [
          'One step out of three',
          'open, closed, locked',
          'The mixture that makes no sense can’t be written down.',
        ],
        [
          'Two yes-or-no facts',
          'open? locked?',
          'Then “open and locked” is possible, and someone must handle it.',
        ],
      ),
    ),
    decide(
      'when',
      'The motor drops the can. When do we write down “giving”?',
      [
        ['before', 'Before the motor starts'],
        ['after', 'After the can has fallen'],
      ],
      'before',
      'The light goes out between the two lines. What does the machine still know?',
      {
        after: fail(
          2,
          'A free can.',
          'The can had fallen, and the power went before it was written down. After that, the machine thinks he still has his money.',
          upset('ravi', 'It lets me press again', powerCut),
        ),
      },
      small(
        'Two lines: “write it down” and “start the motor”. You pull the plug between them.',
        ['Write, then motor', '', 'It knows that it was giving, and can check if a can fell.'],
        ['Motor, then write', '', 'A can is gone, and nobody knows.'],
      ),
    ),
    decide(
      'where',
      'Where does it write that down?',
      [
        ['safe', 'In a small memory that survives without power'],
        ['variable', 'In a normal variable'],
      ],
      'safe',
      'What is in a variable after a power cut?',
      {
        variable: fail(
          2,
          'It knows nothing.',
          'A variable is empty when the power comes back. ₹40 are gone, and there is no can.',
          upset('ravi', 'And my money?', powerCut),
        ),
      },
      small(
        'You count on your fingers and fall asleep. In the morning you need the number.',
        ['Write it on paper', '', 'Paper keeps it. So does a file or a database.'],
        ['Keep it in your head', '', 'Gone, like a variable.'],
      ),
    ),
  ],
  waves: [
    { name: 'Ravi presses twice', play: glad('ravi', 'One can. Fair', oneCan) },
    { name: 'A coin while it gives', play: glad('asha', 'It gave my coin back', oneCan) },
    { name: 'Somebody pulls the plug', play: glad('ravi', 'It still knows me', powerCut) },
  ],
  passed:
    'When the same button does different things at different times, the thing in the middle has a name: **state**. Each object is in one state at a time.',
  others: [
    {
      name: 'Also right: a class for each step',
      text: 'Each step answers the same buttons in its own way. That is the **State pattern**. For three steps it is five classes in place of one. For ten steps it is the calmer way.',
    },
  ],
  say: SAY,
  again: {
    title: 'A metro gate',
    lead: 'Closed, paid, open. New: a ticket is valid for ten minutes.',
    facts: [
      decide(
        'valid',
        'Where do the ten minutes go?',
        [
          ['ticket', 'A time in the ticket'],
          ['step', 'A fourth step of the gate, “too late”'],
        ],
        'ticket',
        'A hundred tickets are on their way. How many times do you need?',
        {
          step: fail(1, 'One late ticket closes the gate for all.', 'The gate has one step, and a hundred tickets have a hundred times.', upset('asha', 'Mine is new!')), // prettier-ignore
        },
      ),
      decide(
        'close',
        'What closes the gate again?',
        [
          ['sensor', 'The sensor that sees somebody pass'],
          ['ticket', 'The next ticket'],
        ],
        'sensor',
        'Two people walk close together on one ticket.',
        {
          ticket: fail(0, 'Two people, one ticket.', 'The gate stayed open until somebody paid again.', upset('asha', 'He didn’t pay!')), // prettier-ignore
        },
      ),
    ],
    waves: [
      { name: 'Two walk close together', play: glad('asha', 'One ticket, one person') },
      { name: 'A ticket from this morning', play: glad('ravi', 'Too old. I buy a new one') },
    ],
    passed: 'The steps of the gate stay three. The time is a fact of each ticket.',
    say: SAY,
  },
};

export const vendingMachine: Level = {
  id: '2.2',
  title: 'Vending machine',
  place: 'vending',
  minutes: 25,
  fresh: 'State: one thing, different steps',
  steps: [
    {
      type: 'read',
      title: '“Press twice, get a second can for free”',
      text: [
        'The word went round, and now the machine is empty and so is the money box.',
        'Everybody knows this machine. But what does it do when somebody pulls the plug? That is the part to be proud of.',
      ],
      setup: async (s) => {
        await twoCans(s);
        s.say('ravi', 'Twice!');
      },
    },
    {
      type: 'pick',
      title: 'What do you do first?',
      lead: 'From here on, you choose your next move yourself.',
      options: [
        { label: 'Ask what it must do', right: true, says: 'Always. Two minutes here save ten later.' },
        {
          label: 'Write the class Machine',
          says: 'With which buttons? You don’t know yet if it gives change.',
        },
        { label: 'Look for a pattern', says: 'A pattern answers a problem. First find the problem.' },
      ],
    },
    {
      type: 'ask',
      move: 'Ask',
      title: 'Two questions',
      lead: 'Which answers change the steps?',
      pick: 2,
      questions: [
        { ask: 'Can I cancel and get my money back?', answer: 'Yes, until the can falls.', useful: true },
        { ask: 'How tall is the machine?', answer: 'Two metres.', useful: false },
        { ask: 'Does it give change?', answer: 'Yes, together with the drink.', useful: true },
      ],
    },
    {
      type: 'follow',
      move: 'Follow',
      stops: [
        {
          title: 'Nobody is there',
          question: 'Somebody presses the button. What should happen?',
          note: false,
          options: [
            { label: 'nothing', right: true },
            { label: 'a can falls', says: 'Free drinks for all.' },
          ],
          play: press,
        },
        {
          title: 'Ravi puts in a coin',
          question: 'Now the button works. What has changed?',
          options: [
            { label: 'the step: it has money now', right: true },
            { label: 'the button', says: 'It is the same button.' },
            { label: 'the price', says: 'The price is the same for everybody.' },
          ],
          play: coin,
        },
        {
          title: 'The can is falling',
          question: 'He presses again. What should happen?',
          note: false,
          options: [
            { label: 'nothing, it is giving', right: true },
            { label: 'one more can', says: 'He paid for one.' },
            { label: 'his money comes back', says: 'And he keeps the can?' },
          ],
          play: async (s) => {
            await press(s);
            s.show('can');
          },
        },
      ],
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'read',
      title: 'New Java: the enum',
      text: [
        'An **enum** is a fixed list of names. `enum Step { WAITING, HAS_MONEY, GIVING }`. No other step can be written, not even by a typo.',
        'In TypeScript you would write `type Step = "waiting" | "hasMoney" | "giving"`.',
        'You also meet `a ? b : c`. It means the same as in TypeScript: if a, then b, else c.',
      ],
    },
    {
      type: 'code',
      title: 'The button',
      lead: 'When may the motor start? `||` means “or”, as in TypeScript.',
      code: 'boolean press() {\n  if (step != [[0]] || money < price || cans == 0)\n    return false;\n  [[1]]\n  safe.save(step, money);\n  return true;          // now the motor may start\n}',
      gaps: [
        {
          options: [
            { code: 'Step.HAS_MONEY', right: true, says: '' },
            { code: 'Step.GIVING', says: 'Then only the second press works.' },
            { code: 'Step.WAITING', says: 'Then it gives only to people who haven’t paid.' },
          ],
          means: 'In every other step, the button does nothing.',
        },
        {
          options: [
            {
              code: 'step = Step.WAITING;',
              says: 'The can hasn’t fallen yet. The next person could already pay.',
            },
            { code: 'money = 0;', says: 'If the can gets stuck, he can’t have his money back.' },
            { code: 'step = Step.GIVING;', right: true, says: '' },
          ],
          means: 'The second press finds “giving”, and stops at the first line.',
        },
      ],
      done: 'First the step, then the safe memory, then the motor. That order is the whole answer to the plug.',
    },
    {
      type: 'write',
      title: 'Cancel',
      lead: '`empty(x)` gives x rupees back and starts again at “waiting”. Write the line: with money inside, give all of it back. In any other step, give 0.',
      before: 'int cancel() {',
      after: '}',
      indent: '  ',
      accept: [
        /^return step==Step\.HAS_MONEY\?empty\(money\):0;$/,
        /^return step!=Step\.HAS_MONEY\?0:empty\(money\);$/,
        /^if\(step==Step\.HAS_MONEY\)return empty\(money\);(else )?return 0;$/,
      ],
      slips: [
        { test: /^return empty\(money\);?$/, says: 'Also while the can is falling? Then he gets both.' },
        { test: /step=Step/, says: 'One `=` puts something in. To compare, write `==`.' },
        { test: /==HAS_MONEY|=='|=="/, says: 'Java wants the name of the list too: `Step.HAS_MONEY`.' },
        { test: /empty\(\)/, says: 'How much should come back? Give it `money`.' },
        { test: /^step==/, says: 'Good. Now give the result back, with `return`.' },
        { test: /0$/, says: 'Nearly. Java wants a `;` at the end.' },
      ],
      hint: '`return`, then a question about the step, then `? empty(money) : 0;`',
      answer: 'return step == Step.HAS_MONEY ? empty(money) : 0;',
      means: 'While it is giving, it is too late. Before a coin, there is nothing to give back.',
      play: glad('asha', 'I changed my mind', (s) => s.text('screen', '₹0')),
    },
    { type: 'say', move: 'Explain', title: 'The whole answer, aloud', lines: SAY },
    {
      type: 'pick',
      title: 'The interviewer goes on: many drinks',
      lead: '“A3 is cola for ₹40, B1 is water for ₹20.” What becomes a class of its own?',
      options: [
        {
          label: 'Slot, with a price and a number of cans',
          right: true,
          says: 'One for each code. And the steps don’t change at all. That shows they were in the right place.',
        },
        { label: 'Step, one set for each drink', says: 'The steps are the same for every drink.' },
        { label: 'A Machine for each drink', says: 'Ten machines in one box, with ten money counters?' },
      ],
    },
  ],
  twin: {
    title: 'A washing machine',
    lead: 'It fills, washes, spins and is done. The door must stay shut while there is water inside.',
    facts: [
      decide(
        'door',
        'When may the door open?',
        [
          ['step', 'When the step is “waiting” or “done”'],
          ['time', 'Forty minutes after the start'],
          ['flag', 'When “locked” is false, and each step sets it'],
        ],
        'step',
        'Which one fact already says if there is water inside?',
        {
          time: fail(0, 'Water on the floor.', 'It filled slowly today. After forty minutes it was still washing.', upset('asha', 'My feet are wet!')), // prettier-ignore
          flag: fail(1, 'The new step “rinse” forgot to lock.', 'Two facts say the same thing, and one of them was forgotten.', upset('asha', 'My feet are wet!')), // prettier-ignore
        },
        small(
          'The step says “washing”. A second fact says “locked: no”. What is true?',
          ['Keep only the step', '', 'One fact can’t disagree with itself.'],
          ['Keep both', '', 'And which one does the door believe?'],
        ),
      ),
      decide(
        'cut',
        'The power goes while it washes. What does it do when it comes back?',
        [
          ['read', 'It reads the saved step, and first lets the water out'],
          ['wait', 'It starts at “waiting”'],
        ],
        'read',
        'At “waiting” the door is open. What is inside?',
        {
          wait: fail(2, 'The door opened, full of water.', 'It had forgotten that it was washing.', upset('asha', 'Oh no!')), // prettier-ignore
        },
        small(
          'You wake up and don’t know what you did last night. The bath is full.',
          ['Look at your note', '', 'It says: bath is on.'],
          ['Assume that all is dry', '', 'Splash.'],
        ),
      ),
    ],
    waves: [
      { name: 'The water comes slowly today', play: glad('asha', 'I can wait') },
      { name: 'A new step: rinse', play: glad('ravi', 'The door knew by itself') },
      { name: 'The power goes for a minute', play: glad('asha', 'It let the water out first') },
    ],
    passed: 'One step at a time, saved where the power can’t reach it. The door only asks the step.',
    say: SAY,
  },
};
