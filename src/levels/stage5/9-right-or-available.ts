import type { Design, Level, Play } from '../../engine/types';
import { decide, fail, glad, tiny, upset } from '../plays';

const SAY: Design['say'] = [
  { move: 'Ask', claim: 'What does a wrong answer cost?' },
  { move: 'Break', claim: 'Two cities can’t talk. Each must refuse, or answer alone and maybe wrongly.' },
  {
    move: 'Explain',
    claim: 'For a balance I refuse,',
    reason: 'because the same money could be spent twice. The cost is angry people.',
  },
  {
    move: 'Explain',
    claim: 'For likes I answer,',
    reason: 'because a wrong count hurts nobody. The cost is a number that jumps when the cable is back.',
  },
];
const labels =
  (a: string, b = a, after?: Play): Play =>
  async (s) => {
    s.text('ta', a);
    s.text('tb', b);
    await s.wait(400);
    await after?.(s);
  };
const cutCable =
  (a: string, b = a, after?: Play): Play =>
  async (s) => {
    s.show('xcable');
    await labels(a, b, after)(s);
  };

const bank: Design = {
  title: 'Ten people ask Mumbai for money',
  lead: 'The cable is cut. The account shows ₹500 in both cities. Asha has one card, her brother Ravi has the other.',
  setup: cutCable('₹500'),
  facts: [
    decide(
      'alone',
      'Ravi wants ₹500 in Mumbai. Mumbai can’t ask Delhi.',
      [
        ['answer', 'Pay. The account shows ₹500'],
        ['refuse', '“Sorry, try again later”'],
        ['small', 'Pay up to ₹200, refuse more'],
      ],
      'refuse',
      'What if Asha took out ₹500 in Delhi a minute ago?',
      {
        answer: fail(0, 'The account had ₹500, and the two took ₹1,000.', 'Each city was right about what it knew. Together they gave the same money twice.', upset('ravi', 'Thank you!', labels('₹0', '₹0'))), // prettier-ignore
      },
      tiny(
        'Two shops share one stock list, and the phone is dead. One lamp is left. A customer wants it.',
        ['“I must check first, come back later”', 'He is angry, but nobody is cheated.'],
        ['Sell it', 'The other shop did the same.'],
      ),
      ['small'],
    ),
  ],
  waves: [{ name: 'Both cards at the same time', play: glad('ravi', 'Annoying. But all right') }],
  passed: 'You sent people away, and no money was spent twice. That is choosing **consistency**.',
  others: [
    {
      name: 'Also right: small amounts',
      text: 'Many real cash machines do this. The bank knows what it can lose at most, and decides that it’s worth it. If you say this in an interview, say also: “if the bank agrees”.',
    },
  ],
  say: SAY,
};

const likes: Design = {
  title: 'Ten people ask for the number of likes',
  lead: 'The same cable, another question. A photo has 1,204 hearts. People go on tapping in both cities.',
  setup: cutCable('1204'),
  facts: [
    decide(
      'alone',
      'Ravi taps the heart in Mumbai.',
      [
        ['answer', 'Count it here, show 1,205'],
        ['refuse', '“Sorry, try again later”'],
      ],
      'answer',
      'Who is hurt if the number is 1,205 and not 1,207?',
      {
        refuse: fail(0, 'A million people couldn’t look at a photo, because of a number.', 'You protected something that nobody cares about.', upset('ravi', 'It’s only a heart!')), // prettier-ignore
      },
      tiny(
        '“How many people are at the concert?”',
        ['“About two thousand”', 'Good enough.'],
        ['“I can’t say, I must count first”', 'The concert is over.'],
      ),
    ),
    decide(
      'join',
      'The cable is back. Delhi says 1,210, Mumbai says 1,207. Before the cut it was 1,204.',
      [
        ['add', 'Each city kept its own new hearts: 1,204 + 6 + 3'],
        ['last', 'Take the number that was written last'],
        ['big', 'Take the bigger one'],
      ],
      'add',
      'How many new hearts came in each city?',
      {
        last: fail(1, 'Six hearts from Delhi are gone.', 'One number wrote over the other. If each city keeps its own count, nothing gets lost.', upset('asha', 'And mine?', labels('1207'))), // prettier-ignore
        big: fail(1, 'Three hearts from Mumbai are gone.', '1,210 knows nothing about them. Keep a count for each city, and add.', upset('ravi', 'And mine?', labels('1210'))), // prettier-ignore
      },
      tiny(
        'Two people count sheep, each at one gate.',
        ['Add the two numbers', 'All sheep are in.'],
        ['Take the last number', 'Half of the flock is missing.'],
      ),
    ),
  ],
  waves: [
    { name: 'Hearts, while the cable is cut', play: glad('ravi', '1,205!', labels('1204', '1205')) },
    {
      name: 'The cable is back',
      play: async (s) => {
        s.hide('xcable');
        await glad('asha', '1,213, in both', labels('1213'))(s);
      },
    },
  ],
  passed:
    'You always gave an answer, and it was a little wrong for a while. That is choosing **availability**.',
  say: SAY,
  again: {
    title: 'The last ticket',
    lead: 'One ticket for the final is left. The cable is cut, and both cities want to sell it.',
    setup: cutCable('1 left'),
    facts: [
      decide(
        'plan',
        'What would you do, if you could plan it before the cut?',
        [
          ['split', 'Give each city its own tickets from the start'],
          ['both', 'Both sell from one number, and hope'],
        ],
        'split',
        'If each city sells only its own, whom must it ask?',
        {
          both: fail(0, 'The last ticket was sold twice.', 'One number, two owners, no cable. Either refuse, or share it out before.', upset('ravi', 'I have a ticket!', labels('0 left'))), // prettier-ignore
        },
      ),
    ],
    waves: [{ name: 'The cable is cut on sale day', play: glad('asha', 'Got one') }],
    passed: 'The cleverest answer is often to need no answer from the other side.',
    say: SAY,
  },
};

