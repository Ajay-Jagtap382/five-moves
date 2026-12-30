import type { Design, Level, PickStep } from '../../engine/types';
import { decide, fail, glad, tiny, upset } from '../plays';

const SAY: Design['say'] = [
  { move: 'Ask', claim: 'Two or three questions that change the design. The rest I assume, and say so.' },
  { move: 'Follow', claim: 'One case from start to end, and one that goes wrong.' },
  {
    move: 'Place',
    claim: 'It belongs here,',
    reason: 'because there is one of these for each. There it would call everybody.',
  },
  { move: 'Break', claim: 'The weakest point is this one. It breaks at this number.' },
  {
    move: 'Explain',
    claim: 'I chose this,',
    reason:
      'because of something in this problem. The cost is that. With ten times more I would choose the other.',
  },
];

/** The same question, answered in three ways. The strongest one is asked for. */
const three = (
  title: string,
  weak: [string, string],
  fair: [string, string],
  strong: [string, string],
): PickStep => ({
  // prettier-ignore
  type: 'pick',
  title,
  lead: 'Three people answer. Whose answer is the strongest?',
  options: [
    { label: weak[0], says: `Weak. ${weak[1]}` },
    { label: fair[0], says: `Fair, and good enough for many rounds. ${fair[1]} One of them says even more.` },
    { label: strong[0], right: true, says: `Strong. ${strong[1]}` },
  ],
});

const design: Design = {
  title: 'Four moments that decide a round',
  lead: 'They come in nearly every interview. What do you say?',
  facts: [
    decide(
      'unknown',
      '“Do you know how Kafka does that?” You don’t.',
      [
        ['honest', '“I haven’t used it. I would start from a list that only grows, and I would test …”'],
        ['bluff', '“Yes, it uses a hash table with, um, partitions”'],
        ['no', '“No, sorry”'],
      ],
      'honest',
      'What costs more: a gap, or a wrong fact said with certainty?',
      {
        bluff: fail(0, '“Really? Tell me more about that hash table.”', 'One wrong fact with certainty makes them doubt the ten right ones.', upset('lead', 'Hm. Is that so?')), // prettier-ignore
        no: fail(0, 'Silence. They write: “stops when it’s new”.', 'They want to see how you think about something new. Say what you would start from.', upset('lead', 'And …?')), // prettier-ignore
      },
      tiny(
        'Somebody asks you the way, in a town that you don’t know.',
        ['“I’m not from here, but the station must be at the rails”', 'That helps.'],
        ['“Left!”', 'It was right.'],
      ),
    ),
    decide(
      'disagree',
      '“I wouldn’t do it like that.”',
      [
        ['ask', '“What worries you: the load, or the lock?”'],
        ['fold', '“You’re right, I’ll change it”'],
        ['fight', '“It’s the usual way”'],
      ],
      'ask',
      'Do you know yet what they see?',
      {
        fold: fail(1, 'He changed a good design, without a reason. That was the test.', 'Ask what they see. Then change it or defend it, both with a reason.', upset('lead', 'Why did you change it?')), // prettier-ignore
        fight: fail(1, '“The usual way” is no reason.', 'They want to hear why it’s right here. And first, what they see.', upset('lead', 'Usual for whom?')), // prettier-ignore
      },
      tiny(
        'The doctor frowns at your picture.',
        ['“What do you see?”', 'Then you know.'],
        ['“Then take it out!”', 'It was only a shadow.'],
      ),
    ),
    decide(
      'mistake',
      'You notice that what you said five minutes ago is wrong.',
      [
        ['say', '“Wait, that breaks when two come at once. I’ll change it”'],
        ['hide', 'You say nothing, and hope'],
      ],
      'say',
      'Who should find it first?',
      {
        hide: fail(2, 'They had seen it too. They waited for you to say it.', 'Finding your own mistake is one of the best things that they can write down.', upset('lead', 'Is there anything …?')), // prettier-ignore
      },
      tiny(
        'You gave too little change.',
        ['“Wait, five more for you”', 'They trust you more than before.'],
        ['Look away', 'They count it at the door.'],
      ),
    ),
    decide(
      'end',
      'Two minutes are left.',
      [
        ['sum', 'What you built, one reason, one cost, and what you would do next'],
        ['draw', 'You draw one more box'],
      ],
      'sum',
      'What do they write down when you have gone?',
      {
        draw: fail(3, 'A nice box. Nobody knows what it’s for.', 'The last two minutes are what they remember. Say the whole thing once, shortly.', upset('lead', 'We have to stop')), // prettier-ignore
      },
      tiny(
        'You say goodbye after an evening.',
        ['“That was the best soup in years”', 'They remember it.'],
        ['Start a new story at the door', 'They look at the clock.'],
      ),
    ),
  ],
  waves: [
    { name: 'Something you don’t know', play: glad('lead', 'Good, go on from there') },
    { name: 'They disagree', play: glad('lead', 'The lock. Let’s look at it') },
    { name: 'Your own mistake', play: glad('lead', 'Well seen') },
    { name: 'The last two minutes', play: glad('lead', 'Thank you. That was clear') },
  ],
  passed: 'Honest, curious, and short at the end. None of it needs a clever idea.',
  say: SAY,
  again: {
    title: 'Two more moments',
    lead: 'Also common, and also decided in one sentence.',
    facts: [
      decide(
        'vague',
        '“Design WhatsApp.” And then they look at you.',
        [
          [
            'small',
            '“I’ll start with messages between two people. Groups later, if we have time. Is that fine?”',
          ],
          ['all', '“OK: chats, groups, calls, status, payments …”'],
        ],
        'small',
        '45 minutes. How much can you really finish?',
        {
          all: fail(0, 'Five things begun, none finished.', 'Cut it small yourself, and ask if that’s fine. It shows that you can choose.', upset('lead', 'We have 45 minutes')), // prettier-ignore
        },
      ),
      decide(
        'name',
        'You said “I’d use a NoSQL database.” They ask: “Why?”',
        [
          ['back', '“That was a habit. Let me look at the reads first”'],
          ['scale', '“Because it scales”'],
        ],
        'back',
        'Is there a reason from this problem?',
        {
          scale: fail(1, '“What scales? How much do you have?”', 'A name is no reason. Going back is allowed. Defending a habit isn’t worth it.', upset('lead', 'To how much?')), // prettier-ignore
        },
      ),
    ],
    waves: [
      { name: 'A huge question', play: glad('lead', 'Fine. Two people') },
      { name: 'A habit', play: glad('lead', 'Good. What are the reads?') },
    ],
    passed: 'Nobody loses a round with the first sentence. You lose it by defending a bad one.',
    say: SAY,
  },
};

