import type { Design, Level } from '../../engine/types';
import type { Stage } from '../../art/Stage';
import { fail } from '../plays';

/** The payment machine: a box drops into the slot, or the whole machine is opened. */
const plugIn = async (s: Stage) => {
  s.hide('lid');
  s.show('slot');
  s.text('amt', 'new kind');
  await s.wait(700);
  s.move('p3', -3, -4.2, 0, 700);
  await s.wait(900);
  s.move('p3', -3, -4.2, 1, 300);
  await s.wait(400);
  s.text('amt', 'paid');
  s.cheer('p3');
  await s.wait(900);
};
const openMachine = async (s: Stage) => {
  s.text('amt', 'closed');
  s.show('smoke');
  s.bump('smoke');
  await s.wait(1500);
};
const read = (words: string) => async (s: Stage) => {
  s.text('amt', words);
  await s.wait(1100);
};
const tooMuch = async (s: Stage) => {
  s.hide('lid');
  s.show('slot');
  s.text('amt', '4 classes');
  s.bump(['p1', 'p2']);
  await s.wait(1400);
};

const SAY: Design['say'] = [
  { move: 'Ask', claim: 'Will you add new ways to pay? Every month.' },
  { move: 'Follow', claim: 'The bill is ready, the customer picks a way, it says yes or no.' },
  { move: 'Place', claim: 'Checkout knows only the interface,', reason: 'because new ways keep coming.' },
  {
    move: 'Break',
    claim: 'When UPI arrives, I add one class and open none,',
    reason: 'because Checkout never names a way to pay.',
  },
  {
    move: 'Explain',
    claim: 'For the store, a slot. The cost is',
    reason: 'more classes. For the village shop I would write two ifs.',
  },
];

const design: Design = {
  title: 'Two shops, two decisions',
  lead: 'Both want to take money. They don’t need the same machine.',
  facts: [
    {
      id: 'village',
      label: 'Village shop: cash and card, and never anything else',
      choices: [
        { id: 'ifs', label: 'One class with two ifs' },
        { id: 'slot', label: 'A slot, and one class for each way' },
      ],
      good: 'ifs',
      wrong: {
        slot: fail(
          0,
          'Four classes to read, for two ways to pay.',
          'The slot waits for something that never comes. Every reader pays for it.',
          tooMuch,
        ),
      },
      hint: 'How often will this list grow?',
      smaller: {
        story: 'Two ways to pay, for ever. Count the classes a new helper must read.',
        options: [
          { label: 'Two ifs', note: '1 class', right: true, says: 'One look, and it is clear.' },
          { label: 'A slot', note: '4 classes', says: 'Four files for two lines of work.' },
        ],
      },
    },
    {
      id: 'store',
      label: 'Online store: a new way to pay every few months',
      choices: [
        { id: 'ifs', label: 'One class with ifs' },
        { id: 'slot', label: 'A slot, and one class for each way' },
        { id: 'cheque', label: 'A slot, and an empty Cheque class for later' },
      ],
      good: 'slot',
      wrong: {
        ifs: fail(
          1,
          'The store closed while UPI was built in.',
          'Tested code was opened, so all old ways had to be tested again.',
          openMachine,
        ),
        cheque: fail(
          2,
          'A class that does nothing, and everybody reads it.',
          'Nobody asked for cheques. The slot is enough: Cheque can come on the day it is needed.',
          async (s) => {
            await tooMuch(s);
          },
        ),
      },
      hint: 'UPI comes next month. Which tested code do you want to open?',
      smaller: {
        story: 'Add UPI to each design. How much old code do you open?',
        options: [
          { label: 'A slot', note: 'opens none', right: true, says: 'One new class, and the rest sleeps.' },
          { label: 'Ifs', note: 'opens the machine', says: 'And cash and card must be tested again.' },
        ],
      },
    },
  ],
  waves: [
    { name: 'A new helper reads the village code', play: read('clear') },
    { name: 'UPI comes to the store', play: plugIn },
    { name: 'A year later, someone reads the store code', play: read('no spare parts') },
  ],
  passed: 'The same problem, two answers. The client’s answer about change decided it.',
  say: SAY,
  again: {
    title: 'Two more clients',
    lead: 'And one new question: who chooses the kind?',
    facts: [
      {
        id: 'canteen',
        label: 'School canteen: a card or cash, for years',
        choices: [
          { id: 'ifs', label: 'Two ifs' },
          { id: 'slot', label: 'A slot' },
        ],
        good: 'ifs',
        wrong: { slot: fail(0, 'A slot nobody uses.', 'Nothing new will come.', tooMuch) },
        hint: 'What will be new next year?',
        smaller: { story: '', options: [] },
      },
      {
        id: 'taxi',
        label: 'Taxi app: a new kind of ride every season',
        choices: [
          { id: 'ifs', label: 'Ifs' },
          { id: 'slot', label: 'A slot' },
        ],
        good: 'slot',
        wrong: {
          ifs: fail(
            1,
            'The app was closed for the electric rides.',
            'Tested code was opened for a new kind.',
            openMachine,
          ),
        },
        hint: 'Electric rides come in March. What do you open?',
        smaller: { story: '', options: [] },
      },
      {
        id: 'chooses',
        label: 'Taxi app: where is the kind chosen?',
        choices: [
          { id: 'every', label: 'In every screen that needs it' },
          { id: 'one', label: 'In one place, and then handed on' },
        ],
        good: 'one',
        wrong: {
          every: fail(
            2,
            'One screen forgot the electric rides.',
            'Five screens choose, and one was not changed.',
            openMachine,
          ),
        },
        hint: 'The list of kinds gets longer. How many places must know it?',
        smaller: { story: '', options: [] },
      },
    ],
    waves: [
      { name: 'A new helper reads the canteen code', play: read('clear') },
      { name: 'Electric rides arrive', play: plugIn },
      { name: 'Every screen shows the new kind', play: read('all five') },
    ],
    passed: 'Even with a slot, someone must choose. Let it be one place.',
    say: SAY,
  },
};