export const rightOrAvailable: Level = {
  id: '5.9',
  title: 'Right or available',
  place: 'cities',
  minutes: 25,
  fresh: 'When two cities can’t talk: refuse, or answer alone',
  steps: [
    {
      type: 'read',
      title: 'The cable between two cities is cut',
      text: [
        'Your data lives in Delhi and in Mumbai, and each change runs over a cable to the other side. Then a digger cuts it.',
        'Both cities still work. Both have customers. But neither knows what happens in the other. You are Mumbai now, and people ask you things.',
      ],
      setup: cutCable('₹500'),
      next: 'First, a bank',
    },
    { type: 'design', move: 'Ask', design: bank },
    { type: 'design', move: 'Ask', design: likes },
    {
      type: 'pick',
      title: 'And on a normal day?',
      lead: 'The cable is fine. Must the bank still choose?',
      options: [
        {
          label: 'No. It asks Delhi, and waits a little longer',
          right: true,
          says: 'Right. The hard choice exists only while the cable is cut. On normal days you pay with a bit of time. This rule is called **CAP**, and many people get exactly this part wrong.',
        },
        { label: 'Yes, always: right or available', says: 'That is how it is often told, and it’s wrong. With a cable you can have both.' }, // prettier-ignore
        { label: 'There is no difference', says: 'There is: with the cable, it can ask.' },
      ],
    },
    {
      type: 'explain',
      move: 'Explain',
      title: '“Would you take a CP or an AP database?”',
      lead: 'They use letters: C for consistent, A for available, P for a cut cable. Don’t answer with a letter. Answer with a question and two examples.',
      good: 'It depends on what a wrong answer costs. For money, I would rather say “not now” than give the same ₹500 twice, so I choose consistent. For likes, a number that is off by three hurts nobody, so I always answer. One app can use both, for different data.',
    },
    { type: 'say', title: 'And the whole answer, aloud', lines: SAY },
  ],
  twin: {
    title: 'A hospital goes offline',
    lead: 'A storm cuts the net. Two wards write on their own tablets, and both change the file of the same patient.',
    setup: cutCable('A file'),
    facts: [
      decide(
        'work',
        'What may a ward do without the net?',
        [
          ['on', 'Go on, on its own copy, and send the changes later'],
          ['stop', 'Nothing, until the net is back'],
        ],
        'on',
        'What does “no answer” cost here?',
        {
          stop: fail(0, 'A nurse couldn’t see which medicine she must give.', 'Here, no answer is worse than an answer that is an hour old.', upset('asha', 'I need it now!')), // prettier-ignore
        },
        tiny(
          'You are in the mountains without a phone signal.',
          ['Look at the map that you saved', 'It’s old, and it helps.'],
          ['Sit down and wait', 'It gets dark.'],
        ),
      ),
      decide(
        'both',
        'Ward 1 wrote “2 tablets”, ward 2 “3 tablets”. The net is back.',
        [
          ['person', 'Show both to a doctor'],
          ['last', 'Take the last one'],
          ['mean', 'Take the middle'],
        ],
        'person',
        'May a program guess here?',
        {
          last: fail(1, 'The last one was a typing error.', 'For hearts you may add. For medicine, a person must look.', upset('ravi', 'I never said 3!')), // prettier-ignore
          mean: fail(1, 'Two and a half tablets.', 'Nobody ever said that number. A program must not invent a third one.', upset('ravi', 'Who wrote this?')), // prettier-ignore
        },
        tiny(
          'Two friends tell you two different times for the train.',
          ['Ask', 'Now you know.'],
          ['Take the middle', 'No train goes then.'],
        ),
      ),
    ],
    waves: [
      { name: 'The net is gone', play: glad('asha', 'I can see the file') },
      { name: 'The net is back', play: glad('ravi', 'It was 2. Thanks for asking') },
    ],
    passed:
      'What does no answer cost, what does a wrong one cost, and who may join two truths? Three questions.',
    say: SAY,
  },
};
