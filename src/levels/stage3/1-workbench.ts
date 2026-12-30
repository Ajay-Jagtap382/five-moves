import answer from '../../../java/answers/3-1.java?raw';
import file from '../../../java/3-1.java?raw';
import type { Design, Level } from '../../engine/types';
import { decide, fail, glad, teaIsCalled, tiny, upset } from '../plays';

const SAY: Design['say'] = [
  { move: 'Ask', claim: 'What may go wrong when somebody collects? A wrong token, and one used twice.' },
  { move: 'Follow', claim: 'Token in, tea out, token gone.' },
  { move: 'Place', claim: 'The stall checks the token,', reason: 'because it has the list.' },
  { move: 'Break', claim: 'I test the normal case, the wrong token, and collecting twice.' },
  {
    move: 'Explain',
    claim: 'I fail early,',
    reason:
      'because an error close to its cause is quick to find. The cost is that every caller must expect it.',
  },
];

const design: Design = {
  title: 'Token 9 doesn’t exist',
  lead: 'Somebody types 9, and only 7 is ready. What does the program do, and what do you test?',
  facts: [
    decide(
      'wrong',
      'collect(9) does what?',
      [
        ['null', 'It gives back `null`'],
        ['throw', 'It stops with an error'],
        ['print', 'It prints “hmm” and goes on'],
        ['optional', 'It gives an Optional, which may be empty'],
      ],
      'throw',
      'Where should it complain: here, or ten steps later?',
      {
        null: fail(0, 'The bill crashed, in another file.', '`null` went on quietly, and hurt somebody who did nothing wrong.', upset('maker', 'What did I do?')), // prettier-ignore
        print: fail(0, 'The bill crashed, in another file.', 'A line on the screen stops nothing. The program went on without a tea.', upset('maker', 'What did I do?')), // prettier-ignore
      },
      tiny(
        'A guest gives you a wrong key.',
        ['Say it at the door', 'Both of you know at once.'],
        ['Say nothing', 'They stand in front of a closed room, and call the wrong person.'],
      ),
      ['optional'],
    ),
    decide(
      'message',
      'What does the error say?',
      [
        ['error', '“Error”'],
        ['named', '“No tea is ready for token 9”'],
        ['sorry', '“Something went wrong, sorry!”'],
      ],
      'named',
      'It is two in the night, and you read this line. What do you want to know?',
      {
        error: fail(1, 'Two in the night, and the line says “Error”.', 'It doesn’t say what was wrong. Now somebody has to guess.', upset('imran', 'Which token?')), // prettier-ignore
        sorry: fail(1, 'It is polite, and says nothing.', 'The number was known at that moment, and nobody wrote it down.', upset('imran', 'Which token?')), // prettier-ignore
      },
      tiny(
        'A letter comes back from the post office.',
        ['“No house 9 in this street”', 'You can repair that.'],
        ['“Not possible”', 'And now?'],
      ),
    ),
    decide(
      'tests',
      'Which tests do you write?',
      [
        ['good', 'Token 7 gives tea'],
        ['three', 'Token 7, a wrong token, and 7 twice'],
        ['all', 'Every number from 1 to 1000'],
      ],
      'three',
      'What could somebody break next week without seeing it?',
      {
        good: fail(2, 'Next week somebody changed one word, and a tea was given out twice.', 'Only the sunny day had a test. All green, and still broken.', upset('meena', 'That was my tea!')), // prettier-ignore
        all: fail(2, 'A thousand tests, and a tea was given out twice.', 'They all ask the same question. None of them collects twice.', upset('meena', 'That was my tea!')), // prettier-ignore
      },
      tiny(
        'You test a new lock.',
        ['Right key, wrong key, no key', 'Three different questions.'],
        ['The right key, ten times', 'Ten times the same question.'],
      ),
    ),
  ],
  waves: [
    { name: 'A wrong token', play: glad('maker', 'There is no 9') },
    { name: 'Two in the night', play: glad('imran', 'Ah, token 9') },
    { name: 'Somebody changes the code next week', play: glad('meena', 'Got mine') },
  ],
  passed: 'It fails early, it names the token, and three small tests keep it that way.',
  others: [
    {
      name: 'Also right: an Optional',
      text: 'The caller gets a box that may be empty, and has to look inside. Good when a “no” is normal and happens every day.',
    },
  ],
  say: SAY,
  again: {
    title: 'The bank card of a friend',
    lead: 'A cash machine gets an amount below zero.',
    facts: [
      decide(
        'when',
        'When does it say no?',
        [
          ['first', 'Before anything moves'],
          ['last', 'After the balance has changed'],
        ],
        'first',
        'What if it stops half way?',
        {
          last: fail(0, 'The error came, and the balance had changed.', 'Check first, change later. Then a no leaves everything as it was.', upset('imran', 'My money!')), // prettier-ignore
        },
      ),
      decide(
        'test',
        'And after the no, what does the test look at?',
        [
          ['same', 'That the balance is the same as before'],
          ['no', 'Only that there was an error'],
        ],
        'same',
        'An error alone doesn’t prove that nothing was lost.',
        {
          no: fail(1, 'All green, and money is gone.', 'The test saw the error, and didn’t look at the balance.', upset('imran', 'Look again')), // prettier-ignore
        },
      ),
    ],
    waves: [
      { name: 'Minus 500', play: glad('imran', 'It said no') },
      { name: 'The test is read again', play: glad('maker', 'Nothing lost') },
    ],
    passed: 'Check first, then change. And test that a no changes nothing.',
    say: SAY,
  },
};

