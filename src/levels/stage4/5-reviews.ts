import type { Design, Level } from '../../engine/types';
import { decide, fail, glad, tiny, upset } from '../plays';
import { onMap, phones, trip } from './map';

const SAY: Design['say'] = [
  { move: 'Ask', claim: 'May people review what they never bought? No.' },
  { move: 'Follow', claim: 'She opens her order, writes, sends. The server checks and saves.' },
  { move: 'Place', claim: 'One review for each buyer and product, as a rule in the database.' },
  { move: 'Break', claim: 'She taps twice, and the database refuses the second.' },
  {
    move: 'Explain',
    claim: 'I check the purchase on the server,',
    reason: 'because a phone can be changed by its owner. The cost is one more read for each review.',
  },
];

const design = onMap(
  {
    title: 'Reviews, all of it alone',
    lead: 'Request, table, check. There is nothing new on the map.',
    facts: [
      decide(
        'request',
        'She sends a review of shoe 42.',
        [
          ['post', '`POST /products/42/reviews`'],
          ['get', '`GET /products/42/addReview?stars=5`'],
          ['all', '`POST /products`, with the shoe and all its reviews'],
        ],
        'post',
        'Does it read, or does it make something?',
        {
          get: fail(0, 'Google visited the page, and left 300 reviews.', 'A GET may be called by anybody at any time, even by a search engine.', upset('ravi', 'Who is that?')), // prettier-ignore
          all: fail(0, 'She sent the shoe back with the old price.', 'She wanted to add one small thing, and wrote over all of it.', upset('ravi', '₹400 again?', phones('₹400'))), // prettier-ignore
        },
        tiny(
          'You want to add a note to a big book.',
          ['Give in the note', 'The book stays as it is.'],
          ['Copy the book, with the note', 'And with your typos.'],
        ),
      ),
      decide(
        'who',
        'What does a review know?',
        [
          ['product', 'The product, the stars, the text'],
          ['both', 'The product and the user, the stars, the text'],
        ],
        'both',
        'What is a review one for each of?',
        {
          product: fail(1, 'Ravi wrote “bad!” forty times, and nobody knows it was him.', 'Without its writer you can’t check, count or delete.', upset('asha', 'Forty people?')), // prettier-ignore
        },
        tiny('A guest book in a hotel.', ['With a name', 'You can ask back.'], ['Without', 'Who was it?']),
      ),
      decide(
        'bought',
        'Ravi never bought it. Who finds out?',
        [
          ['app', 'The app hides the button'],
          ['server', 'The server looks for an order line with him and shoe 42'],
          ['nobody', 'Nobody, it doesn’t matter'],
        ],
        'server',
        'Which fact proves that somebody bought it? And who can’t be tricked?',
        {
          app: fail(1, 'He sent the request without the app.', 'A phone belongs to its owner. What must hold is checked on the server.', upset('asha', 'He never had one!')), // prettier-ignore
          nobody: fail(1, 'The shop next door wrote a hundred bad ones.', 'The client said: only buyers.', upset('asha', 'He never had one!')), // prettier-ignore
        },
        tiny(
          'Only guests may use the pool.',
          ['The guard looks at the key', 'Good.'],
          ['There is a sign', 'He can’t read, he says.'],
        ),
      ),
      decide(
        'twice',
        'She taps “send” twice.',
        [
          ['grey', 'The button turns grey after the first tap'],
          ['unique', 'A unique rule on user and product'],
        ],
        'unique',
        'Two servers, two taps, one moment.',
        {
          grey: fail(2, 'Two reviews. The second tap was the network, not her finger.', 'A grey button is nice for her. The rule must live where all taps meet.', upset('ravi', 'She is there twice')), // prettier-ignore
        },
        tiny(
          'Only one key for each room.',
          ['There is only one hook', 'A second key has no place.'],
          ['Ask people nicely', 'Mostly fine.'],
        ),
      ),
    ],
    waves: [
      { name: 'Asha writes a review', play: glad('asha', 'Five stars', trip('s1', 'db')) },
      { name: 'Ravi, who never bought it', play: glad('asha', 'He can’t. Good', trip('s1', 'db')) },
      { name: 'The same tap twice', play: glad('asha', 'Once') },
    ],
    passed: 'You added a whole feature, and the map didn’t need a single new box.',
    others: [
      {
        name: 'Also right: one review for each order line',
        text: 'Then somebody who bought it twice may write twice. Say which one you chose, and ask the client.',
      },
    ],
    say: SAY,
    again: onMap(
      {
        title: 'Questions to the seller',
        lead: '“Does it run small?” Anybody may ask, also people who haven’t bought it.',
        facts: [
          decide(
            'check',
            'What does the server check?',
            [
              ['limit', 'No purchase, but at most five questions a day for each user'],
              ['order', 'That they bought it, like before'],
              ['none', 'Nothing'],
            ],
            'limit',
            'Who asks questions: before or after buying?',
            {
              order: fail(0, 'Nobody can ask before they buy.', 'You copied the old rule. This client wants the opposite.', upset('ravi', 'But I want to know first!')), // prettier-ignore
              none: fail(1, 'A program asked ten thousand questions in the night.', 'Open to all doesn’t mean without a limit. You built one in 3.8.', upset('asha', 'I can’t find mine')), // prettier-ignore
            },
          ),
        ],
        waves: [
          { name: 'Ravi asks before he buys', play: glad('ravi', 'It runs small. Thanks') },
          { name: 'A program asks all night', play: glad('asha', 'It’s quiet here') },
        ],
        passed: 'Nearly the same feature, and another rule. Always ask who may do it.',
        say: SAY,
      },
      () => ({}),
    ),
  },
  () => ({}),
);

