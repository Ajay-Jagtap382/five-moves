import type { Design, Level } from '../../engine/types';
import type { Stage } from '../../art/Stage';
import { decide, fail, glad, small, upset } from '../plays';

const order = async (s: Stage) => {
  s.say('asha', 'One box, please');
  s.show('order');
  await s.wait(900);
};
const rings =
  (...ids: string[]) =>
  async (s: Stage) => {
    await order(s);
    for (const id of ids) {
      s.bump(id);
      s.say(id, '✓');
      await s.wait(350);
    }
  };
const chat = async (s: Stage) => {
  s.show('chat');
  await s.wait(500);
  await rings('mail', 'sms', 'push', 'chat')(s);
};
const mailDown = async (s: Stage) => {
  await order(s);
  s.say('mail', 'Not today');
  s.bump('mail');
  await s.wait(900);
};

const SAY: Design['say'] = [
  { move: 'Ask', claim: 'Who must hear about an order, and will that list grow?' },
  { move: 'Follow', claim: 'The order is placed, then each channel reacts.' },
  { move: 'Place', claim: 'Order keeps a list of listeners', reason: 'and doesn’t know what they are.' },
  { move: 'Break', claim: 'If the mail company is down, I catch its error,', reason: 'so that the others still hear it.' }, // prettier-ignore
  {
    move: 'Explain',
    claim: 'Observer, because new listeners keep coming. The cost is',
    reason: 'that you can’t see who reacts by reading Order.',
  },
];

const design: Design = {
  title: 'Who knows whom?',
  lead: 'Three decisions about one order and its messages.',
  facts: [
    decide(
      'who',
      'How do mail, SMS and the app hear about an order?',
      [
        ['list', 'Order has a list of listeners and tells each one'],
        ['calls', 'Order calls mail, then SMS, then the app'],
        ['manager', 'A manager class knows all three'],
        ['publisher', 'One publisher for all orders holds the list'],
      ],
      'list',
      'Should Order know that a chat app exists?',
      {
        calls: fail(
          0,
          'The chat app arrives, and Order is opened.',
          'Order knows each sender by name. The next one opens it again.',
          upset('owner', 'You touched the orders?', chat),
        ),
        manager: fail(
          0,
          'The chat app arrives, and the manager is opened.',
          'The problem only moved to another class.',
          upset('owner', 'And next month again?', chat),
        ),
      },
      small(
        'You have news for your friends. New friends come all the time.',
        ['A group: who wants it, joins', '', 'You write once, and never change how you write.'],
        ['You call each one', '', 'For every new friend, your list in your head changes.'],
      ),
      ['publisher'],
    ),
    decide(
      'broken',
      'The mail company is down, and its class throws an error. What now?',
      [
        ['catch', 'Catch it for this one, write it down, go on'],
        ['none', 'Nothing special'],
        ['stop', 'Cancel the order'],
      ],
      'catch',
      'Does the SMS still go out?',
      {
        none: fail(
          1,
          'SMS and app heard nothing.',
          'The error jumped out of the loop, and the ones after mail were never told.',
          upset('asha', 'Did you get my order?', mailDown),
        ),
        stop: fail(
          1,
          'No mail, no orders. All day.',
          'A message about an order is not the order.',
          upset('asha', 'I only want my box!', mailDown),
        ),
      },
      small(
        'You tell three friends. The first one doesn’t pick up.',
        ['Note it, call the next two', '', 'One is missing, not three.'],
        ['Stop there', '', 'Two friends hear nothing, and it isn’t their fault.'],
      ),
    ),
    decide(
      'text',
      'An SMS may have 160 letters, a mail a whole page. Who writes the text?',
      [
        ['each', 'Each listener, from the order it gets'],
        ['order', 'Order hands out one ready text'],
      ],
      'each',
      'Whose rule is “160 letters”?',
      {
        order: fail(
          2,
          'The SMS was cut in the middle.',
          'One text for all. Order would have to learn the rule of every channel.',
          upset('asha', '“Your box will come on”?', rings('mail', 'sms')),
        ),
      },
      small(
        'You tell the same story to a child and to a judge.',
        ['The facts are the same, the words aren’t', '', 'Hand over the facts.'],
        ['The same words for both', '', 'One of them won’t understand.'],
      ),
    ),
  ],
  waves: [
    { name: 'A chat app is added', play: glad('owner', 'One new class. That’s all?', chat) },
    { name: 'The mail company is down', play: glad('asha', 'The SMS came', mailDown) },
    {
      name: 'A long order, a short SMS',
      play: glad('asha', 'Short and clear', rings('mail', 'sms', 'push')),
    },
  ],
  passed:
    'One tells, many listen, and the one who tells doesn’t know them. That is the **Observer pattern**.',
  others: [
    {
      name: 'Also right: one publisher for all orders',
      text: 'It holds the list once, so Order gets smaller. Good when there are thousands of orders.',
    },
    {
      name: 'What is still slow',
      text: 'On results day, 500 orders come at once, and each waits for the slowest listener. Say it in the interview. The answer is a queue, and it comes in stage 5.',
    },
  ],
  say: SAY,
  again: {
    title: 'A match score',
    lead: 'A board, a phone and a radio follow a match. The board in the city shows only goals.',
    facts: [
      decide(
        'goal',
        'How does the city board hear only about goals?',
        [
          ['kind', 'It listens to one kind of message, onGoal'],
          ['if', 'An if in Match: is it the city board?'],
          ['all', 'It hears everything, and Match sends less'],
        ],
        'kind',
        'Who should decide what the board wants to hear?',
        {
          if: fail(0, 'Match knows the city board by name.', 'The next board wants only red cards. One more if.', upset('owner', 'Again in Match?')), // prettier-ignore
          all: fail(1, 'The radio got nothing to talk about.', 'Less for one became less for all.', upset('ravi', 'Hello? Radio?')), // prettier-ignore
        },
      ),
      decide(
        'late',
        'A phone joins in minute 60. What does it show?',
        [
          ['ask', 'It asks once for the score, then listens'],
          ['wait', 'It waits for the next goal'],
        ],
        'ask',
        'A listener hears what happens from now on. And before?',
        {
          wait: fail(2, 'It shows 0:0. It is 3:1.', 'It only knows what it heard.', upset('asha', 'Nobody has scored?')), // prettier-ignore
        },
      ),
    ],
    waves: [
      { name: 'A board for red cards is added', play: glad('owner', 'Match wasn’t touched') },
      { name: 'The radio wants everything', play: glad('ravi', 'And now, a throw-in!') },
      { name: 'Somebody joins in minute 60', play: glad('asha', '3:1! What did I miss?') },
    ],
    passed: 'One more kind of message, not an if. And whoever comes late asks once for how things stand.',
    say: SAY,
  },
};

