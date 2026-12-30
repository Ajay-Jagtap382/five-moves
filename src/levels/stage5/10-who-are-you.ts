import type { Design, Level } from '../../engine/types';
import { decide, fail, glad, tiny, upset } from '../plays';
import { inTurn, onMap, phones, scene, trip } from './map';

const SAY: Design['say'] = [
  { move: 'Break', claim: 'I log in as Asha and change 7 to 8.', reason: 'The server checked who I am, and not what I may see.' }, // prettier-ignore
  { move: 'Place', claim: 'The check belongs on the server, in each request, because a phone can be changed.' }, // prettier-ignore
  {
    move: 'Explain',
    claim: 'Login says who, permission says what,',
    reason: 'because one without the other is an open door. The cost is one more condition in each read.',
  },
];
const steals = inTurn(phones('Order 8', 'My order'), trip('s1', 'db'));

const design = onMap(
  {
    title: 'Nobody reads another’s order',
    lead: 'Asha is user 7 and logged in. Order 8 belongs to Ravi. She types `GET /orders/8`.',
    setup: phones('Order 7', 'Order 8'),
    facts: [
      decide(
        'check',
        'What does the server check?',
        [
          ['login', 'That she is logged in'],
          ['button', 'Nothing. The app only shows her own orders'],
          ['random', 'Nothing. But order numbers are long and random'],
          ['owner', 'It looks for order 8 of user 7'],
          ['gate', 'One place before all requests asks: may this user see this?'],
        ],
        'owner',
        'The server knows that it is Asha. Did it ask whose order 8 is?',
        {
          login: fail(0, 'She read Ravi’s address, his phone number, and what he bought.', 'She is who she says. But nobody asked what she may see. Every year this hole is found in big companies.', upset('ravi', 'How does she know?!', steals)), // prettier-ignore
          button: fail(0, 'She sent the request by hand.', 'The app is on her phone, so she can change it. A check that isn’t on the server isn’t a check.', upset('ravi', 'How does she know?!', steals)), // prettier-ignore
          random: fail(1, 'Ravi sent the link to a friend. The friend sent it on.', 'Random numbers are hard to guess, and easy to pass on. They help, but they never replace the check.', upset('ravi', 'Now all can see it?')), // prettier-ignore
        },
        tiny(
          'You come to a hotel desk: “The key for room 8, please.”',
          ['“Your name? … You have room 7”', 'Good hotel.'],
          ['“You’re a guest? Here you are”', 'And whose room is it?'],
        ),
        ['gate'],
      ),
      decide(
        'say',
        'The order isn’t hers. What does the server answer?',
        [
          ['404', '404: there is no such order'],
          ['tell', '“That order belongs to Ravi”'],
        ],
        '404',
        'What does she learn from your answer?',
        {
          tell: fail(2, 'She tried a thousand numbers, and now she has a list of customers.', 'An answer can tell more than you want. “Not found” tells nothing.', upset('ravi', 'Why does she know my name?')), // prettier-ignore
        },
        tiny(
          'A stranger calls: “Is Ravi in the hospital?”',
          ['“I can’t tell you anything about that”', 'He learns nothing.'],
          ['“You’re not his family, so no”', 'So he is there.'],
        ),
      ),
    ],
    waves: [
      { name: 'She changes 7 to 8', play: glad('ravi', 'My order is mine', phones('404', 'Order 8')) },
      { name: 'A link is passed on', play: glad('ravi', 'They only see 404') },
      { name: 'She tries a thousand numbers', play: glad('ravi', 'And learns nothing', phones('404')) },
    ],
    passed: 'Who are you, and what may you see? Two questions, on each request, on the server.',
    others: [
      {
        name: 'Also right: one place before all requests',
        text: 'Then nobody can forget the check inside a method. But a new address that somebody forgets to list there is open. Many teams do both.',
      },
    ],
    say: SAY,
    again: onMap(
      {
        title: 'A worker in the shop',
        lead: 'Meena packs parcels. She must see all orders, and she may not change any.',
        facts: [
          decide(
            'role',
            'How do you say that?',
            [
              ['role', 'She has the role “packer”: may read all, may change none'],
              ['owner', 'We make her the owner of all orders'],
              ['admin', 'She gets the password of the boss'],
            ],
            'role',
            'Look at two things: who she is, and what she wants to do.',
            {
              owner: fail(0, 'By mistake she cancelled forty orders.', 'An owner may do everything. Reading and changing are two permissions.', upset('ravi', 'Cancelled?!')), // prettier-ignore
              admin: fail(0, 'Something was deleted. By whom? “By the boss”, says the log.', 'Now nobody knows who did what. Each person has one login.', upset('ravi', 'It wasn’t me!')), // prettier-ignore
            },
          ),
        ],
        waves: [{ name: 'A day of packing', play: glad('asha', 'All parcels are out') }],
        passed: 'A role is a name for a set of permissions. The check asks: this role, this action?',
        say: SAY,
      },
      () => ({}),
    ),
  },
  () => ({}),
);