export const reviews: Level = {
  id: '4.5',
  title: 'The shop so far',
  place: 'net',
  minutes: 35,
  fresh: 'A whole feature, alone',
  steps: [
    {
      type: 'read',
      title: '“Our customers want to write reviews”',
      text: [
        'No new words today. You have requests, tables and a map. Put them together, and say each move aloud before you tap.',
      ],
      next: 'Ask first',
    },
    {
      type: 'ask',
      move: 'Ask',
      title: 'Three questions',
      lead: 'Which answers change your request, your table or your rule?',
      pick: 3,
      own: { lead: 'First write one of your own.', compare: 'Would another answer change something? Good.' },
      questions: [
        { ask: 'May people review what they never bought?', answer: 'No, only buyers.', useful: true },
        { ask: 'One review, or as many as they like?', answer: 'One for each product.', useful: true },
        { ask: 'Are the stars yellow?', answer: 'Yes.', useful: false },
        { ask: 'Do we show all reviews on one screen?', answer: 'Twenty at a time.', useful: true },
        { ask: 'Who writes the best ones?', answer: 'My mother.', useful: false },
      ],
    },
    { type: 'design', move: 'Place', design },
    {
      type: 'write',
      title: 'Did she buy it?',
      lead: 'The server asks for the order lines of user 7 and product 42. One table has both here: `bought`. Write the line.',
      before: '-- bought (user_id, product_id, day)',
      after: '',
      indent: '',
      accept: [
        /^SELECT\*FROM bought WHERE user_id=7 AND product_id=42;$/i,
        /^SELECT\*FROM bought WHERE product_id=42 AND user_id=7;$/i,
      ],
      slips: [
        { test: /&&/, says: 'SQL writes the word: `AND`.' },
        { test: /WHERE user_id=7;?$/i, says: 'That is all she ever bought. Add `AND`, and which product.' },
        { test: /,product_id/i, says: 'Two conditions are joined with `AND`.' },
        { test: /=42$|=7$/, says: 'Nearly. The line ends with a `;`.' },
      ],
      hint: 'Like the last one, with a second condition: … WHERE this AND that;',
      answer: 'SELECT * FROM bought WHERE user_id = 7 AND product_id = 42;',
      means: 'No row comes back? Then the server answers with a no, and nothing is saved.',
    },
    {
      type: 'explain',
      move: 'Explain',
      title: 'Now you, without a text to read',
      lead: 'The request, the table and its rule, and who checks the purchase.',
      good: 'A review is sent with POST to the reviews of a product. The table has the user, the product, stars and text, and a unique rule on user and product, so nobody writes twice. The server checks for an order line first, because a phone can be changed. That costs one more read for each review.',
    },
    { type: 'say', title: 'And the whole answer, aloud', lines: SAY },
  ],
  twin: onMap(
    {
      title: 'Comments on an online course',
      lead: 'Only its students may write. And they want to answer each other.',
      facts: [
        decide(
          'answer',
          'An answer to a comment is …',
          [
            ['parent', 'a comment too, that knows the number of the one above'],
            ['cell', 'a text that is added to the first comment'],
          ],
          'parent',
          'Who wrote the answer? And when?',
          {
            cell: fail(0, 'Ravi’s answer can’t be deleted without Asha’s question.', 'Two people wrote into one cell. An answer has a writer and a day of its own.', upset('asha', 'My question is gone!')), // prettier-ignore
          },
          tiny(
            'Letters that answer letters.',
            ['Each says: “to your letter 12”', 'You can follow them.'],
            ['All on one paper', 'Until it is full.'],
          ),
        ),
        decide(
          'student',
          'Is he a student of this course?',
          [
            ['server', 'The server looks in the list of students'],
            ['phone', 'The phone sends “I am a student”'],
          ],
          'server',
          'What would you send if you were not?',
          {
            phone: fail(1, 'Everybody is a student.', 'Never believe what a phone says about its owner’s rights.', upset('asha', 'Who are these people?')), // prettier-ignore
          },
          tiny(
            '“I am the owner’s cousin.”',
            ['Look at the guest list', 'Hm, no cousin.'],
            ['Please come in!', 'He has many cousins.'],
          ),
        ),
      ],
      waves: [
        { name: 'Ravi answers Asha', play: glad('asha', 'Ah, now I see') },
        { name: 'A stranger writes', play: glad('asha', 'Only us here') },
      ],
      passed: 'A thing that points to its own kind, and a right that the server checks.',
      say: SAY,
    },
    () => ({}),
  ),
};
