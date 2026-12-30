import crossesFile from '../../java/hall/code/crosses.java?raw';
import crossesLate from '../../java/hall/code/crosses-late.java?raw';
import editorFile from '../../java/hall/code/editor.java?raw';
import editorLate from '../../java/hall/code/editor-late.java?raw';
import keysFile from '../../java/hall/code/keys.java?raw';
import keysLate from '../../java/hall/code/keys-late.java?raw';
import quizFile from '../../java/hall/code/quiz.java?raw';
import quizLate from '../../java/hall/code/quiz-late.java?raw';
import remindersFile from '../../java/hall/code/reminders.java?raw';
import remindersLate from '../../java/hall/code/reminders-late.java?raw';
import rentalFile from '../../java/hall/code/rental.java?raw';
import rentalLate from '../../java/hall/code/rental-late.java?raw';
import tail from '../../java/hall/code/tail.java?raw';
import crosses from '../../java/hall/crosses.java?raw';
import editor from '../../java/hall/editor.java?raw';
import keys from '../../java/hall/keys.java?raw';
import quiz from '../../java/hall/quiz.java?raw';
import reminders from '../../java/hall/reminders.java?raw';
import rental from '../../java/hall/rental.java?raw';
import type { CodeQuestion } from './types';

const task = (file: string, word: string) => ({ file: file + tail, word });

