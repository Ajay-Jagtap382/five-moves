import type { Design, Level } from '../../engine/types';
import { decide, fail, glad, put, see, small, upset } from '../plays';

const CARDS = [
  { id: 'Game', name: 'Game', note: 'one for each game' },
  { id: 'Board', name: 'Board', note: 'one for each game' },
  { id: 'Player', name: 'Player', note: 'one for each child' },
  { id: 'Dice', name: 'Dice', note: 'a slot, like the payment slot' },
];

const SAY: Design['say'] = [
  { move: 'Ask', claim: 'One die or two, and must they land exactly on the last square?' },
  { move: 'Follow', claim: 'Take a turn, throw, move, maybe jump, check the end, next player.' },
  { move: 'Place', claim: 'The game knows whose turn it is,', reason: 'because there is one turn for all.' },
  { move: 'Break', claim: 'Two dice change only', reason: 'the class that gives the number.' },
  {
    move: 'Explain',
    claim: 'One map for snakes and ladders, because both only move you. The cost is',
    reason: 'that a snake with a rule of its own needs a class later.',
  },
];

const bothGo = upset('ravi', 'It’s my turn!', async (s) => {
  s.move('p1', 1.44, 0);
  s.move('p2', 1.44, 0);
  s.say('asha', 'My turn!');
  await s.wait(1000);
});