export const threeAnswers: Level = {
  id: '7.2',
  title: 'Weak, fair, strong',
  place: 'hall',
  minutes: 20,
  fresh: 'Hear answers the way an interviewer does',
  steps: [
    {
      type: 'read',
      title: 'Sit on the other chair',
      text: [
        'In the hall you mark your own answers. For that you need the ear of an interviewer. So today others talk, and you listen.',
        'A **weak** answer would fit any question. A **fair** one has a reason from this problem, and a cost. A **strong** one also says when the other choice would be right.',
      ],
      next: 'Let the first ones in',
    },
    three(
      '“Do you need a cache?”',
      ['“Yes, for performance”', 'It would fit any question. For whom, how many, how old may it be?'],
      ['“Everybody reads the same page, so yes. A price can be old for some seconds”', 'A reason from here, and a cost.'], // prettier-ignore
      ['“Not at 12 a second, the database does 500. At 4,000 on one page, yes. Payment still reads the database”', 'A number decides, also for leaving it out.'], // prettier-ignore
    ),
    three(
      '“Why is the price a rule of its own?”',
      ['“I used the Strategy pattern”', 'That is a name, not a reason.'],
      ['“Prices change more often than parking. The cost is one more class”', 'A reason and a cost.'],
      ['“Prices change more often than parking, so I can add Sunday without opening the lot. With one price for ever I would write a plain method”', 'It also says when it would be wrong.'], // prettier-ignore
    ),
    three(
      '“Is this safe with two threads?”',
      ['“Yes, I used a ConcurrentHashMap”', 'The map is safe. Looking and then taking are still two steps.'],
      ['“Looking and taking are in one lock, for each show”', 'It’s right.'],
      ['“Looking and taking are in one lock, for each show, because only its buyers clash. With two servers the database must decide”', 'It knows its own limit.'], // prettier-ignore
    ),
    three(
      '“The reply gets lost. What happens?”',
      ['“The phone tries again”', 'And she pays twice.'],
      ['“The phone sends the same key again, and the server gives back the saved result”', 'That solves it.'],
      ['“The same key again, and the saved result comes back. If we died after asking the bank, the key says ‘started’, so we first ask the bank what happened”', 'It has thought about its own death too.'], // prettier-ignore
    ),
    { type: 'design', move: 'Break', design },
    {
      type: 'explain',
      move: 'Explain',
      title: 'Now you, strong',
      lead: 'Any design of yours, from any level. One choice, one reason from that problem, one cost, and when you would choose the other way.',
      good: 'In the seat booking I let the database refuse the second buyer, because we have two servers, and a lock in memory only works in one. The cost is that the second one hears no at the last step. With one small cinema and one server, I would use a lock and save the trouble.',
    },
    { type: 'say', title: 'What you take in with you', lines: SAY },
  ],
  twin: {
    title: 'Two minutes at the door',
    lead: 'An interview is about to begin. What do you do?',
    facts: [
      decide(
        'first',
        '“Design a library.” Your first sentence?',
        [
          ['ask', '“Before I design, may I ask three things?”'],
          ['class', '“I’d have a class Book, a class Member …”'],
        ],
        'ask',
        'Do you know yet if books have copies?',
        {
          class: fail(0, 'After ten minutes it turns out: they lend out toys too.', 'Two or three questions first. They also give you time to breathe.', upset('lead', 'Did I say books?')), // prettier-ignore
        },
        tiny(
          'A guest orders “something warm”.',
          ['“Soup or tea?”', 'One question.'],
          ['You cook for an hour', 'They wanted tea.'],
        ),
      ),
      decide(
        'quiet',
        'You need a minute to think.',
        [
          ['tell', '“Give me a minute, I’m weighing a list against a map”'],
          ['silent', 'You look at the board and say nothing'],
        ],
        'tell',
        'What can they write down while you are silent?',
        {
          silent: fail(1, 'A minute feels like five on the other chair. They wrote “stuck”.', 'Say what you’re weighing. Then silence is fine.', upset('lead', 'Are you all right?')), // prettier-ignore
        },
        tiny(
          'The line goes quiet on the phone.',
          ['“One moment, I’m looking it up”', 'They wait gladly.'],
          ['…', '“Hello? Hello?”'],
        ),
      ),
    ],
    waves: [
      { name: 'The first sentence', play: glad('lead', 'Please, ask') },
      { name: 'A pause', play: glad('lead', 'Take your time') },
    ],
    passed: 'Ask first, and let them hear you think.',
    say: SAY,
  },
};