/** The room where you write code that runs. */
export const CODE: CodeQuestion[] = [
  {
    room: 'code',
    id: 'crosses',
    title: 'Noughts and crosses, any size',
    ask: 'Write noughts and crosses, for a board of any size.',
    facts: [
      ['How many in a row win?', 'The full line, whatever the size.', 'So you can count for each line.'],
      ['How many players?', 'Two.'],
      [
        'How large can the board be?',
        'Very large.',
        'So looking at the whole board after each move is too slow.',
      ],
      ['What if a square is taken?', 'Say no. It’s still the same player’s turn.', 'So check first, change afterwards.'], // prettier-ignore
      ['Is there an undo?', 'No.', 'So you leave it out.'],
      ['Do you want a picture of it?', 'No, only the rules.'],
    ],
    first: task(crossesFile, 'DIAGONAL'),
    late: task(crossesLate, 'TRIANGLE'),
    change: {
      ask: 'The late change: three players on one board.',
      points: ['The players are a list, and the turn walks through it', 'Counts are kept for each player', 'The check for a win doesn’t change'], // prettier-ignore
      good: 'The players become a list, and whose turn it is follows from the number of moves. My counts have the player in their name already, so the check for a win stays as it is.',
    },
    push: {
      ask: 'The board is 10,000 by 10,000. How long does one move take?',
      points: ['The same time as on a small board', 'Because you count for each row, column and diagonal', 'You say what that costs in memory'], // prettier-ignore
      good: 'The same as on a small one. Each move adds one to its row, its column, and maybe two diagonals. If one of them reaches the size, that player has won. The cost is one number for each line and player.',
    },
    deeper: [
      ['Undo one move.', 'Keep the moves in a list, and lower the same four counts.'],
      ['Play against the computer.', 'A slot, Player, with `choose(grid)`. One asks a person, one thinks.'],
      [
        'Four in a row on a big board.',
        'Counts for whole lines don’t work any more. Look only from the last square, in four directions.',
      ],
    ],
    parts: [
      ['Grid', 'the squares, one count for each line and player, and the number of moves'],
      ['The trap', 'reading the whole board after each move. Two players written into the code'],
    ],
    say: {
      Ask: 'Any size, so how large? What wins, a full line?',
      Follow: 'X plays, the counts go up, somebody wins or the next one plays.',
      Place: 'The counts belong to the lines, not to the squares.',
      Break: 'A taken square must change nothing, not even the turn.',
      Explain:
        'I count for each line, so a move takes the same time on any board. The cost is a little memory.',
    },
    java: crosses,
  },
  {
    room: 'code',
    id: 'editor',
    title: 'Text editor with undo',
    ask: 'Write the heart of a text editor: insert, delete, undo.',
    facts: [
      ['Which edits are there?', 'Insert and delete.', 'Both are: some text goes, some text comes.'],
      ['How many steps back?', 'All of them.', 'So each step must be small.'],
      ['Is there a redo?', 'Not now.'],
      ['Who knows where the cursor is?', 'The screen. You get the place.'],
      ['How long are the texts?', 'Sometimes a hundred pages.', 'So no copy of the text for each step.'],
      ['Do several people write at once?', 'No, one.', 'So no locks.'],
    ],
    first: task(editorFile, 'BACKSPACE'),
    late: task(editorLate, 'FORWARD'),
    change: {
      ask: 'The late change: redo.',
      points: ['A second pile. Undo moves an edit over to it', 'A new edit empties it', 'Redo is the same edit, forwards'], // prettier-ignore
      good: 'I add a second pile. Undo takes an edit from the first and puts it on the second. Redo goes the other way. A new edit empties the second pile, because that future is over.',
    },
    push: {
      ask: 'Why don’t you save the whole text before each edit? It would be so simple.',
      points: ['A sum: text size times the number of steps', 'You save only what went and what came', 'For a short text a copy would be fine'], // prettier-ignore
      good: 'A hundred pages are about 200 KB. A thousand edits would be 200 MB. I save the place, what went and what came, so an edit of one letter costs a few bytes. For a chat message, copies would be fine and simpler.',
    },
    deeper: [
      ['Undo a whole word, not a letter.', 'Join edits that follow each other without a pause.'],
      [
        'A book of 5 MB.',
        'For each letter in the middle, half of the text moves. Keep a list of pieces instead.',
      ],
      ['Undo after saving?', 'Undo stays. Only “is it saved?” is compared with the place on the pile.'],
    ],
    parts: [
      ['Editor', 'the text, and a pile of edits'],
      ['Edit', 'where, what went, what came'],
      ['The trap', 'copying the whole text for each step. Undo that must guess what was there'],
    ],
    say: {
      Ask: 'Which edits? How many steps back? How long is a text?',
      Follow: 'Insert “abc”, delete one letter, undo, and it’s there again.',
      Place: 'An edit knows its own way back, because it keeps what went and what came.',
      Break: 'Undo with nothing to undo. And a new edit after an undo.',
      Explain: 'Insert and delete are one thing, so there is one kind of edit. It’s the Command pattern. The cost is some bytes for each step.', // prettier-ignore
    },
    java: editor,
  },
  {
    room: 'code',
    id: 'keys',
    title: 'Key store with end times',
    ask: 'Write a store for keys and values. Some keys end by themselves.',
    facts: [
      ['Does each key have an end?', 'Some do, some live for ever.'],
      [
        'What if a key is written again?',
        'The new value counts, and the new end.',
        'So the old end must go.',
      ],
      ['Where does the time come from?', 'You get it as a number.', 'So tests don’t have to wait.'],
      ['Do many threads use it?', 'One, for now.'],
      ['Who cleans up keys that nobody reads?', 'You tell me.', 'So the ends must be kept in order.'],
      ['How many keys?', 'A million.', 'So nothing may walk over all of them.'],
    ],
    first: task(keysFile, 'CLOAKROOM'),
    late: task(keysLate, 'HEADCOUNT'),
    change: {
      ask: 'The late change: how many keys are alive right now?',
      points: ['First take out what has ended', 'Then the size of the map is the answer', 'No walk over all keys'], // prettier-ignore
      good: 'My ends are sorted, so I take out the ones that are over, oldest first, and stop at the first live one. Then the size of the map is the answer. Nobody walks over a million keys.',
    },
    push: {
      ask: 'A key is written, ends, and nobody ever reads it. Who throws it away?',
      points: ['Not a read of that key, because none comes', 'Every call takes out what has ended', 'The ends are sorted, so it looks only at the first'], // prettier-ignore
      good: 'If only a read removed it, it would stay for ever. So each call first takes out what has ended. The ends are in a sorted set, so I look at the first one and stop when it’s still alive. Two with the same end differ by their key, or one would get lost.',
    },
    deeper: [
      ['Limit it to a thousand keys.', 'Add the chain of 3.4, and drop the one used longest ago.'],
      [
        'A hundred threads.',
        'One lock is simple. If it is too slow: sixteen stores, and the hash of the key chooses one.',
      ],
      [
        'It restarts.',
        'Write each change to a file first, and read it at the start. Keys that ended meanwhile are left out.',
      ],
    ],
    parts: [
      ['KeyStore', 'a map from key to value and end, and the ends in sorted order'],
      ['The trap', 'keys that nobody reads. An old end that kills a key written again'],
    ],
    say: {
      Ask: 'Does each key end? What if it’s written again? Who gives me the time?',
      Follow: 'Put with a life of 100, get at 99, get at 100.',
      Place: 'The end belongs to the value, and a second time into a sorted set.',
      Break: 'A key gets a longer life. Its old end must go, or it dies too early.',
      Explain: 'Time comes in as a value, so my tests don’t have to wait. The cost is that each caller must give it.', // prettier-ignore
    },
    java: keys,
  },
  {
    room: 'code',
    id: 'reminders',
    title: 'To-do list with reminders',
    ask: 'Write a to-do list that reminds you.',
    facts: [
      ['Can two ring in the same minute?', 'Of course, both.', 'So a map from time to one reminder loses one.'], // prettier-ignore
      ['In which order?', 'By time.', 'So the next one must be quick to find.'],
      ['Can I take one out?', 'Yes, when it’s done.', 'So each needs a number.'],
      ['Do some repeat?', 'Not now.'],
      ['How exact must it be?', 'Somebody calls you each minute.', 'So you only say what is due.'],
      ['Must it survive a restart?', 'Not now.', 'So you leave it out, and say so.'],
    ],
    first: task(remindersFile, 'DOORBELL'),
    late: task(remindersLate, 'MONDAYS'),
    change: {
      ask: 'The late change: some repeat, each week or each month.',
      points: ['When it rings, its next one goes in', 'Counted from the plan, not from now', 'You say what happens after three weeks without power'], // prettier-ignore
      good: 'When a reminder comes out and it repeats, I put the next one in. Its time is counted from the first one, not from now, or a late Monday becomes a Tuesday for ever. If the phone was off for three weeks, I ring once. I’d ask you if that’s right.',
    },
    push: {
      ask: '“Every month on the 31st.” What does yours do in February?',
      points: ['It rings on the last day of February', 'In March it’s the 31st again', 'Because you count from the first one, not from the last'], // prettier-ignore
      good: 'In February it rings on the 28th. If I counted the next one from there, it would be the 28th for ever. I count from the first one: plus one month, plus two months. So March is the 31st again.',
    },
    deeper: [
      [
        'Remind me ten minutes later.',
        'Take it out, put it in with a new time. The repeats go on from their own first day.',
      ],
      ['She flies to another country.', 'Nine o’clock there, or the same moment? For a pill maybe one, for a call the other. So the item must know which.'], // prettier-ignore
      ['A million users.', 'One queue in memory won’t do. A table with the next time and an index on it, and workers that take what is due with a lease, as in 6.13.'], // prettier-ignore
    ],
    parts: [
      ['Reminders', 'a line that always gives the earliest one first'],
      ['Item', 'its number, its text, the first time, how often it repeats'],
      ['The trap', 'two in the same minute. The next time counted from “now”'],
    ],
    say: {
      Ask: 'Two in the same minute? Can one be taken out? Do they repeat?',
      Follow: 'Add one for nine, ask at eight, ask at nine.',
      Place: 'A priority queue, because I only ever need the earliest.',
      Break: 'Two at nine o’clock. And the phone was off for three weeks.',
      Explain:
        'I count from the first time, because then nothing slips. The cost is a small sum for each repeat.',
    },
    java: reminders,
  },
  {
    room: 'code',
    id: 'rental',
    title: 'Car rental',
    ask: 'Write the booking of a rental car.',
    facts: [
      ['Does she choose a car, or a class of cars?', 'This one car.'],
      ['Can it go out on the day it came back?', 'Yes.', 'So dates may touch.'],
      ['How is it paid?', 'By the day. Something else may come.', 'So the price could be a slot.'],
      ['What if it comes back late?', 'A day late is a day more.', 'So the real day counts at the end.'],
      ['Can she cancel?', 'Yes.'],
      ['Are there two branches?', 'No, one.', 'So you leave them out.'],
    ],
    first: task(rentalFile, 'KEYRING'),
    late: task(rentalLate, 'ODOMETER'),
    change: {
      ask: 'The late change: by day or by kilometre. Whoever has booked keeps the old rule.',
      points: ['The price is a rule, one class for each', 'The rule is saved with the booking', 'The sum is made when the car comes back'], // prettier-ignore
      good: 'The price becomes a slot with two rules. The kilometres are known only at the end, so I can’t save a sum on the day of booking. I save the rule with the trip, and make the sum when the car is back.',
    },
    push: {
      ask: 'How do you know that two trips clash? Which cases do you test?',
      points: ['Each starts before the other ends', 'You name: before, after, inside, around', 'And touching, which is allowed'], // prettier-ignore
      good: 'Two trips clash when each starts before the other ends. One line. I test before, after, inside, around, across one end, and touching. Touching is the one that shows if I wrote “before” or “before or on”.',
    },
    deeper: [
      [
        'Any small car, not this one.',
        'Book a class of cars, and give the number on the day, as in the hotel.',
      ],
      [
        'It comes back broken.',
        'The car has steps: ready, out, in repair. Later bookings are looked at again.',
      ],
      [
        'Find all free cars from the 5th to the 9th.',
        'Ask each car. For thousands, one count for each class and day.',
      ],
    ],
    parts: [
      ['RentalCar', 'its trips, each with the rule of its booking day'],
      ['Trip', 'from, and the day it comes back. It answers: do we clash?'],
      ['RentPrice', 'an interface: by day, by kilometre'],
      ['The trap', 'dates that touch. A price made at the end with today’s rule'],
    ],
    say: {
      Ask: 'May dates touch? What if it’s late? May the price change?',
      Follow: 'Book from the 3rd to the 5th, bring it back, pay for two days.',
      Place: 'The trips belong to the car, because it is asked “are you free?”',
      Break: 'Two people want this car, so looking and taking are one step.',
      Explain: 'The rule is saved with the booking, because a promise stays a promise. The cost is that I know the sum only at the end.', // prettier-ignore
    },
    java: rental,
  },
  {
    room: 'code',
    id: 'quiz',
    title: 'Quiz app',
    ask: 'Write a quiz: questions, answers, points.',
    facts: [
      ['How many answers are right?', 'One.'],
      ['Can an answer be changed?', 'Until the end.', 'So don’t add points on each tap.'],
      ['Are there half points?', 'No.'],
      ['Is there a clock?', 'Ten minutes.', 'So an answer comes with its time.'],
      ['Who sees the right answers, and when?', 'Everybody, afterwards.'],
      ['Do they play against each other?', 'No, each alone.', 'So you leave out rooms and rankings.'],
    ],
    first: task(quizFile, 'NOTEBOOK'),
    late: task(quizLate, 'PAIRWISE'),
    change: {
      ask: 'The late change: some questions have two right answers.',
      points: ['A question has a set of right answers', 'One right answer is the small case of that', 'Only the question changes, not the counting'], // prettier-ignore
      good: 'The right answer becomes a set, and one answer is a set with one thing in it. The question compares two sets. The counting doesn’t change: it still asks each question “is this right?”',
    },
    push: {
      ask: 'She taps A, then B, then A again. How many points?',
      points: ['Points are not added on each tap', 'You keep the last answer to each question', 'The score is worked out at the end'], // prettier-ignore
      good: 'One, if A is right. I keep one answer for each question, the last one. The points are worked out at the end. Points can be worked out again from the answers, and never the other way round.',
    },
    deeper: [
      [
        'Wrong answers cost a point.',
        'The score is a slot. The answers are saved, so old quizzes can be counted again.',
      ],
      ['The net dies at the last question.', 'Answers are saved on the phone first, with a number for each. The server ignores a number that it has.'], // prettier-ignore
      [
        'Somebody answers 40 questions in ten seconds.',
        'Save the time of each answer. The game doesn’t judge. It marks it for a person.',
      ],
    ],
    parts: [
      ['Question', 'its text and the right answers. It says if an answer is right'],
      ['Attempt', 'one for each player and quiz: the last answer to each question, and the end'],
      ['The trap', 'adding a point on each tap'],
    ],
    say: {
      Ask: 'Can an answer be changed? Is there a clock?',
      Follow: 'Open, answer three questions, change one, finish, see the points.',
      Place: 'What is right belongs to the question. What she said belongs to her attempt.',
      Break: 'She changes a right answer into a wrong one. No old point may stay.',
      Explain: 'I save answers and not points, because points can be worked out again. The cost is a small sum at the end.', // prettier-ignore
    },
    java: quiz,
  },
];