export const notifications: Level = {
  id: '2.6',
  title: 'Notifications',
  place: 'post',
  minutes: 20,
  fresh: 'Observer: one tells, many listen',
  steps: [
    {
      type: 'read',
      title: '“When somebody orders, everybody must hear it”',
      text: [
        'Mail, SMS and the app. Next month a chat app, the client says, and then who knows.',
        'You had a slot for one thing, the payment. Now you need a slot for many at once.',
      ],
      setup: rings('mail', 'sms', 'push'),
    },
    {
      type: 'pick',
      title: 'What do you do first?',
      options: [
        { label: 'Ask if the list will grow', right: true, says: 'It decides everything here. If it never grows, three plain calls are fine.' }, // prettier-ignore
        { label: 'Say “Observer”', says: 'Maybe you are right. But nobody has heard a reason yet.' },
        { label: 'Write the mail class', says: 'That is the easy part, and it changes nothing.' },
      ],
    },
    {
      type: 'follow',
      move: 'Follow',
      stops: [
        {
          title: 'Asha orders a box',
          question: 'What does Order need for its own job?',
          options: [
            { label: 'a number and what was ordered', right: true },
            { label: 'the address of the mail company', says: 'What has that to do with a box?' },
            { label: 'the text of the SMS', says: 'That is about the SMS.' },
          ],
          play: order,
        },
        {
          title: 'It is placed',
          question: 'What does Order have to say to the others?',
          options: [
            { label: '“I was placed”', right: true },
            {
              label: '“Mail, write! SMS, send!”',
              says: 'Then it knows them all, and what each of them does.',
            },
          ],
          play: rings('mail', 'sms', 'push'),
        },
      ],
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'read',
      title: 'New Java: try and catch',
      text: [
        '`try { … } catch (RuntimeException e) { … }` means: try this, and if it fails, do that. The program goes on.',
        'TypeScript has the same. In Java you also say **which kind** of error you catch.',
        'Never catch an error and stay silent. Write down that it happened, or nobody will ever know.',
      ],
    },
    {
      type: 'code',
      title: 'Tell everybody',
      lead: 'Where does the `try` go, so that one broken listener doesn’t stop the rest?',
      code: 'interface OrderListener { void onPlaced(Order o); }\n\nvoid place() {\n  for (OrderListener l : listeners) {\n    try { [[0]] }\n    catch (RuntimeException e) { [[1]] }\n  }\n}',
      gaps: [
        {
          options: [
            { code: 'l.onPlaced(this);', right: true, says: '' },
            {
              code: 'mail.send(this);',
              says: 'Then only the mail hears it. The loop has a name for each one: `l`.',
            },
            { code: 'place();', says: 'It would place itself for ever.' },
          ],
          means: '`this` is the order itself. Each listener takes from it what it needs.',
        },
        {
          options: [
            { code: 'return;', says: 'Then the ones after it hear nothing. That was the fault.' },
            { code: 'log(e);', right: true, says: '' },
            { code: '/* nothing */', says: 'Silent. For weeks nobody would notice that no mail goes out.' },
          ],
          means: 'It is written down, and the loop goes on with the next one.',
        },
      ],
      done: 'The `try` is inside the loop. Outside, the first error would end the whole loop.',
    },
    {
      type: 'write',
      title: 'A new listener',
      lead: 'The chat app has come. Write the first line of its class: it is called `ChatSender` and fits into the slot `OrderListener`.',
      before: '',
      after: '  public void onPlaced(Order o) { … }\n}',
      indent: '',
      accept: [/^((public|final) )?class ChatSender implements OrderListener\{$/],
      slips: [
        { test: /extends/, says: '`extends` is for a parent class. For a slot, Java says `implements`.' },
        { test: /^class ChatSender\{?$/, says: 'And how does Order know that it fits into the slot?' },
        { test: /^interface/, says: 'The slot exists already. This is a class that fits in.' },
        { test: /OrderListener$/, says: 'Nearly. Now open the class with `{`.' },
      ],
      hint: 'You did this with the payments: `class`, name, `implements`, slot, `{`.',
      answer: 'class ChatSender implements OrderListener {',
      means: 'Order wasn’t opened. It doesn’t even know that this class exists.',
      play: chat,
    },
    { type: 'say', move: 'Explain', title: 'The whole answer, aloud', lines: SAY },
    {
      type: 'pick',
      title: 'Now you have all five letters of SOLID',
      lead: 'S: one reason to change. O: open for new, closed for edits. L: a child keeps the promises. I: small slots. Which one is D, “depend on the promise”?',
      options: [
        {
          label: 'Order knows OrderListener, and not MailSender',
          right: true,
          says: 'Yes. That is **dependency inversion**. Both sides depend on the slot, and not on each other.',
        },
        { label: 'Each sender has its own file', says: 'That is tidy. But the question is who knows whom.' },
        { label: 'Order catches errors', says: 'Good, but another thing.' },
      ],
    },
  ],
  twin: {
    title: 'A school closes for rain',
    lead: 'Parents, bus drivers and the cook must know. Later also the sports club.',
    facts: [
      decide(
        'who',
        'How do they hear it?',
        [
          ['join', 'Each group signs up, and the school tells the list'],
          ['calls', 'The school calls parents, drivers and the cook'],
        ],
        'join',
        'The sports club comes next week. What must change?',
        {
          calls: fail(0, 'The sports club stood in the rain.', 'Nobody had opened the class School to add them.', upset('ravi', 'Nobody told us!')), // prettier-ignore
        },
        small(
          'A new group wants the news too.',
          ['It signs up', '', 'The school does what it always does.'],
          ['The school learns its number', '', 'And forgets the next one.'],
        ),
      ),
      decide(
        'open',
        'It stops raining. The cook must hear “open again”, the club doesn’t care.',
        [
          ['two', 'Two kinds of message: onClosed and onOpened'],
          ['if', 'The school asks: is it the club?'],
        ],
        'two',
        'Who should decide what a group wants to hear?',
        {
          if: fail(1, 'The school knows the wishes of each group.', 'Ten groups, ten ifs.', upset('owner', 'Who wants what?')), // prettier-ignore
        },
        small(
          'You like cricket news and no politics.',
          ['You subscribe to cricket', '', 'You decide, not the paper.'],
          ['The paper remembers it for you', '', 'For a million readers?'],
        ),
      ),
      decide(
        'bus',
        'The phone of one driver is off.',
        [
          ['next', 'Note it, tell the next one'],
          ['again', 'Try the same one until it works'],
        ],
        'next',
        'Two hundred others are waiting behind this one.',
        {
          again: fail(2, 'Two hundred parents heard nothing.', 'All waited for one phone.', upset('asha', 'My son is out there!')), // prettier-ignore
        },
        small(
          'Ten calls to make, number two doesn’t answer.',
          ['Come back to it at the end', '', 'Eight others know in time.'],
          ['Stay on the line', '', 'Eight others wait for one.'],
        ),
      ),
    ],
    waves: [
      { name: 'The sports club joins', play: glad('ravi', 'We heard it') },
      { name: 'The rain stops', play: glad('owner', 'The cook is on the way') },
      { name: 'One phone is off', play: glad('asha', 'I got it in time') },
    ],
    passed: 'One tells, many listen. Nobody waits for one who is asleep.',
    say: SAY,
  },
};