const design: Design = {
  title: 'Who keeps what?',
  lead: 'Five facts of the game. One card is a slot: anything that can give a number fits in.',
  cards: CARDS,
  facts: [
    put(
      'turn',
      'whose turn',
      'Game',
      'Two children both say “my turn”. How many answers may there be?',
      {
        Player: fail(
          0,
          'Two children both moved.',
          'Each one had their own “is it my turn?”, and two of them said yes.',
          bothGo,
        ),
        Board: fail(
          2,
          'A new board, and the turn is gone.',
          'The turn was drawn with the squares. It is about the game, not about the picture.',
          upset('ravi', 'Who was next?'),
        ),
        Dice: fail(
          1,
          'Two dice, two turns.',
          'The turn was kept by the die. Now there are two of them.',
          upset('asha', 'Which one says it?', see('die2')),
        ),
      },
      small(
        'Three children play. Who keeps “it is Asha’s turn”?',
        ['The game', 'one note for all', 'One turn, one note.'],
        ['Each child', 'three notes', 'Two of them can say yes at the same time.'],
      ),
    ),
    put(
      'square',
      'square you stand on',
      'Player',
      'Six children play. How many squares do you have to remember?',
      {
        Game: fail(
          0,
          'All children stand on one square.',
          'The game had room for one number, and six children need six.',
          upset('meena', 'I was further!'),
        ),
        Board: fail(
          0,
          'All children stand on one square.',
          'The board had room for one number, and six children need six.',
          upset('meena', 'I was further!'),
        ),
        Dice: fail(0, 'Nobody knows where they are.', 'A die knows only a number from one to six.', upset('meena', 'Where am I?')), // prettier-ignore
      },
      small(
        'Asha is on 12, Ravi is on 30.',
        ['On each player', 'two numbers', 'One child, one square.'],
        ['On the board', 'one number', 'Is it 12 or 30?'],
      ),
    ),
    put(
      'jumps',
      'where a jump leads',
      'Board',
      'You buy a new board with other snakes. What should change with it?',
      {
        Game: fail(
          2,
          'A new board, and the game was opened.',
          'The snakes were written into the rules of the game. They belong to the board that they are drawn on.',
          upset('ravi', 'This snake isn’t there'),
        ),
        Player: fail(
          2,
          'Ravi slides, Asha doesn’t.',
          'Each child had their own list of snakes, and one list was old.',
          upset('ravi', 'Why only me?'),
        ),
        Dice: fail(2, 'The die knows snakes now.', 'It should give a number, and nothing else.', upset('ravi', 'Odd die')), // prettier-ignore
      },
      small(
        'A new board has a snake from 40 to 3.',
        ['The board knows it', '', 'New board, new snakes. Nothing else changes.'],
        ['Each child knows it', '', 'Six children learn it, and one forgets.'],
      ),
    ),
    put(
      'last',
      'number of the last square',
      'Board',
      'A small board has 36 squares, a big one 100. Whose number is that?',
      {
        Game: fail(
          2,
          'Asha won on square 36 of 100.',
          'The new board is bigger, and the game still had the old end.',
          upset('ravi', 'It goes on!'),
        ),
        Player: fail(
          0,
          'Six children, six ends.',
          'It is the same number for everybody, so one copy is enough.',
          upset('meena', 'Did I win?'),
        ),
        Dice: fail(2, 'The die says when you win.', 'It should give a number, and nothing else.', upset('ravi', 'Odd die')), // prettier-ignore
      },
      small(
        'Which number changes when you open a bigger board?',
        ['The last square', 'it is on the board', 'Yes. The players and the die stay.'],
        ['The children', '', 'The same three play on.'],
      ),
    ),
    put(
      'throw',
      'how you get a number',
      'Dice',
      'Tomorrow they want two dice. Which class may be opened for that?',
      {
        Player: fail(
          1,
          'Two dice, and Player was opened.',
          'The throwing was written inside each player.',
          upset('asha', 'Only the dice are new', see('die2')),
        ),
        Game: fail(
          1,
          'Two dice, and Game was opened.',
          'The throwing was written into the rules. And how do you test a game that throws by luck?',
          upset('asha', 'Only the dice are new', see('die2')),
        ),
        Board: fail(
          1,
          'Two dice, and Board was opened.',
          'The board only knows squares.',
          upset('asha', 'Only the dice are new', see('die2')),
        ),
      },
      small(
        'One die today, two tomorrow. For a test you want a die that always gives 3.',
        ['A slot', 'all three fit in', 'The game asks for a number and doesn’t care how it comes.'],
        ['Code inside Game', 'open it each time', 'Three changes in a class that worked.'],
      ),
    ),
  ],
  waves: [
    {
      name: 'Six children play',
      play: glad('meena', 'My turn, then yours', (s) => s.move('p3', 0.72, 0)),
    },
    { name: 'They want two dice', play: glad('asha', 'Nine!', see('die2')) },
    { name: 'A new board, with other snakes', play: glad('ravi', 'New board, same game') },
  ],
  passed:
    'Three dice classes now fit one slot: one die, two dice, and a die for tests that always gives the same number.',
  others: [
    {
      name: 'Also right: a Jump class with from and to',
      text: 'It is good when a jump gets a name or a picture. The cost: one class more for two numbers.',
    },
  ],
  say: SAY,
  again: {
    title: 'A square where you wait',
    lead: 'New rule: on square 20 you miss one turn. Is that a jump too?',
    cards: CARDS.slice(1, 3),
    facts: [
      put('where', 'squares where you wait', 'Board', 'It is drawn on the board, like a snake.', {
        Player: fail(2, 'On the new board, Asha waits on the wrong square.', 'Each child had an old list.', upset('asha', 'Not here!')), // prettier-ignore
      }),
      put('left', 'turns you still have to wait', 'Player', 'Asha waits. Does Ravi wait too?', {
        Board: fail(0, 'Everybody waits.', 'Only Asha stood on 20. The number was on the board, for all.', upset('ravi', 'Why me?')), // prettier-ignore
      }),
      put('stand', 'square you stand on', 'Player', 'Six children, how many squares?', {
        Board: fail(0, 'All stand on one square.', 'One number for six children.', upset('meena', 'Where am I?')), // prettier-ignore
      }),
    ],
    waves: [
      { name: 'Asha waits, the others play', play: glad('ravi', 'My turn again') },
      { name: 'Asha’s wait is over', play: glad('asha', 'I’m back') },
      { name: 'A new board', play: glad('ravi', 'Other squares, same rules') },
    ],
    passed:
      'It is not a jump. A jump changes the square, waiting changes the player. Both happen on a square, but they aren’t one rule. So they stay apart.',
    say: SAY,
  },
};