export const workbench: Level = {
  id: '3.1',
  title: 'The workbench',
  place: 'tea',
  minutes: 30,
  fresh: 'Your own editor, an error, a test',
  steps: [
    {
      type: 'read',
      title: 'From now on, your code runs',
      text: [
        'In this stage each level ends with a Java file. You run it on your own laptop, and its tests tell you what is still wrong. **A laptop is better here.** On a phone you can play all the rest, and do the files later.',
        'You need two free things: **Java**, version 17 or newer, and an **editor** such as VS Code or IntelliJ IDEA. To see if Java is there, open a terminal and type `java -version`.',
      ],
      next: 'And if it doesn’t work?',
    },
    {
      type: 'pick',
      title: 'Three errors that everybody meets',
      lead: 'You type `java Main.java`, and it says: **error: file not found: Main.java**. What is it?',
      options: [
        {
          label: 'Java is broken',
          says: 'Java has answered, so it is there. If it said “java: command not found”, you would have to install it.',
        },
        {
          label: 'The terminal is in another folder',
          right: true,
          says: 'Yes. Go to the folder where you saved the file: `cd Downloads`, for example. The third one is **’;’ expected**: look at the line that it names, or the one above.',
        },
        {
          label: 'A `;` is missing',
          says: 'Then it would say “’;’ expected”, with the number of the line.',
        },
      ],
    },
    {
      type: 'read',
      title: 'Two new words',
      text: [
        'An **exception** is Java’s word for an error that stops the work: `throw new IllegalArgumentException("…")`. Whoever called you must deal with it, or the program ends and shows the text.',
        'A **unit test** is a small piece of code that uses your code and says if the answer is right. Green: fine. Red: not yet. You run it after every change.',
      ],
      code: 'given  a stall with token 7 ready\nwhen   token 9 is collected\nthen   the error names token 9\n       and token 7 is still there',
      setup: teaIsCalled(),
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'write',
      title: 'Say no, with the number',
      lead: '`item` is `null` when the token is wrong. Throw an `IllegalArgumentException` that says: No tea for token, and the number.',
      before: 'String collect(int token) {\n  String item = ready.remove(token);\n  if (item == null)',
      after: '  return item;\n}',
      indent: '    ',
      accept: [/^throw new IllegalArgumentException\("[^"]*"\+token(\+"[^"]*")?\);$/],
      slips: [
        { test: /^throwIll|^throw Ill/, says: 'An error is an object too, so it needs the word `new`.' },
        { test: /^new /, says: 'You made the error. Now throw it: `throw new …`.' },
        { test: /^return/, says: 'Then the caller gets it as an answer. Here we want to stop: `throw`.' },
        { test: /Exception\("[^"]*"\);?$/, says: 'Nearly. Which token? Put `+ token` after the text.' },
        { test: /Exception\(\)/, says: 'It stops, but it says nothing. Put a text in the brackets.' },
        { test: /\)$/, says: 'Nearly. Java wants a `;` at the end.' },
      ],
      hint: 'You have seen it in the vehicle factory: throw, new, the kind of error, and a text.',
      answer: 'throw new IllegalArgumentException("No tea for token " + token);',
      means: '`throw` stops here. The text tells the next person what was wrong.',
    },
    {
      type: 'work',
      title: 'Your first real file',
      lead: 'Two tests are red. Repair `collect`. It is small, because today the tools are new.',
      file,
      answer,
      word: 'MANGO',
    },
    { type: 'say', move: 'Explain', title: 'The whole answer, aloud', lines: SAY },
  ],
  twin: {
    title: 'A parcel locker gets a wrong code',
    lead: 'Someone types 4711. No door has this code. The error is written to a list that the whole shop can read.',
    facts: [
      decide(
        'say',
        'What does the line in the list say?',
        [
          ['code', '“Wrong code 4711, the right one is 4712”'],
          ['door', '“Wrong code at locker 12, third try”'],
          ['none', '“Wrong”'],
        ],
        'door',
        'Who reads the list? What may they know?',
        {
          code: fail(0, 'Somebody read the list, and took the parcel.', 'An error should help you, and never tell a secret.', upset('meena', 'It’s empty!')), // prettier-ignore
          none: fail(1, 'The helper walks past forty doors.', 'It doesn’t say where.', upset('imran', 'Which one?')), // prettier-ignore
        },
        tiny(
          'Your brother can’t open his phone.',
          ['“Third wrong try”', 'It helps, and tells nothing.'],
          ['“You typed 1234, it is 1235”', 'Now everybody at the table knows it.'],
        ),
      ),
      decide(
        'after',
        'And the door?',
        [
          ['closed', 'It stays closed, and nothing changes'],
          ['reset', 'The locker is emptied, to be safe'],
        ],
        'closed',
        'What should a no change?',
        {
          reset: fail(1, 'One typo, and the parcel is gone.', 'A no must leave everything as it was.', upset('meena', 'I only mistyped!')), // prettier-ignore
        },
        tiny(
          'You mistype your password once.',
          ['Try again', 'Nothing was lost.'],
          ['Your account is deleted', 'For one typo?'],
        ),
      ),
    ],
    waves: [
      { name: 'A stranger reads the list', play: glad('meena', 'My parcel is still there') },
      { name: 'The helper comes', play: glad('imran', 'Locker 12. I see') },
    ],
    passed: 'An error names the place, keeps the secret, and changes nothing.',
    say: SAY,
  },
};
