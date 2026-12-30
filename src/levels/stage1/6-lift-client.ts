import type { Design, Level } from '../../engine/types';
import type { Stage } from '../../art/Stage';
import { fail } from '../plays';

const morning = async (s: Stage) => {
  s.hide('one');
  s.show('crowd');
  s.say('w0', 'It’s nine o’clock');
  await s.wait(1200);
};
const goodMorning = async (s: Stage) => {
  s.show('tall', 's7', 'l7');
  s.hide('s4', 'l4');
  await morning(s);
  s.move('c2', 0, 0, 3.2, 900);
  s.move('c4', 0, 0, 5.4, 900);
  await s.wait(1000);
  s.say('w1', 'Two lifts, and both are quick');
  s.pose('crowd', 'happy');
  await s.wait(1300);
};
const badMorning = async (s: Stage) => {
  await morning(s);
  s.move('c1', 0, 0, 3.1, 1200);
  s.say('w2', 'It passed us again');
  await s.wait(1300);
  s.pose('crowd', 'sad');
  s.bump('crowd');
  s.say('w0', 'I’ll be late');
  await s.wait(1400);
};
const grow = (s: Stage) => {
  s.show('tall', 's7');
  s.hide('s4');
};

const SAY: Design['say'] = [
  {
    move: 'Ask',
    claim:
      'Before I design: when is it busiest, how many floors, and what matters more, short waits or fairness?',
  },
  { move: 'Ask', claim: 'I will assume two lifts,', reason: 'because one can be under repair.' },
  {
    move: 'Explain',
    claim: 'Please stop me if that is wrong. The cost of assuming is',
    reason: 'that I may have to change it later.',
  },
];