export const whoAreYou: Level = {
  id: '5.10',
  title: 'Who are you?',
  place: 'net2',
  minutes: 30,
  fresh: 'Login and permission, and how a password is stored',
  steps: [
    {
      type: 'read',
      title: 'Change seats: you are the thief',
      text: [
        'You are Asha, user 7, and logged in. In the address of the page stands `/orders/7`. That is your order.',
        'What would a curious person try next?',
      ],
      code: 'GET /orders/7',
      setup: scene({}, phones('Order 7', 'Order 8')),
      next: 'I’m curious',
    },
    {
      type: 'write',
      move: 'Break',
      title: 'Steal an order',
      lead: 'Write the request that shows you somebody else’s order.',
      before: '',
      after: '',
      indent: '',
      accept: [/^GET\/orders\/(?!7$)\d+$/i],
      slips: [
        { test: /^GET\/orders\/7$/i, says: 'That is your own. Boring.' },
        { test: /^\/orders\/\d+$/i, says: 'First the word: do you want to get, or to send?' },
        { test: /;$/, says: 'No `;` here. It’s a request, not Java.' },
      ],
      hint: 'Only one thing is different: the number.',
      answer: 'GET /orders/8',
      means:
        'And the server answered: name, address, phone number. No tricks, no code, one number. This hole has a name, **IDOR**, and it is one of the most common on the web.',
      play: scene({}, upset('ravi', 'That’s my address!', steals)),
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'write',
      title: 'Now close it',
      lead: 'Find order 8, but only if it belongs to user 7. The columns are `id` and `user_id`.',
      before: 'SELECT * FROM orders',
      after: '',
      indent: '',
      accept: [/^WHERE id=8 AND user_id=7;$/i, /^WHERE user_id=7 AND id=8;$/i],
      slips: [
        { test: /^WHERE id=8;?$/i, says: 'That is the open door. Add: and it belongs to user 7.' },
        { test: /^WHERE user_id=7;?$/i, says: 'These are all of her orders. She asked for one.' },
        { test: /&&|==/, says: 'In SQL it is one `=`, and the word `AND`.' },
        { test: /7$|8$/, says: 'Nearly. The line ends with a `;`.' },
      ],
      hint: 'Two conditions with `AND` between them.',
      answer: 'WHERE id = 8 AND user_id = 7;',
      means:
        'No row, so the answer is 404. The 7 comes from the login on the server, never from the request. Otherwise she would simply write 9 there.',
      play: scene({}, glad('ravi', 'Mine again', phones('404', 'Order 8'))),
    },
    {
      type: 'pick',
      title: '“How do you store passwords?”',
      lead: 'They like to ask this in passing. One night somebody steals your table of users.',
      options: [
        {
          label: 'Only a slow hash of the password, with a random piece for each user',
          right: true,
          says: 'Right. A hash can’t be turned back. The random piece, the **salt**, makes two equal passwords look different. And slow means: trying a billion words takes years. Use a library, never your own.',
        },
        { label: 'As text, in a table that nobody may read', says: 'The thief didn’t ask for permission. Now they have all passwords, and people use the same one everywhere.' }, // prettier-ignore
        { label: 'Encrypted, with a key on the server', says: 'Better than text. But who gets the server gets the key, and then all passwords. You never need to know them, so don’t keep anything that can be turned back.' }, // prettier-ignore
      ],
    },
    {
      type: 'explain',
      move: 'Explain',
      title: '“How does each service know who is calling?”',
      lead: 'From 5.7 you have several services. She logs in only once. How does the service for orders know that it’s her?',
      good: 'The first server checks the login, and passes on a token: “this is user 7”, signed, and valid for a short time. Each service checks the signature, so nobody can write such a token himself. And then each still checks what user 7 may see.',
    },
    { type: 'say', title: 'And the whole answer, aloud', lines: SAY },
  ],
  twin: onMap(
    {
      title: 'The key card that opens every door',
      lead: 'A hotel with 200 rooms gives out cards. A guest found that his card opens room 12, too.',
      facts: [
        decide(
          'door',
          'What does a door check?',
          [
            ['room', 'That the card is for this room, and valid today'],
            ['hotel', 'That the card is from this hotel'],
          ],
          'room',
          'He is a guest. Is he a guest of this room?',
          {
            hotel: fail(0, 'He stood in the wrong room, and somebody was in the shower.', 'Being a guest says who. The room says what.', upset('ravi', 'Get out!')), // prettier-ignore
          },
          tiny(
            'A ticket for the cinema.',
            ['Film, hall, seat, today', 'All four count.'],
            ['It is a ticket', 'For last year.'],
          ),
        ),
        decide(
          'lost',
          'A card gets lost on Tuesday.',
          [
            ['end', 'Cards end each day at noon, and a lost one is blocked'],
            ['trust', 'It doesn’t have the room number on it, so it’s safe'],
          ],
          'end',
          'Somebody finds it and has time.',
          {
            trust: fail(1, 'He tried 200 doors.', 'Hiding something isn’t locking it. Same as the long random order number.', upset('asha', 'My camera!')), // prettier-ignore
          },
          tiny(
            'You lose your house key.',
            ['Change the lock', 'Now it’s only metal.'],
            ['There’s no address on it', 'But they saw where you live.'],
          ),
        ),
      ],
      waves: [
        { name: 'He tries room 12', play: glad('ravi', 'Click. No') },
        { name: 'A card is lost', play: glad('asha', 'Blocked at once') },
      ],
      passed: 'Who, what, and until when.',
      say: SAY,
    },
    () => ({ names: { ts1: 'Door 12', tdb: 'Desk' } }),
  ),
};