export const payments: Level = {
  id: '1.5',
  title: 'Payments',
  place: 'plug',
  minutes: 14,
  fresh: 'An interface: a slot for new kinds',
  steps: [
    {
      type: 'read',
      title: 'Two shops want the same machine',
      text: [
        'A village shop and an online store both need to take money.',
        'You could write ifs: if it is cash, do this, if it is a card, do that. Or you build a **slot**: anything that can say “paid, yes or no” fits in.',
      ],
      next: 'Ask them',
      setup: async (s) => {
        s.bump(['p1', 'p2']);
        await s.wait(400);
      },
    },
    {
      type: 'ask',
      move: 'Ask',
      title: 'Ask both owners one thing',
      lead: 'One of these questions decides everything.',
      pick: 1,
      questions: [
        {
          ask: 'Will new ways to pay come?',
          answer: 'Village: never. Store: every few months.',
          useful: true,
        },
        { ask: 'What does the machine look like?', answer: 'Blue.', useful: false },
        { ask: 'How much do people spend?', answer: 'It depends.', useful: false },
      ],
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'read',
      title: 'The word for the slot: interface',
      text: [
        'An **interface** is a promise: “I have these methods.” It says what, never how.',
        'A TypeScript object fits if its shape fits. A Java class fits only if it says so: `implements`.',
        'Interviewers ask for it as **open/closed**, the O in SOLID: open for new kinds, closed for changes in tested code.',
      ],
    },
    {
      type: 'code',
      title: 'Build the slot',
      lead: 'The promise, and a machine that knows only the promise.',
      code: 'interface PaymentMethod {\n  [[0]]\n}\n\nclass Checkout {\n  boolean finish(int rupees, [[1]] method) {\n    return method.pay(rupees);\n  }\n}',
      gaps: [
        {
          options: [
            { code: 'boolean pay(int rupees);', right: true, says: '' },
            { code: 'boolean payByUpi(int rupees);', says: 'Then only UPI can keep this promise.' },
            {
              code: 'if (cash) pay();',
              says: 'A promise has no work in it. It only says what can be called.',
            },
          ],
          means: 'No body, only a `;`. Every way to pay will write its own.',
        },
        {
          options: [
            { code: 'PaymentMethod', right: true, says: '' },
            { code: 'CashPayment', says: 'Now the machine takes cash only.' },
            { code: 'String', says: 'Then the machine must look at the word, with ifs, and you are back.' },
          ],
          means: 'Checkout takes anything that keeps the promise. It never asks which one it is.',
        },
      ],
      done: 'Checkout is finished. New ways to pay will not open it.',
      play: plugIn,
    },
    {
      type: 'write',
      title: 'UPI arrives',
      lead: 'Write the first line of the new class, `UpiPayment`. It must fit the slot. End with `{`.',
      before: '',
      after:
        '  public boolean pay(int rupees) {\n    return rupees > 0;   // here it would ask the UPI app\n  }\n}',
      indent: '',
      accept: [/^(public )?class UpiPayment implements PaymentMethod\{?$/],
      slips: [
        { test: /^class UpiPayment\{?$/, says: 'The slot doesn’t take it. It hasn’t promised anything yet.' },
        {
          test: /extends/,
          says: '`extends` means “is a kind of” another class. A promise is kept with another word.',
        },
        { test: /^UpiPayment/, says: 'Start with the word that begins every class.' },
        { test: /^interface/, says: 'The interface is there already. This is a class that keeps it.' },
        { test: /implement /i, says: 'Look at the word once more: `implements`, with an s.' },
        { test: /paymentMethod/, says: 'Class names start with a capital letter.' },
        { test: /^class upi/i, says: 'The name is `UpiPayment`, with these big and small letters.' },
      ],
      hint: 'class, its name, a word that means “keeps the promise”, the name of the promise.',
      answer: 'class UpiPayment implements PaymentMethod {',
      means:
        '`implements` says: this class has every method of the interface. If one is missing, Java refuses to run it.',
      play: plugIn,
    },
    {
      type: 'pick',
      move: 'Break',
      title: 'What did you have to open?',
      lead: 'UPI works in the online store. Which old class did you change?',
      options: [
        {
          label: 'None of them',
          right: true,
          says: 'Only the list of ways to pay gets one new line, in the one place where they are chosen.',
        },
        { label: 'Checkout', says: 'Look again. Checkout never says “UPI”.' },
        { label: 'CashPayment', says: 'Cash knows nothing about UPI.' },
      ],
    },
    { type: 'say', move: 'Explain', title: 'The whole answer, aloud', lines: SAY },
  ],
  twin: {
    title: 'A printer, and a client who says “maybe”',
    lead: '“We print on paper. Maybe labels, one day.” A month later labels really come.',
    facts: [
      {
        id: 'now',
        label: 'Today, with only paper',
        choices: [
          { id: 'plain', label: 'One plain Printer class' },
          { id: 'slot', label: 'A slot, in case labels come' },
        ],
        good: 'plain',
        wrong: {
          slot: fail(
            0,
            'A month with a slot for one thing.',
            '“Maybe” isn’t a request. Everybody had to read it, and nobody used it.',
            tooMuch,
          ),
        },
        hint: 'How many kinds are there today?',
        smaller: {
          story: 'One kind today. The client says “maybe”.',
          options: [
            {
              label: 'Plain class',
              note: 'and say where a slot would go',
              right: true,
              says: 'You lose nothing by waiting.',
            },
            { label: 'Slot now', note: 'just in case', says: 'Just in case of what?' },
          ],
        },
      },
      {
        id: 'later',
        label: 'On the day when labels come',
        choices: [
          { id: 'if', label: 'Add an if for labels' },
          { id: 'slot', label: 'Put in the slot now, and add LabelPrinter' },
          { id: 'three', label: 'The slot, LabelPrinter, and a PhotoPrinter for later' },
        ],
        good: 'slot',
        wrong: {
          if: fail(
            1,
            'The client says: “And stickers next month.”',
            'The second kind came, and a third is on its way. That is the moment for a slot.',
            openMachine,
          ),
          three: fail(
            2,
            'PhotoPrinter does nothing, and everybody reads it.',
            'Nobody asked for photos.',
            tooMuch,
          ),
        },
        hint: 'Now there are two kinds, and more will come. Which ones exist?',
        smaller: {
          story: 'Labels are here. Photos are a dream.',
          options: [
            {
              label: 'Two classes',
              note: 'paper and labels',
              right: true,
              says: 'What exists, and no more.',
            },
            { label: 'Three classes', note: 'with photos', says: 'One of them does nothing.' },
          ],
        },
      },
    ],
    waves: [
      { name: 'A month with only paper', play: read('simple') },
      { name: 'Labels come, then stickers', play: plugIn },
      { name: 'A year later, someone reads it', play: read('no spare parts') },
    ],
    passed:
      'Waiting cost you one small edit. This habit is called **YAGNI**, “you aren’t gonna need it”: don’t build what nobody asked for. Not when a fact would be lost for ever, such as the price paid.',
    say: [
      {
        move: 'Place',
        claim: 'One kind today, so one plain class,',
        reason: 'because “maybe” isn’t a request.',
      },
      {
        move: 'Explain',
        claim: 'I say where the slot would go. The cost is',
        reason: 'one small edit on the day it comes.',
      },
    ],
  },
};