export const liftClient: Level = {
  id: '1.6',
  title: 'The lift client',
  place: 'lift',
  minutes: 10,
  fresh: 'Asking before you build',
  steps: [
    {
      type: 'read',
      title: '“Design a lift system.”',
      text: [
        'That is all the client says. Real interviews start like this, on purpose.',
        'Today you build nothing. You find out what to build. A builder will follow your notes, word by word.',
      ],
      next: 'What do I ask?',
      setup: (s) => s.say('one', 'Design me a lift'),
    },
    {
      type: 'ask',
      move: 'Ask',
      title: 'Three questions, no more',
      lead: 'The builder knows only what you find out. Spend them well.',
      pick: 3,
      own: {
        lead: 'First write one of your own. In the interview nobody shows you a list.',
        compare: 'Does its answer change the building? If yes, it was a good one.',
      },
      questions: [
        { ask: 'What colour are the walls?', answer: 'White.', useful: false },
        {
          ask: 'When is it busiest?',
          answer: 'At nine. Forty people come at once.',
          useful: true,
          play: (s) => {
            s.hide('one');
            s.show('crowd');
          },
        },
        { ask: 'Who made the old lift?', answer: 'I don’t know.', useful: false },
        { ask: 'How many floors are there?', answer: 'Seven.', useful: true, play: grow },
        { ask: 'Who should be served first?', answer: 'Make the total waiting time short.', useful: true },
        {
          ask: 'How many lifts can there be?',
          answer: 'Two.',
          useful: true,
          play: (s) => s.show('l4'),
        },
      ],
      notes: {
        need: 3,
        must: 1,
        assumeLead:
          'You are out of questions. For one open point, say what you assume. A careless guess counts like a wrong answer.',
        assume: [
          {
            question: 1,
            sensible: 'I assume a rush in the morning, as in most offices',
            careless: 'I assume people come one by one, all day',
          },
          {
            question: 3,
            sensible: 'I assume more than four floors, or they would take the stairs',
            careless: 'I assume two floors, that is easier',
          },
          {
            question: 4,
            sensible: 'I assume that short waits matter most',
            careless: 'I assume the boss always goes first',
          },
          {
            question: 5,
            sensible: 'I assume two lifts, because one can be under repair',
            careless: 'I assume one lift is enough for everybody',
          },
        ],
        playGood: goodMorning,
        playBad: badMorning,
        good: 'Your notes had the rush in them, and enough of the rest. The fourth point stays open, and you would say so.',
        bad: 'At nine, forty people stood outside. The builder didn’t know that there is a rush, or knew too little about the rest.',
        hint: 'When would one slow lift not be enough? Ask for that first. Then ask only what changes the building.',
        smaller: {
          story: 'You have one question left. Which one changes the building?',
          options: [
            {
              label: 'When is it busiest?',
              note: '',
              right: true,
              says: 'Forty people at once need another design than one person at a time.',
            },
            { label: 'What colour are the walls?', note: '', says: 'White or blue, the same people wait.' },
          ],
        },
      },
    },
    {
      type: 'read',
      title: 'Two words for your notes',
      text: [
        'A **requirement** is something that the design must do. You get it by asking.',
        'An **assumption** is something that you decide yourself, and say aloud. Then the interviewer can stop you early, not at the end.',
        'If you start to draw in the first minute, you design for a client that you made up.',
      ],
    },
    {
      type: 'pick',
      move: 'Ask',
      title: '“Design a parking system.”',
      lead: 'Now this. Which question do you spend first?',
      options: [
        {
          label: 'Which vehicles come, and how many gates are there?',
          right: true,
          says: 'A truck needs another space, and two gates can give away the same one. Both change your classes.',
        },
        { label: 'Should I use Java or TypeScript?', says: 'It doesn’t change which classes there are.' },
        {
          label: 'What is the parking fee exactly?',
          says: 'You can assume a price. The question that matters is if it changes.',
        },
      ],
    },
    {
      type: 'pick',
      move: 'Ask',
      title: 'They answer: “What do you think?”',
      lead: 'You asked how many lifts there are, and they give it back to you. What do you say?',
      options: [
        {
          label:
            '“I’ll take two, because one can be under repair. If it is one, only the part that chooses a lift goes away.”',
          right: true,
          says: 'A decision, a reason, and what would change. They wanted to see you decide.',
        },
        { label: '“I don’t know, please tell me.”', says: 'They won’t. The minutes go by.' },
        {
          label: '“I’ll make it work for any number of anything.”',
          says: 'That sounds safe, and gives you ten classes that nobody asked for.',
        },
      ],
    },
    { type: 'say', move: 'Explain', title: 'Your first two minutes, aloud', lines: SAY },
  ],
  twin: {
    title: '“Design a parking system.” “I don’t know.”',
    lead: 'You asked how many cars come at the same time. The client doesn’t know. Decide what you do.',
    place: 'lift',
    facts: [
      {
        id: 'say',
        label: 'What do you say?',
        choices: [
          { id: 'wait', label: 'Ask again, until they find out' },
          { id: 'silent', label: 'Nothing. I take a number for myself' },
          { id: 'aloud', label: '“I assume 100 an hour. Is that far off?”' },
        ],
        good: 'aloud',
        wrong: {
          wait: fail(
            0,
            'Ten minutes are gone, and the page is empty.',
            'They told you that they don’t know. Asking again doesn’t change it.',
            badMorning,
          ),
          silent: fail(
            1,
            'At the end they say: “We have 5,000.”',
            'You had a number, and nobody could correct it.',
            badMorning,
          ),
        },
        hint: 'How can they stop you early, if you are wrong?',
        smaller: {
          story: 'You guess 100 cars. It is wrong. When do you want to hear that?',
          options: [
            { label: 'Now', note: 'I said it aloud', right: true, says: 'One minute lost.' },
            { label: 'At the end', note: 'I kept it to myself', says: 'Forty minutes lost.' },
          ],
        },
      },
      {
        id: 'write',
        label: 'What do you write beside it?',
        choices: [
          { id: 'nothing', label: 'Nothing, it is settled' },
          { id: 'change', label: 'What I would change if it is wrong' },
          { id: 'any', label: 'I design it for any number' },
        ],
        good: 'change',
        wrong: {
          nothing: fail(
            2,
            '“And if it is 5,000?” You have no answer.',
            'An assumption can turn out wrong. Then the next question is always this one.',
            badMorning,
          ),
          any: fail(
            2,
            'Ten classes for a lot that nobody described.',
            '“Any number” is no decision.',
            badMorning,
          ),
        },
        hint: 'What will they ask you next?',
        smaller: {
          story: 'They ask: “And if it is fifty times more?”',
          options: [
            {
              label: 'I know which part changes',
              note: '',
              right: true,
              says: 'One sentence, and you go on.',
            },
            { label: 'I start again', note: '', says: 'There is no time for that.' },
          ],
        },
      },
    ],
    waves: [
      { name: 'The clock runs', play: goodMorning },
      { name: 'They hear your number', play: goodMorning },
      { name: '“And if it is fifty times more?”', play: goodMorning },
    ],
    passed:
      'You said what you assume, and what you would change. Now they can only correct you, not surprise you.',
    say: SAY,
  },
};
