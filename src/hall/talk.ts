import cash from '../../java/hall/cash.java?raw';
import chess from '../../java/hall/chess.java?raw';
import coupons from '../../java/hall/coupons.java?raw';
import folders from '../../java/hall/folders.java?raw';
import hotel from '../../java/hall/hotel.java?raw';
import lights from '../../java/hall/lights.java?raw';
import logging from '../../java/hall/logging.java?raw';
import rooms from '../../java/hall/rooms.java?raw';
import type { TalkQuestion } from './types';

/** The room where you talk about classes. */
export const TALK: TalkQuestion[] = [
  {
    room: 'talk',
    id: 'hotel',
    title: 'Hotel rooms',
    ask: 'Design the booking of rooms for a hotel.',
    facts: [
      ['Does a guest book a kind of room, or room 214?', 'A kind. The number comes on the day.', 'So you count rooms of a kind, for each night.'], // prettier-ignore
      ['Can the price differ from night to night?', 'Yes. Saturday costs more.', 'So a price belongs to a night, not to the stay.'], // prettier-ignore
      ['Is it one hotel?', 'Yes, one.'],
      ['How long may somebody stay?', 'Thirty nights at most.'],
      ['Can a guest cancel?', 'Free until the day before.', 'So every night must be given back.'],
      ['Do they pay in the app?', 'No, at the desk.', 'So you leave out payment, and you say so.'],
    ],
    attacks: [
      {
        ask: 'Two families want the last deluxe room. One stays Friday to Sunday, the other Saturday to Monday. Who says no?',
        options: [
          { label: 'A class for each kind of room counts the rooms sold for each night. Its `book` checks every night, then takes them' }, // prettier-ignore
          { label: 'Each booking has a real room with from and to, and one owner compares the dates' },
          { label: 'Each room has a fact “is it free?”', breaks: 'Free when? On Tuesday she booked for Saturday, and the room is “taken” since Tuesday.' }, // prettier-ignore
          { label: 'The booking looks for itself if there is room', breaks: 'One booking doesn’t know the others. Two families stand in front of one door.' }, // prettier-ignore
        ],
      },
      {
        ask: 'The shower breaks, and a guest moves from 214 to 307 in the middle of the stay. What changes?',
        options: [
          { label: 'A stay links the booking to a room for some days. One stay ends, another begins' },
          { label: 'The booking has the room number, and I write the new one over it', breaks: 'On Monday the desk asks who broke the shower in 214. Nobody was ever there.' }, // prettier-ignore
          { label: 'I cancel the booking and make a new one', breaks: 'She gets today’s price, and her first two nights are gone from the bill.' }, // prettier-ignore
        ],
      },
      {
        ask: 'One guest leaves on the 5th, another arrives on the 5th. May both have the same room?',
        options: [
          { label: '“To” is the day of leaving, so it is no night' },
          { label: 'I list the nights one by one: the 3rd and the 4th' },
          { label: 'I compare the days, and the 5th is in both', breaks: 'The room stands empty every night after somebody leaves.' }, // prettier-ignore
        ],
      },
    ],
    change: {
      ask: 'New wish: a guest may move to another room during the stay.',
      points: ['Something links the booking to a room for some days', 'Moving ends one and begins another', 'The booking and its price don’t change'], // prettier-ignore
      good: 'I add a Stay: this booking, this room, from, to. Moving ends one stay and starts the next. The booking says what was promised, and it stays as it is.',
    },
    push: {
      ask: 'Do you save one price for the stay, or one for each night?',
      points: ['One for each night, saved on the day of booking', 'The total is worked out from them', 'An offer is a rule that looks at all nights'], // prettier-ignore
      good: 'One for each night, because Saturday costs more. I save them when she books, so a new price list doesn’t change her bill. The total is their sum. “Stay three, pay two” is a rule that gets all nights.',
    },
    deeper: [
      [
        'A guest wants a sea view.',
        'That is a fact of the kind of room. The search filters by it, and nothing else changes.',
      ],
      ['We sell more rooms than we have, on purpose.', 'Then the limit for a night is a rule, not the number of rooms. The desk needs a list of whom to move. That is the hotel’s choice, not mine.'], // prettier-ignore
      [
        'Two desks give out the last key.',
        'Giving a number is one step, owned by the room: from free to taken, once.',
      ],
    ],
    parts: [
      ['Room', 'its number and its kind. It gets a guest only at check-in'],
      ['Booking', 'who, which kind, and the nights with their prices'],
      ['Stay', 'this booking in this room, from, to'],
      ['RoomTypeStock', 'one for each kind: rooms sold for each night. It owns the yes'],
    ],
    say: {
      Ask: 'Do guests choose a room or a kind? A kind. May one leave and another arrive on the same day? Yes.',
      Follow: 'Search, book, check in, stay, pay.',
      Place: 'The price belongs to a night, because Saturday costs more. How many are left belongs to the kind of room.', // prettier-ignore
      Break:
        'Two people want the last deluxe room. So I count for each night, and check and save in one step.',
      Explain: 'I book a kind and give a number later, because then a broken room doesn’t break a booking. The cost is one more step at the desk.', // prettier-ignore
    },
    java: hotel,
  },
  {
    room: 'talk',
    id: 'cash',
    title: 'Cash machine',
    ask: 'Design a cash machine.',
    facts: [
      ['Does it only give money out?', 'Only out.', 'So you leave out paying in, and you say so.'],
      ['Does it work for many banks?', 'For one. Maybe more later.', 'So the bank stands behind an interface.'], // prettier-ignore
      ['Which notes does it have?', '100, 200 and 500.', 'So somebody has to choose the notes.'],
      ['Is there a limit for a day?', 'Later, yes.'],
      ['What happens after a wrong PIN?', 'Three tries, then it keeps the card.', 'So “card kept” is a step of its own.'], // prettier-ignore
      [
        'What if the power goes?',
        'You tell me.',
        'So something must be written down before the money moves.',
      ],
    ],
    attacks: [
      {
        ask: 'The bank says yes, and then the notes get stuck in the tray. What does your machine know now?',
        options: [
          {
            label:
              'A withdrawal has a number and a state. The machine tells the bank to undo it, with the same number',
          },
          {
            label: 'It shows an error and starts again',
            breaks: 'The account has ₹2,000 less, and the tray is empty.',
          },
          { label: 'It asks the bank for the money a second time', breaks: 'Now ₹4,000 are gone, and the tray is still stuck.' }, // prettier-ignore
        ],
      },
      {
        ask: 'She wants ₹600. Inside are one 500 and three 200. What happens?',
        options: [
          { label: 'The box knows how many notes it has, and tries again with one 500 less' },
          { label: 'Largest first: 500, and then …', breaks: '“Not possible”, it says, with three 200s in its belly.' }, // prettier-ignore
          { label: 'It gives 500 and says sorry', breaks: 'The bank took 600.' },
        ],
      },
      {
        ask: 'Somebody pulls the plug, right after the bank said yes.',
        options: [
          { label: 'The step was saved before the bank was asked. At the start the machine reads it' },
          { label: 'The step is saved when all is done', breaks: 'It starts again and knows nothing. The money is gone.' }, // prettier-ignore
          { label: 'I have some yes-or-no facts: card in, PIN right, paid', breaks: 'All of them are “no” after the start. Nobody can tell where it was.' }, // prettier-ignore
        ],
      },
    ],
    change: {
      ask: 'New wish: at most ₹20,000 a day for each person.',
      points: ['The bank keeps the limit', 'Because she may go to another machine', 'It is checked before any money moves'], // prettier-ignore
      good: 'The bank keeps it, not this machine, because she may walk to the next one. It’s one more reason for the bank to say no, and the machine only shows the reason.',
    },
    push: {
      ask: 'The tray jams after the money has left the account. Go through it slowly.',
      points: ['The withdrawal was saved as started, before the bank was asked', 'The bank gets an undo with the same number', 'It is repeated until the bank confirms'], // prettier-ignore
      good: 'I saved “started” before I asked the bank. The sensor says that no notes fell. So I send an undo with the same number, and keep trying until the bank confirms. Until then this machine serves nobody, and a person opens the tray and counts.',
    },
    deeper: [
      ['Which notes do you give for ₹1,700?', 'Largest first: three 500 and one 200. If a kind has run out and it doesn’t work, try with one note fewer of the largest.'], // prettier-ignore
      [
        'It has the money, but not in notes that fit.',
        'Say so before asking the bank, and offer the nearest amounts.',
      ],
      ['Power fails while it counts.', 'The note says “giving”. At the start it counts the tray, compares, and gives the rest back at the bank with the same number.'], // prettier-ignore
    ],
    parts: [
      ['CashMachine', 'which step it is in, and the one unfinished withdrawal'],
      ['CashBox', 'how many notes of each kind, and which ones to give'],
      ['Withdrawal', 'its number, the amount, the state'],
      ['BankLink', 'an interface: take, and undo'],
    ],
    say: {
      Ask: 'One machine, or the whole bank? And only taking money out?',
      Follow: 'Card, PIN, amount, the bank says yes, notes, card back.',
      Place:
        'What each button does depends on the step, so the machine has steps. The notes belong to the box.',
      Break: 'A jam after the bank said yes: the saved state shows it, and I undo with the same number.',
      Explain: 'I save before each step that can’t be undone, because power can fail anywhere. The cost is a slower machine.', // prettier-ignore
    },
    java: cash,
  },
  {
    room: 'talk',
    id: 'rooms',
    title: 'Meeting rooms',
    ask: 'Design a system to book meeting rooms.',
    facts: [
      ['Do people choose a room, or say how many seats they need?', 'Seats and a time.', 'So a search goes over many rooms.'], // prettier-ignore
      ['May one meeting end at eleven and the next start at eleven?', 'Of course.', 'So touching is no clash.'], // prettier-ignore
      ['Can a meeting repeat?', 'Every Monday, yes.', 'So there is a series with single meetings.'],
      ['Who may cancel?', 'Whoever booked it.', 'So a meeting has an owner.'],
      ['How many rooms are there?', 'Forty.', 'So asking each room is quick enough.'],
      ['Does it matter what is in the room?', 'Some need a screen.', 'So that is a fact of the room.'],
    ],
    attacks: [
      {
        ask: 'Two people take the last free room for ten o’clock, in the same second.',
        options: [
          { label: 'Each room has a calendar with all its meetings. Its `book` looks and saves in one step, behind one lock' }, // prettier-ignore
          { label: 'First I ask `isFree`, then I call `book`', breaks: 'Both asked, both heard “free”, both booked. Two groups stand at one door.' }, // prettier-ignore
          { label: 'The meeting checks if its room is free', breaks: 'A meeting knows only its own time. It can’t know the others.' }, // prettier-ignore
        ],
      },
      {
        ask: 'There is a meeting from ten to eleven. Somebody wants eleven to twelve.',
        options: [
          { label: 'A meeting has from and to. Two clash if each starts before the other ends' },
          { label: 'Each room has a list of free hours, and I cross them out', breaks: 'Then somebody books 10:15 to 10:45, and the list has no line for that.' }, // prettier-ignore
          { label: 'Two clash if they have an hour in common, and eleven is in both', breaks: 'The second one is refused, and the room is empty.' }, // prettier-ignore
        ],
      },
      {
        ask: 'One Monday of the series moves to Tuesday. What about the others?',
        options: [
          { label: 'A series has made single meetings, and each has its own time' },
          { label: 'There is one meeting with a rule: every Monday at ten', breaks: 'You change it, and all Mondays until June move with it.' }, // prettier-ignore
          {
            label: 'I end the series and start again',
            breaks: 'Twenty people get twenty mails, for one Monday.',
          },
        ],
      },
    ],
    change: {
      ask: 'New wish: every Monday until June.',
      points: ['A series makes the single meetings', 'The calendar of a room doesn’t change', 'If one Monday is taken, the person hears which one'], // prettier-ignore
      good: 'I add a series with a rule and an end. It makes single meetings, so the calendar doesn’t change at all. If one Monday is taken, I book the others and tell her which one failed. All or nothing would also be fine. I’d ask you.',
    },
    push: {
      ask: 'Two people book the last room. And now with two servers?',
      points: ['Looking and saving are one step', 'In one program: one lock for each room', 'With two servers: the database refuses an overlap'], // prettier-ignore
      good: 'In one program the calendar of the room locks itself while it looks and saves. A lock in memory doesn’t help with two servers. There the database must refuse two times that overlap. The second person hears no, and I show the next free room.',
    },
    deeper: [
      [
        'Find any room for six people at ten.',
        'Ask each room’s calendar. For thousands of rooms, keep an index by time. I would measure first.',
      ],
      ['Move the Monday series by one hour.', 'End the old series today, start a new one, and keep the past. If you move each one alone, the link is lost.'], // prettier-ignore
      ['There is an office in another time zone.', 'Save the moment, and the zone of the room. A weekly meeting is “ten o’clock there”, because in some countries the clock changes.'], // prettier-ignore
    ],
    parts: [
      ['Room', 'its name, its seats, what is in it'],
      ['Meeting', 'from, to, who owns it'],
      ['RoomCalendar', 'one for each room, sorted by start. It owns the yes'],
      ['WeeklySeries', 'a rule and a last day. It makes meetings'],
    ],
    say: {
      Ask: 'Can meetings touch, one ending at ten and one starting at ten? Yes.',
      Follow: 'Say seats and time, see free rooms, book, maybe cancel.',
      Place: 'Each room’s calendar refuses overlaps, because it has all the meetings of that room.',
      Break: 'Two bookings at once wait for one lock, and the second is refused.',
      Explain: 'A sorted map, because then I look at one neighbour only. The cost is a lock for each room.',
    },
    java: rooms,
  },
  {
    room: 'talk',
    id: 'chess',
    title: 'Chess',
    ask: 'Design a game of chess.',
    facts: [
      ['Two people at one board?', 'Yes.'],
      ['Will there be a computer player?', 'Not now.', 'So you leave it out, and say where it would fit.'],
      ['Is there a clock?', 'No.'],
      ['Which special moves count?', 'Castling, for a start.', 'So you must know if the king has moved before.'], // prettier-ignore
      ['Can a move be taken back?', 'Maybe.', 'So keep a list of moves from the start.'],
      ['Can a game be saved?', 'Yes.', 'The same list again.'],
    ],
    attacks: [
      {
        ask: 'White moves a bishop away, and now the white king can be taken. Who refuses that move?',
        options: [
          { label: 'The game plays the move on the board, looks at the king, and takes it back if needed' },
          { label: 'The bishop checks it in its own `canMove`', breaks: 'The bishop knows how bishops move. It doesn’t see the rook behind it.' }, // prettier-ignore
          { label: 'Nobody. The other player will see it', breaks: 'The king is taken, and the game goes on without a king.' }, // prettier-ignore
        ],
      },
      {
        ask: 'A knight takes a queen. Then: undo.',
        options: [
          { label: 'A move keeps everything that it changed, the taken piece too' },
          { label: 'I copy the whole board before each move, and I say what that costs' },
          { label: 'A move has from and to, and undo moves the piece back', breaks: 'The knight is home again. Where the queen was, there is an empty square.' }, // prettier-ignore
        ],
      },
      {
        ask: 'The king moved one step and came back. Now the player wants to castle.',
        options: [
          { label: 'The game has a list of all moves, and looks if the king is in it' },
          { label: 'The king stands on his square, so it’s fine', breaks: 'He has moved, so it isn’t allowed. The board doesn’t show the past.' }, // prettier-ignore
          {
            label: 'The board knows it',
            breaks: 'The board knows where things are, not where they have been.',
          },
        ],
      },
    ],
    change: {
      ask: 'New wish: undo.',
      points: ['The list of moves is there already', 'A move keeps everything it changed', 'Undo goes through that backwards'], // prettier-ignore
      good: 'I have the list of moves already, for castling. Each move keeps the squares it changed, with what stood there before and after. Undo takes the last one and puts everything back, in reverse. A copy of the board would work too, and cost 64 squares for each move.',
    },
    push: {
      ask: 'Who knows if a move is legal?',
      points: ['The piece knows its own pattern', 'The board knows if the way is free', 'The game knows about the king and the past'], // prettier-ignore
      good: 'Three, and each answers what it knows. The piece knows its pattern. The board knows if something stands in the way. The game knows if the king would be in danger, and what has moved before.',
    },
    deeper: [
      ['Is it checkmate?', 'For each piece of the player, try each move, and see if the king is still in danger. If nothing helps, it’s over.'], // prettier-ignore
      [
        'That is slow.',
        'It’s a few dozen moves on 64 squares, so it isn’t. I would measure before I make it clever.',
      ],
      [
        'Let people watch live.',
        'The game tells its listeners about each move, as in 2.6. A late one gets the list.',
      ],
    ],
    parts: [
      ['Board', 'what stands on each square'],
      ['Piece', 'its colour. One class for each kind, with its own pattern'],
      ['Move', 'the squares it changed, before and after'],
      ['Game', 'whose turn it is, and the list of moves'],
    ],
    say: {
      Ask: 'Two people, or against the computer? Two people. May a move be taken back?',
      Follow: 'Choose a piece, choose a square, check, move, change turns.',
      Place: 'Each question goes to the one who has the facts: pattern, way, king.',
      Break: 'Castling needs the past, so I keep a list of moves from the start.',
      Explain: 'A class for each kind of piece, because each moves in its own way, and there will never be a seventh. The cost is six small classes.', // prettier-ignore
    },
    java: chess,
  },
  {
    room: 'talk',
    id: 'lights',
    title: 'Traffic lights',
    ask: 'Design the traffic lights of a crossing.',
    facts: [
      ['Is it one crossing?', 'Yes, one.'],
      ['Are there lights for people who walk?', 'Yes.', 'So they are one more light that can clash.'],
      ['Are the times fixed?', 'For now.', 'So the length is a fact of the plan, not of a light.'],
      ['Does an ambulance get green?', 'Yes, at once.', 'So something can interrupt the plan.'],
      ['What happens when something breaks?', 'All of them blink yellow.', 'So the whole crossing has a state, not one light.'], // prettier-ignore
      ['Who hears about faults?', 'A control room.'],
    ],
    attacks: [
      {
        ask: 'How do you make sure that two roads that cross never have green together?',
        options: [
          {
            label:
              'Only a whole phase changes. A phase lists its green roads, and one with a clash can’t be made',
          },
          { label: 'Each light has its own clock, and the times are set right', breaks: 'One clock is four seconds slow. Two greens.' }, // prettier-ignore
          { label: 'Before it turns green, a light asks the others', breaks: 'Two ask in the same moment, and both hear “red”.' }, // prettier-ignore
        ],
      },
      {
        ask: 'An ambulance comes while the light is yellow.',
        options: [
          {
            label:
              'The controller notes the wanted phase. It finishes yellow, then all red, then the ambulance gets green',
          },
          { label: 'Its road turns green at once', breaks: 'The other road is still yellow, and a truck comes through.' }, // prettier-ignore
          { label: 'It waits until the plan reaches it', breaks: 'Ninety seconds.' },
        ],
      },
      {
        ask: 'The red lamp of one road is broken.',
        options: [
          { label: 'The light reports it, and the whole crossing blinks yellow' },
          { label: 'That one light goes dark, the others go on', breaks: 'The drivers there see nothing, and drive.' }, // prettier-ignore
          { label: 'It is written into a list', breaks: 'Somebody reads it on Monday. Until then one road never stops.' }, // prettier-ignore
        ],
      },
    ],
    change: {
      ask: 'New wish: an ambulance comes.',
      points: ['The controller keeps which phase is wanted', 'Yellow and all red are never left out', 'Afterwards the plan goes on'], // prettier-ignore
      good: 'The controller keeps one wanted phase. If something is green, it turns yellow at once. Then all red for a moment, then the phase of the ambulance, then the plan goes on. The safe order is the same as always, only the next phase is another one.',
    },
    push: {
      ask: 'If two roads are green, who changes first?',
      points: ['This can’t happen, by design', 'Lights don’t change by themselves, a whole phase does', 'A phase with a clash is refused when it is made'], // prettier-ignore
      good: 'It can’t happen. No light changes by itself. The controller changes the whole phase, and a phase with two roads that cross is refused on the day when somebody writes the plan.',
    },
    deeper: [
      [
        'There are more cars from the north.',
        'The length of a phase becomes a rule that reads a counter. The order stays.',
      ],
      [
        'The counter breaks and says zero.',
        'Each phase has a shortest and a longest time, so no road waits for ever.',
      ],
      ['There are two crossings in one street.', 'They agree on a start time, so cars meet green after green. If the link is lost, each goes on alone.'], // prettier-ignore
    ],
    parts: [
      ['Crossing', 'which roads cross each other'],
      ['Phase', 'the roads that are green, and for how long'],
      ['Controller', 'which phase, which colour, and a wanted phase'],
    ],
    say: {
      Ask: 'One crossing? People who walk? What happens when a lamp breaks?',
      Follow: 'North is green, then yellow, then all red, then east is green.',
      Place: 'The light doesn’t decide. The controller does, because safety is about all lights together.',
      Break: 'If the controller dies, a simple device makes everything blink yellow.',
      Explain: 'Phases, because then a wrong pair of greens can’t even be written down. The cost is less freedom for a single light.', // prettier-ignore
    },
    java: lights,
  },
  {
    room: 'talk',
    id: 'logging',
    title: 'Logging library',
    ask: 'Design a library that writes log lines.',
    facts: [
      ['Where do the lines go?', 'To a file and to the screen. More later.', 'So a place to write is an interface.'], // prettier-ignore
      ['Are some lines more important?', 'Debug, info, error.', 'So each place has its lowest level.'],
      ['Do many threads write at once?', 'Yes.', 'So something in the middle takes the lines in order.'],
      ['May a line be lost?', 'Debug may. Errors not.', 'So a full queue has a rule.'],
      ['Can it be changed while the program runs?', 'The level, yes.'],
      ['How large may a file get?', '100 MB, then a new one.'],
    ],
    attacks: [
      {
        ask: 'One place to write is slow: two seconds for each line. What does the program feel?',
        options: [
          { label: 'Nothing. Each place has its own queue and its own worker' },
          { label: 'The logger writes to one place after the other', breaks: 'Each request in the shop takes two seconds longer, because of a log line.' }, // prettier-ignore
          { label: 'One queue for all places', breaks: 'The slow one is first in line, and the file waits behind it.' }, // prettier-ignore
        ],
      },
      {
        ask: 'Errors must go to the file and to a phone. Info only to the file.',
        options: [
          { label: 'The logger has a list of places, and each has its lowest level' },
          { label: 'An `if` in the logger: when it’s an error, also call the phone', breaks: 'The next place needs the next `if`, in a class that every program uses.' }, // prettier-ignore
          { label: 'There is one level for the whole logger', breaks: 'Set it to error, and the file is empty. Set it to info, and the phone rings all night.' }, // prettier-ignore
        ],
      },
      {
        ask: 'The queue is full.',
        options: [
          { label: 'It has a limit. Debug lines are dropped and counted, errors go to a small local file' },
          {
            label: 'It has no limit',
            breaks: 'The memory runs out, and the program dies from its own diary.',
          },
          { label: 'The program waits until there is room', breaks: 'The whole shop stands still, for a log line.' }, // prettier-ignore
        ],
      },
    ],
    change: {
      ask: 'New wish: errors go to a file and to a phone.',
      points: ['One new class for the new place', 'With its own lowest level: error', 'No old class is opened'], // prettier-ignore
      good: 'I write one new class, PhonePlace, and give it the level “error”. The logger has a list of places already, so I add it there. No old class is opened.',
    },
    push: {
      ask: 'The phone company needs three seconds for each message. Now?',
      points: ['The program never waits for it', 'It has its own queue and worker', 'You say what happens when that queue is full'], // prettier-ignore
      good: 'The program puts the line into a queue and goes on. The phone has its own queue and its own worker, so the file isn’t slowed down either. When its queue is full, debug lines go first, and I count them. An error goes to a small file on the same machine.',
    },
    deeper: [
      [
        'Which thread wrote this line?',
        'The line takes the name when it is made, not when it is written, because another thread writes it.',
      ],
      [
        'The disk is full.',
        'Drop debug, keep errors in memory with a limit, count what is lost, and say so once.',
      ],
      [
        'No password may ever be in a log.',
        'One filter in front of all places, because then no new place can forget it.',
      ],
    ],
    parts: [
      ['Logger', 'the lowest level, and a list of places'],
      ['Line', 'time, level, thread, text. It never changes'],
      ['LogPlace', 'an interface: write a line'],
      ['PlaceWorker', 'one for each place: its queue, its level, what was dropped'],
    ],
    say: {
      Ask: 'May we lose lines? Debug yes, errors no.',
      Follow: 'One line, from the program through a queue to each place.',
      Place: 'Each place is a listener with its own level.',
      Break: 'The phone company is slow, so it has its own queue.',
      Explain: 'A queue, because logging must never slow the program. The cost: a crash can lose the last lines in memory.', // prettier-ignore
    },
    java: logging,
  },
  {
    room: 'talk',
    id: 'coupons',
    title: 'Shopping coupons',
    ask: 'Design coupons for an online shop.',
    facts: [
      ['Can two coupons be used together?', 'At most two.', 'So their order matters.'],
      ['Are they for one item or for the basket?', 'Both kinds exist.', 'So a coupon must see the whole basket.'], // prettier-ignore
      ['Do they end?', 'Yes, on a day.', 'So the check needs today’s date.'],
      ['Can one be used more than once?', 'Some only once for each person.', 'So each use is written down.'], // prettier-ignore
      ['Is there a lowest basket?', 'Often: from ₹500.', 'So a coupon has a condition.'],
      ['What if she returns something?', 'You tell me.'],
    ],
    attacks: [
      {
        ask: 'A basket of ₹1,000 with “10% off” and “₹100 off”. What does she pay?',
        options: [
          { label: '₹800, always. One class applies all coupons in one fixed order, percent first' },
          { label: 'Each coupon changes the price of the basket when it is entered', breaks: 'Asha entered them the other way round, and pays ₹810. She calls.' }, // prettier-ignore
          { label: 'The product gets a new price', breaks: 'Now it’s cheaper for everybody, also without a coupon.' }, // prettier-ignore
        ],
      },
      {
        ask: 'It’s March, and somebody enters the coupon of Christmas.',
        options: [
          { label: 'The coupon has a last day. Its condition gets today’s date and says no' },
          { label: 'A job deletes the old ones each night', breaks: 'The job failed in January. A free coat in March.' }, // prettier-ignore
          { label: 'The page doesn’t show old ones', breaks: 'But she had the code on paper.' },
        ],
      },
      {
        ask: 'A basket of ₹80, and a coupon for ₹100 off.',
        options: [
          { label: 'The class that applies them keeps the sum, and it stops at zero' },
          { label: 'Each coupon only says how much comes off, and the sum is what it is', breaks: 'The shop pays her ₹20 for taking a T-shirt.' }, // prettier-ignore
          { label: 'Coupons have a lowest basket, so that can’t happen', breaks: 'This one has none. And with two together it happens anyway.' }, // prettier-ignore
        ],
      },
    ],
    change: {
      ask: 'New wish: two coupons together.',
      points: ['Each coupon says if it may be joined with others', 'One class applies both, in one order', 'She gets the cheapest pair that is allowed'], // prettier-ignore
      good: 'Each coupon says if it can be joined. One class tries each allowed one and each allowed pair, and takes the cheapest for her. The coupons don’t know each other.',
    },
    push: {
      ask: 'In which order do they apply? Does it matter?',
      points: ['Yes, with an example in numbers', 'One fixed order for everybody', 'It is written down and tested'], // prettier-ignore
      good: 'It matters. ₹1,000 with 10% and then ₹50 off is ₹850. The other way round it is ₹855. So one order for everybody, percent first, written down, with a test. People must be able to check their bill.',
    },
    deeper: [
      [
        'Free shoes with a coat.',
        'The effect may add a line at price zero. The bill shows it, so a return knows about it.',
      ],
      ['She returns the coat.', 'The price was made for the whole basket. Work it out again without the coat, and pay back the difference.'], // prettier-ignore
      ['A hundred coupons in one basket.', 'All pairs are fine, all combinations are not. Allow at most two. That’s a choice to agree on with the shop.'], // prettier-ignore
    ],
    parts: [
      ['Coupon', 'its code, a condition, an effect, and if it may be joined'],
      ['Condition', 'an interface: from ₹500, only shoes, until Sunday'],
      ['Effect', 'an interface: how much comes off this basket'],
      ['PriceMaker', 'one order for all. It keeps the sum, never below zero'],
    ],
    say: {
      Ask: 'Can coupons be joined? Can one be used twice?',
      Follow: 'A basket, one code, does it hold, how much comes off, the new sum.',
      Place: 'Condition and effect are two parts, because each new coupon is a new pair of old parts.',
      Break:
        'Two taps use a one-time coupon twice, so the database allows one use for each person and coupon.',
      Explain: 'One fixed order, because people must be able to check the bill. The cost: the shop can’t set it for each coupon.', // prettier-ignore
    },
    java: coupons,
  },
  {
    room: 'talk',
    id: 'folders',
    title: 'Folder tree',
    ask: 'Design the files and folders of a computer.',
    facts: [
      ['Is the size of a folder shown?', 'Yes, all the time.', 'So adding it up each time may be too slow.'],
      ['How deep can it go?', 'No limit.', 'So folders are in folders: the same question again and again.'],
      ['Can things be moved?', 'Yes.', 'So a folder could land inside itself.'],
      ['Can a folder be in two places?', 'Later: shared folders.'],
      ['Who may open what?', 'Not now.', 'So you leave out rights, and say so.'],
      ['Is there a search by name?', 'Yes.', 'So something must visit all entries.'],
    ],
    attacks: [
      {
        ask: 'A file grows, four folders down. What does the top folder show?',
        options: [
          { label: 'The new size. Each folder keeps a total, and the change goes up from parent to parent' },
          { label: 'The new size. It’s added up on each look, and I say what that costs' },
          { label: 'Each folder keeps a total, and adds when a file comes in', breaks: 'The file came in small and grew later. At the top is the old size.' }, // prettier-ignore
        ],
      },
      {
        ask: 'Somebody drags the folder “Photos” into its own child “Goa”.',
        options: [
          { label: 'Moving first walks up from the target. If it meets Photos, it says no' },
          { label: 'It’s taken out of one place and put into the other', breaks: 'Photos is in Goa, and Goa is in Photos. Both are gone from the tree.' }, // prettier-ignore
          { label: 'Nobody would do that', breaks: 'Somebody did, on the first day.' },
        ],
      },
      {
        ask: 'There are a million files, and the size is shown on every look.',
        options: [
          { label: 'A saved total, so it is one look' },
          { label: 'It’s added up each time, through all folders', breaks: 'Ten seconds, for each look at the top folder.' }, // prettier-ignore
          {
            label: 'It’s added up at night',
            breaks: 'She deletes 40 GB, and until tomorrow the disk is full.',
          },
        ],
      },
    ],
    change: {
      ask: 'New wish: a folder can be shared, and stand in two places.',
      points: ['A shortcut points to it, the folder stays in one place', 'Its size counts only once', 'A walk doesn’t follow shortcuts, or it never ends'], // prettier-ignore
      good: 'The folder stays where it is. In the other place there is a Shortcut, a third kind of entry. Its size counts as zero, so nothing is counted twice. And whoever walks through the tree doesn’t follow it, because a shortcut to a parent would be a walk without end.',
    },
    push: {
      ask: 'What is the size of a folder with a million files?',
      points: ['Each folder keeps its total', 'A change goes up to all parents', 'Because it’s read far more often than it changes'], // prettier-ignore
      good: 'I don’t add up. Each folder keeps its total. When a file changes, the difference goes to its parent, and on to the top. That’s right because the size is read far more often than files change. The cost is some more work for each change.',
    },
    deeper: [
      [
        'Move a folder.',
        'Take it out, subtract its size from the old parents, add it to the new ones. Refuse a move into itself.',
      ],
      ['Two people move at the same time.', 'A into B, and B into A, makes a circle. One lock for all moves in a tree is enough, because moves are rare.'], // prettier-ignore
      ['Undo a delete.', 'Mark it as deleted with a day, and hide it. A job removes it after thirty days.'],
    ],
    parts: [
      ['Entry', 'its name, its parent, its size. A file and a folder are both one'],
      ['TextFile', 'has a size of its own'],
      ['Folder', 'has many entries, and keeps their total'],
    ],
    say: {
      Ask: 'Is the size shown often? How deep can it go? Can things be moved?',
      Follow: 'Open a folder, add a file, ask for the size.',
      Place:
        'A folder and a file answer the same question, so they are one type. It’s the Composite pattern.',
      Break: 'A million files make adding slow, so folders keep a total.',
      Explain: 'A kept total, because the size is asked far more than changed. The cost: each change goes up to all parents.', // prettier-ignore
    },
    java: folders,
  },
];