export const snakeAndLadder: Level = {
  id: '2.1',
  title: 'Snake and ladder',
  place: 'board',
  minutes: 25,
  fresh: 'A Map, and DRY: write each rule once',
  steps: [
    {
      type: 'read',
      title: '“Two children both moved!”',
      text: [
        'Stage 2 is whole problems, as an interviewer gives them. This is the friendliest of them.',
        'The code almost works. But the children argue, and nobody can say whose turn it is.',
      ],
      setup: bothGo,
      next: 'Look at the game',
    },
    {
      type: 'ask',
      move: 'Ask',
      title: 'Two questions first',
      lead: 'Which answers change your classes or your rules?',
      pick: 2,
      questions: [
        { ask: 'One die or two?', answer: 'One. Maybe two next week.', useful: true, play: see('die2') },
        { ask: 'Must they land exactly on the last square?', answer: 'Yes, or they stay where they are.', useful: true }, // prettier-ignore
        { ask: 'What colour are the snakes?', answer: 'One is red.', useful: false },
      ],
    },
    {
      type: 'follow',
      move: 'Follow',
      stops: [
        {
          title: 'Asha throws a three',
          question: 'What must change first?',
          options: [
            { label: 'her square', right: true },
            { label: 'everybody’s square', says: 'Only Asha threw.' },
            { label: 'the board', says: 'The board stays as it is, all game long.' },
          ],
          play: (s) => s.move('p1', 0.72, -0.0),
        },
        {
          title: 'There is a ladder',
          question: 'What do we look up?',
          options: [
            { label: 'where this square leads', right: true },
            {
              label: 'if it is a snake or a ladder',
              says: 'Does it matter? Both only take you to another square.',
            },
            { label: 'who climbed it before', says: 'A ladder doesn’t remember.' },
          ],
          play: async (s) => {
            s.move('p1', 0.72, -2.88);
            await s.wait(700);
          },
        },
        {
          title: 'Her turn is over',
          question: 'What must the game know now?',
          options: [
            { label: 'who is next', right: true },
            { label: 'who was first', says: 'Nobody needs that any more.' },
            { label: 'how long she took', says: 'There is no clock in this game.' },
          ],
        },
      ],
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'pick',
      title: 'One new rule: each jump costs a coin',
      lead: 'The old board has two methods. You add the rule to `slide()`. The next child climbs a ladder. What happens?',
      code: 'void slide(Piece p) {\n  Integer to = snakes.get(p.square);\n  if (to != null) { p.square = to; p.coins--; }\n}\nvoid climb(Piece p) {\n  Integer to = ladders.get(p.square);\n  if (to != null) { p.square = to; }\n}',
      options: [
        {
          label: 'The child pays nothing',
          right: true,
          says: 'Right. The rule lives in two places, and only one of them was changed.',
          play: upset('ravi', 'I paid, and she didn’t!', see('coin')),
        },
        { label: 'The child pays one coin', says: 'Look at `climb()`. Is there a `p.coins--` in it?' },
        { label: 'It doesn’t run', says: 'It runs. That is the bad part: no error tells you.' },
      ],
    },
    {
      type: 'read',
      title: 'DRY: don’t repeat yourself',
      text: [
        'Each rule is written **once**. Then it can’t be changed by half.',
        'Snakes and ladders do the same thing: from one square to another. So one map is enough: 97 leads to 12, 4 leads to 25.',
        'Not everything that looks alike is one rule. In the gym, two lists were both printed, but for different reasons. They stayed apart.',
      ],
    },
    {
      type: 'read',
      title: 'New Java: the Map',
      text: [
        'A **Map** finds one thing by another. `Map<Integer, Integer>` finds a square by a square. In the pointed brackets, Java writes `Integer` and not `int`.',
        '`jumps.getOrDefault(to, to)` means: where does `to` lead? If it isn’t in the map, take `to` itself.',
        'In TypeScript that is `jumps.get(to) ?? to`.',
      ],
    },
    {
      type: 'code',
      title: 'Move a player',
      lead: 'Too far means: stay. Otherwise jump, if there is a jump.',
      code: 'class Board {\n  private final int last;\n  private final Map<Integer, Integer> jumps;\n\n  int move(int from, int steps) {\n    int to = from + steps;\n    if (to > last) return [[0]];\n    return [[1]];\n  }\n}',
      gaps: [
        {
          options: [
            { code: 'from', right: true, says: '' },
            { code: 'last', says: 'Then anybody wins with a big throw. They must land exactly.' },
            { code: 'to', says: 'That square isn’t on the board.' },
          ],
          means: 'Too far, so you stay where you were.',
        },
        {
          options: [
            {
              code: 'jumps.get(to)',
              says: 'Most squares have no jump. Then you get nothing at all, and Java stops.',
            },
            { code: 'jumps.getOrDefault(to, to)', right: true, says: '' },
            { code: 'to', says: 'Then no snake bites.' },
          ],
          means: 'One lookup for snakes and ladders.',
        },
      ],
      done: 'A ladder that ends on a snake’s head? We allow one jump for each throw. Say that aloud, it is an assumption.',
    },
    {
      type: 'write',
      title: 'The next child',
      lead: '`turn` is a number: 0, 1, 2 and so on. After the last child comes the first again. `%` gives what is left after dividing: `6 % 6` is 0.',
      before: 'if (board.isEnd(p.square)) return p;',
      after: '',
      indent: '',
      accept: [/^turn=\(turn\+1\)%players\.size\(\);$/, /^turn=\(1\+turn\)%players\.size\(\);$/],
      slips: [
        { test: /^turn(\+\+|\+=1|=turn\+1);?$/, says: 'After the last child there is nobody. Go back to 0.' },
        { test: /^turn=turn\+1%/, says: 'Java does `%` before `+`. Put brackets round `turn + 1`.' },
        { test: /%6/, says: 'Today they are six. Ask the list: `players.size()`.' },
        {
          test: /%players\.(size|length)\)?;?$/,
          says: 'It is a method, so it needs brackets: `players.size()`.',
        },
        { test: /size\(\)$/, says: 'Nearly. Java wants a `;` at the end.' },
      ],
      hint: 'One more than now, and then what is left after dividing by the number of players.',
      answer: 'turn = (turn + 1) % players.size();',
      means: 'With six children: 0, 1, 2, 3, 4, 5, and then 0 again.',
      play: glad('meena', 'And round again'),
    },
    { type: 'say', move: 'Explain', title: 'The whole answer, aloud', lines: SAY },
    {
      type: 'pick',
      title: 'Somewhere else: is it DRY?',
      lead: 'A shop checks “at least 18” for a sale, and a gym checks “at least 18” for a card. Somebody wants to join both checks in one method.',
      options: [
        {
          label: 'Leave them apart',
          right: true,
          says: 'Two rules that look alike today. Tomorrow the gym says 16, and the shop must not change.',
        },
        {
          label: 'Join them, the number is the same',
          says: 'The number is the same, the reason isn’t. When one changes, the other breaks.',
        },
      ],
    },
  ],
  twin: {
    title: 'Ludo: a six gives another turn',
    lead: 'Each child has one piece. Whoever throws a six plays again.',
    facts: [
      decide(
        'six',
        'After a six, what happens to the turn?',
        [
          ['stay', 'The game doesn’t move it on'],
          ['player', 'Each player has a “play again” of their own'],
          ['jump', 'A six is one more jump on the board'],
        ],
        'stay',
        'One turn for all. What does the game do with it after a six?',
        {
          player: fail(
            0,
            'Two children play at once.',
            'Asha had her “again”, and the game had moved on to Ravi.',
            bothGo,
          ),
          jump: fail(0, 'She moved, and then it was Ravi’s turn.', 'A jump changes the square. A six changes whose turn it is.', upset('asha', 'But I had a six!')), // prettier-ignore
        },
        small(
          'Asha throws a six. Who throws next?',
          ['Asha', 'the turn stays', 'So the game just leaves the number as it is.'],
          ['Ravi', 'the turn moves on', 'Then the six was worth nothing.'],
        ),
      ),
      decide(
        'three',
        'Three sixes in a row, and the turn is lost. Who counts them?',
        [
          ['game', 'Game, and it starts again with each new turn'],
          ['dice', 'Dice'],
          ['each', 'Each player, for the whole game'],
        ],
        'game',
        'When does the count go back to zero?',
        {
          dice: fail(1, 'Ravi’s first six was the third.', 'The die had counted the sixes of Asha too.', upset('ravi', 'I threw one!')), // prettier-ignore
          each: fail(1, 'She lost her turn for sixes from long ago.', 'The count went on for the whole game. It belongs to one turn.', upset('asha', 'That was ages ago')), // prettier-ignore
        },
        small(
          'Asha has two sixes, and her turn ends. Ravi throws a six.',
          ['His count is 1', 'it began again', 'A new turn, a new count.'],
          ['His count is 3', 'the die went on', 'Two of them were hers.'],
        ),
      ),
      decide(
        'dice',
        'They want to test “three sixes”. How?',
        [
          ['fixed', 'A Dice class that always gives six'],
          ['luck', 'Play until it happens'],
          ['if', 'An “if test” inside Game'],
        ],
        'fixed',
        'The die is a slot. What could you put in for a test?',
        {
          luck: fail(
            2,
            'The test takes all day.',
            'On average it comes once in 216 tries.',
            upset('meena', 'Still no six'),
          ),
          if: fail(2, 'The game cheats for real.', 'Code for tests was left in the game that people play.', upset('ravi', 'Six again?')), // prettier-ignore
        },
        small(
          'You want a six, every time, only in the test.',
          ['Put another die in the slot', '', 'The game doesn’t notice.'],
          ['Change the game', '', 'And who changes it back?'],
        ),
      ),
    ],
    waves: [
      { name: 'Asha throws a six', play: glad('asha', 'Six! Me again') },
      { name: 'Two sixes, then the next child', play: glad('ravi', 'I start from zero') },
      { name: 'You test it', play: glad('meena', 'Six, six, six, out') },
    ],
    passed:
      'A six is not a jump. The game simply doesn’t move the turn on. And the slot for the die pays off in the tests.',
    say: SAY,
  },
};
