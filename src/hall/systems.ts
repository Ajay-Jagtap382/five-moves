import type { SystemQuestion } from './types';

/** The room where you talk about big systems. */
export const SYSTEMS: SystemQuestion[] = [
  {
    room: 'system',
    id: 'document',
    title: 'Shared document',
    ask: 'Design a document that several people write in at once.',
    facts: [
      ['How many people write in one document at once?', 'Mostly two to five. At most 50.', 'So the load is easy, and agreeing is hard.'], // prettier-ignore
      ['Must it work offline?', 'Yes, in the train.', 'So the phone keeps its changes.'],
      ['Can one go back to last week?', 'Thirty days.', 'So every change is kept in a log.'],
      ['How long is a document?', 'Up to 100 pages.'],
      ['Who may see it?', 'The people whom the owner names.', 'So there is a table of members.'],
      ['Are there pictures in it?', 'Later.'],
    ],
    attacks: [
      {
        ask: 'Asha and Ravi type in the same line, in the same second.',
        options: [
          { label: 'All who write in one document are on one server. It gives each change a number and fits the later one in' }, // prettier-ignore
          { label: 'The phones save the document, and the last one wins', breaks: 'Asha’s sentence is gone. She thinks that Ravi deleted it.' }, // prettier-ignore
          { label: 'Whoever writes first locks the document', breaks: 'Ravi goes to lunch, and nobody can write until two.' }, // prettier-ignore
        ],
      },
      {
        ask: 'The server of this document dies while five people type.',
        options: [
          {
            label: 'Each change is in a log on another machine. A new server reads the last copy and the log',
          },
          { label: 'The changes are in its memory, and it saves the document every five minutes', breaks: 'The last four minutes of five people are gone.' }, // prettier-ignore
          { label: 'The load balancer sends them to other servers', breaks: 'To five different ones. Now there are five documents.' }, // prettier-ignore
        ],
      },
      {
        ask: 'Asha was in the train for an hour, offline, and wrote two pages.',
        options: [
          {
            label:
              'Her phone keeps the changes, with the version they started from. They are fitted in later',
          },
          { label: 'Her phone sends the whole text when it’s back', breaks: 'Then Ravi’s hour is overwritten.' }, // prettier-ignore
          { label: 'Offline she can only read', breaks: 'She said it in the first minute: it must work in the train.' }, // prettier-ignore
        ],
      },
    ],
    change: {
      ask: 'New wish: people go on writing without a net.',
      points: ['The phone keeps a list of changes', 'Each with the version that it had seen', 'They are fitted in, not laid over the text'], // prettier-ignore
      good: 'The phone keeps its changes in a list and sends them later, with the version that it saw last. The server fits them onto what came after that version. Nothing is laid over the new text.',
    },
    push: {
      ask: 'Two edits in one line. How do both phones end with the same text?',
      points: ['One server gives the order', 'A later change is shifted by what came before it', 'You name the cost, or the other way: an ID for each letter'], // prettier-ignore
      good: 'The server gives the order. If Ravi put three letters in front of Asha’s place, her change moves by three. That is operational transform, and its cost is that one server must give the order. The other way is a CRDT: each letter has an ID of its own, the order doesn’t matter, and it needs more memory.',
    },
    deeper: [
      [
        'Someone pastes a hundred pages.',
        'One change with a long text, not a hundred thousand. There is a limit on the size of one.',
      ],
      ['The server of this document is slow.', 'Everybody types on, because letters show at once on their own phone. Only the others see them late.'], // prettier-ignore
      ['Ten thousand people open one document.', 'Most of them only read. Readers get a copy that is a second late, from other servers. Only writers connect to the owner.'], // prettier-ignore
    ],
    parts: [
      ['One server for each document', 'gives every change a number, and sends it to the others'],
      ['A log of changes', 'on another machine, so nothing dies with the server'],
      ['A full copy now and then', 'so that nobody reads the log from the start'],
      ['A lease', 'says which server owns the document. The log refuses an old owner'],
    ],
    say: {
      Ask: 'How many people edit one document at once? Must it work offline?',
      Follow: 'One letter, from Asha’s phone to the server, gets a number, and goes to Ravi’s phone.',
      Place: 'One owner for each document, because somebody must give the order.',
      Break: 'Two people type in one place, and both must end with the same text.',
      Explain: 'One server orders the changes, because then everybody agrees. The cost is that it must be replaced quickly when it dies.', // prettier-ignore
    },
    numbers: 'Two to five people in one document, and many documents. So the load is easy. 10 lakh documents of 300 KB are 0.3 TB.', // prettier-ignore
    requests: '`GET /docs/7` gives the text and its version. One open connection sends and gets changes. `GET /docs/7/changes?after=52` to catch up.', // prettier-ignore
    tables: 'docs (id, owner, version, place of the copy). changes (doc, number, author, change). members (doc, user, may edit).', // prettier-ignore
    senior: [
      '**Which store:** the log in SQL, split by document, because I need “all changes after number 814”, in order. Full copies are files.',
      '**Where the time goes:** under 200 ms until the other one sees a letter, and nearly all of it is the network. So the server stands near its writers.',
    ],
    words: 'offline editing, OT, CRDT, fencing token',
    map: { servers: 2, db: 'small', files: true, names: { tdb: 'Changes' } },
  },
  {
    room: 'system',
    id: 'riders',
    title: 'Food delivery map',
    ask: 'Design the map on which you see your food coming.',
    facts: [
      [
        'How many riders are on the road?',
        '50,000 in the evening.',
        'With one position each five seconds that’s 10,000 a second.',
      ],
      ['How old may the point be?', 'Five seconds. Ten is fine.', 'So positions come every five seconds.'],
      ['Do you keep the old positions?', 'No. Only the path, for disputes.', 'So memory is enough for the newest.'], // prettier-ignore
      ['Who may see a rider?', 'Only the customer of this order.', 'So each look is checked.'],
      ['What if the rider’s phone is offline?', 'Show the last place, and how old it is.'],
      ['How many cities?', 'Twenty.', 'So it can be split by city.'],
    ],
    attacks: [
      {
        ask: 'It’s eight in the evening. 10,000 positions come in each second.',
        options: [
          { label: 'Phone, server, fast memory. Only the newest place of each rider is kept' },
          { label: 'Each position is a row in the database', breaks: 'It can do 500 a second. The points on the map stand still.' }, // prettier-ignore
          { label: 'The riders send every minute instead', breaks: 'The food is at her door, and on the map it’s at the station.' }, // prettier-ignore
        ],
      },
      {
        ask: 'The fast memory restarts, and is empty.',
        options: [
          { label: 'Five seconds later each rider has sent again, and the map is full' },
          { label: 'It’s filled from last night’s copy', breaks: 'All riders are where they were yesterday.' }, // prettier-ignore
          { label: 'Riders send only when they have moved to another street', breaks: 'Who waits at a red light isn’t on the map any more.' }, // prettier-ignore
        ],
      },
      {
        ask: 'Somebody asks for the rider of an order that isn’t theirs.',
        options: [
          {
            label:
              'The request has the order number. The server checks whose order it is, and that it’s on the way',
          },
          { label: 'The request has the rider’s number', breaks: 'He tries 1, 2, 3, and follows a rider home.' }, // prettier-ignore
          { label: 'The app shows only your own order', breaks: 'He doesn’t use the app. He calls the address himself.' }, // prettier-ignore
        ],
      },
    ],
    change: {
      ask: 'New wish: the point moves live, without asking again and again.',
      points: ['An open connection to the customer’s phone', 'The server asks: who watches order 7?', 'The phone draws a smooth line between two points'], // prettier-ignore
      good: 'The customer’s phone keeps a connection open. When a position comes, the server looks up who watches this order, and passes it on, as in the chat. The phone draws a smooth line from the old point to the new one.',
    },
    push: {
      ask: 'How many updates are that each second, in and out?',
      points: ['50,000 divided by 5: 10,000 in', 'About as many out, since one person watches one order', 'If it’s too much, only the newest is kept'], // prettier-ignore
      good: '50,000 riders, each every five seconds: 10,000 in. One customer watches one rider, so about 10,000 out. If a connection is slow, I drop the old position and send only the newest. Old ones are worth nothing.',
    },
    deeper: [
      [
        '50,000 customers look at once.',
        'It is one small message each five seconds: 10,000 a second. A few servers hold the connections.',
      ],
      [
        'The point jumps across the river.',
        'The phone is wrong sometimes. Drop points that would need an impossible speed.',
      ],
      ['Tell her when it will arrive.', 'Distance on roads, and how long such trips took at this hour. Say a range, because an exact minute is a promise.'], // prettier-ignore
    ],
    parts: [
      ['Fast memory', 'the newest place of each rider, and which server holds which customer'],
      ['Open connections', 'to the customers, spread over a few servers'],
      ['The database', 'orders, and one path for each finished trip'],
    ],
    say: {
      Ask: 'How old may the point on the map be? Ten seconds is fine.',
      Follow: 'One position, from the rider to one customer.',
      Place: 'The newest one in memory. The path is saved once, at the end, for disputes.',
      Break: 'In the rush, riders send every ten seconds when nobody looks at the map.',
      Explain:
        'I throw old positions away, because only the newest helps. The cost is a small jump sometimes.',
    },
    numbers: '50,000 riders, every five seconds: 10,000 a second in, and as many out.',
    requests: '`POST /positions` from the rider. One open connection for the customer. `GET /orders/7/rider` when the page opens.', // prettier-ignore
    tables: 'orders (id, customer, rider, stage). trips (order, path). In memory: rider and newest place, order and server of its customer.', // prettier-ignore
    senior: [
      '**Five years:** 10 lakh trips a day at 2 KB are 2 GB a day, about 3.7 TB for one copy.',
      '**Where the time goes:** the five seconds are the wait for the next position, not our servers. Asking more often costs the rider’s battery.',
    ],
    words: 'pub/sub, last-write-wins, interpolation on the phone',
    map: { servers: 2, cache: true, db: 'small', names: { tdb: 'Orders', tcache: 'Places' } },
  },
  {
    room: 'system',
    id: 'judge',
    title: 'Code judge',
    ask: 'Design a site that runs people’s code against tests.',
    facts: [
      ['How many people are in a contest?', '20,000, for two hours.', 'So there is a crowd at the end.'],
      ['How long may a program run?', 'Five seconds.', 'So something must stop it from outside.'],
      ['When do they see the result?', 'Within half a minute.', 'So it may wait in a line.'],
      ['May the code use the internet?', 'Never.', 'So it runs in a closed box.'],
      ['Which languages?', 'Three.'],
      ['Are the tests the same for all?', 'Yes.'],
    ],
    attacks: [
      {
        ask: 'Somebody sends a program that never ends.',
        options: [
          { label: 'It runs in a worker of its own, and the box is stopped from outside after five seconds' },
          { label: 'The web server runs it, and waits', breaks: 'Eight of these, and all the web servers wait for ever.' }, // prettier-ignore
          { label: 'I look at the code first, if it has an end', breaks: 'Nobody can tell that for every program. It’s a famous proof.' }, // prettier-ignore
        ],
      },
      {
        ask: 'The contest ends in five minutes, and everybody sends at once.',
        options: [
          { label: 'The server saves it, puts a job into a queue and says “waiting, 40 before you”' },
          { label: 'The server hands it to a free worker', breaks: 'None is free. “Server error”, in the last five minutes.' }, // prettier-ignore
          {
            label: 'More web servers',
            breaks: 'They take the code quickly, and then have nowhere to run it.',
          },
        ],
      },
      {
        ask: 'A worker dies in the middle of a run.',
        options: [
          { label: 'It had the job for one minute only. After that another worker takes it' },
          { label: 'The worker took the job out of the queue', breaks: '“Running …”, until next year.' }, // prettier-ignore
          { label: 'The student can send it again', breaks: 'The contest is over by now.' },
        ],
      },
    ],
    change: {
      ask: 'New wish: a contest starts on Saturday, with 20,000 people.',
      points: ['A queue of its own for the contest', 'Workers are started before it begins', 'A sum: how many runs at the same time'], // prettier-ignore
      good: 'The jobs of the contest get their own queue, so that everybody else’s practice doesn’t stand in front. In the last minutes maybe 280 come each second, each for up to five seconds: that is up to 1,400 at once. I start those workers an hour before.',
    },
    push: {
      ask: 'What if the code tries to break out, or to read our tests?',
      points: ['No network, limited time, memory and output', 'The box is thrown away after each run', 'The worker holds no secrets and can’t reach the database'], // prettier-ignore
      good: 'I never trust it. The box has no network, and limits for time, memory and output. It’s thrown away after each run. The worker has no passwords and can’t reach the database. It only gets a job and gives back a result.',
    },
    deeper: [
      ['A program prints without end.', 'Limit the output too, not only time and memory.'],
      ['The same code is right, then wrong.', 'Tests must not depend on time or chance. If two runs differ, run it a third time, and tell the person.'], // prettier-ignore
      [
        'Two students send the same code.',
        'Compare without names and spaces, in a job after the contest. A person decides.',
      ],
    ],
    parts: [
      ['Servers', 'save the code, put a job into the queue, answer “waiting”'],
      ['A queue', 'takes the crowd of the last minutes'],
      ['Workers', 'run it in a closed box, with a lease on each job'],
      ['A file store', 'for code and tests'],
    ],
    say: {
      Ask: 'Which languages, and how long may a run take?',
      Follow: 'Send, wait, run, compare, show.',
      Place: 'Running strangers’ code is the danger, so it’s far away from everything else.',
      Break: 'In the last five minutes the line grows, so people see “waiting, 40 before you”.',
      Explain: 'A queue, because the crowd comes in waves and workers are expensive. The cost is waiting.',
    },
    numbers: '20,000 people with ten answers each in two hours are about 28 a second. In the last minutes maybe ten times that, for five seconds each: 1,400 at once.', // prettier-ignore
    requests: '`POST /runs` with problem, language and code gives a number. `GET /runs/88` gives waiting, running, or the result.', // prettier-ignore
    tables: 'runs (id, user, problem, place of the code, state, result). problems (id, limits). tests (problem, input, right output).', // prettier-ignore
    senior: [
      '**Which store:** SQL for the runs, because each has a state that changes. Code and tests are files.',
      '**Where the time goes:** the run takes up to five seconds. The line in front of it is what people feel, so I show their place in it.',
    ],
    words: 'sandbox, worker pool, autoscaling',
    map: { servers: 2, db: 'small', queue: true, worker: true, files: true, names: { tdb: 'Runs' } },
  },
  {
    room: 'system',
    id: 'clicks',
    title: 'Ad click counter',
    ask: 'Design a counter for clicks on ads.',
    facts: [
      ['How many clicks?', '10,000 a second at the peak.', 'So they go into a log first.'],
      ['Is it for a screen, or for a bill?', 'Both.', 'So a quick count and an exact one.'],
      ['How fresh must the screen be?', 'A minute old is fine.', 'So you may add up in windows.'],
      ['Can clicks come late?', 'Up to a day.', 'So count by the time of the click.'],
      ['How long are they kept?', 'Two years.', 'So the raw ones go to cheap files.'],
      ['What about false clicks?', 'Mark them, and don’t bill them.'],
    ],
    attacks: [
      {
        ask: 'The same click arrives twice, because a reply got lost.',
        options: [
          { label: 'Each view of an ad has its own ID. The one who counts skips an ID that it knows' },
          { label: '`count = count + 1`', breaks: 'The bill has two clicks. And 10,000 a second wait for this one row.' }, // prettier-ignore
          { label: 'Two clicks from one person in a minute count as one', breaks: 'A whole office has one address. 40 real clicks count as one.' }, // prettier-ignore
        ],
      },
      {
        ask: 'One of the counters stood still for ten minutes, and goes on now.',
        options: [
          { label: 'It counts each click for the minute in which it happened' },
          { label: 'It counts them for the minute in which it reads them', breaks: '10:05 has no clicks, 10:15 has twice as many. The advertiser asks what happened.' }, // prettier-ignore
          { label: 'It skips the old ones, to catch up', breaks: 'Ten minutes that nobody pays for.' },
        ],
      },
      {
        ask: 'Half of all clicks are for one single ad, at the cricket final.',
        options: [
          { label: 'The log of this ad is split again, by view, and the parts are added at the end' },
          { label: 'The log is split by ad, that’s enough', breaks: 'One part gets 5,000 a second and glows. The others sleep.' }, // prettier-ignore
          { label: 'A bigger database', breaks: 'It’s still one row that all of them want.' },
        ],
      },
    ],
    change: {
      ask: 'New wish: the advertiser gets a bill.',
      points: ['Two counts: a quick one and an exact one', 'The exact one is made at night, from the raw clicks', 'Only the exact one is on the bill'], // prettier-ignore
      good: 'I keep two counts. The quick one is for the screen. The exact one is made each night from the raw clicks, without repeats and without false ones. Only that one goes on the bill. For a day the two may differ, and I say so.',
    },
    push: {
      ask: 'How can the same click be counted twice, and how do you stop it?',
      points: ['Where it comes from: a lost reply, a second try', 'One ID for each view, that travels with the click', 'The same ID always lands in the same part of the log'], // prettier-ignore
      good: 'A phone taps, the reply is lost, it sends again. So each view has an ID, and the click carries it. The same ID always lands in the same part of the log, so one counter sees both. It remembers the IDs of the last day and skips the second.',
    },
    deeper: [
      [
        'Show the last minute.',
        'The quick count adds up small windows of ten seconds, and shows the sum of six.',
      ],
      [
        'One counter is ten minutes behind.',
        'Its part of the log is read late. The screen shows “until 10:20”, not a wrong number.',
      ],
      [
        'The advertiser says we are wrong.',
        'The raw clicks are still there. Count that day again in front of them.',
      ],
    ],
    parts: [
      ['Servers', 'write the click to the log, and only then send the person on'],
      ['A log in parts', 'by ad, and a famous ad is split again'],
      ['Counters', 'add up for each ad and minute. They save the sum and their place together'],
      ['Cheap files', 'all raw clicks. They are the truth'],
    ],
    say: {
      Ask: 'Is this for a screen or for money? Both.',
      Follow: 'One click, from the phone to the bill.',
      Place: 'The raw click is the truth, and every count can be made again from it.',
      Break: 'One famous ad gets half of all clicks, so its count is split and added later.',
      Explain: 'Two counts, because a screen needs speed and a bill needs truth. The cost is that they differ for a day.', // prettier-ignore
    },
    numbers: '10,000 clicks a second at 200 bytes are 2 MB a second, at most 173 GB a day.',
    requests: '`GET /click?ad=5&view=abc` writes, and sends the person on. `GET /ads/5/clicks?day=…` for the advertiser.', // prettier-ignore
    tables: 'raw clicks in files (view, ad, time). counts (ad, minute, clicks). bills (ad, day, exact clicks).', // prettier-ignore
    senior: [
      '**Two years of raw clicks:** 173 GB a day are about 126 TB for one copy, in cheap files. The counts are tiny beside that.',
      '**Which store:** a log for what comes in, files for the raw clicks, a wide-column store for the counts, because each read is “this ad, from this minute to that one”.',
    ],
    words: 'stream processing, deduplication, checkpoint, reconciliation',
    map: { servers: 2, queue: true, worker: true, db: 'small', files: true, names: { tdb: 'Counts' } },
  },
  {
    room: 'system',
    id: 'hotels',
    title: 'Hotel search and booking',
    ask: 'Design a site where people find and book hotels.',
    facts: [
      [
        'How many searches for each booking?',
        'About a thousand.',
        'So search and booking need different stores.',
      ],
      [
        'How old may a price in the list be?',
        'A minute. Never at payment.',
        'So the list may be late, the bill not.',
      ],
      ['How many hotels?', 'A lakh.'],
      ['Is a room held while she pays?', 'Ten minutes.', 'So a hold ends by itself.'],
      ['Is a kind of room booked, or a number?', 'A kind.', 'So you count for each night.'],
      ['Who takes the money?', 'A payment company.', 'So its reply can get lost.'],
    ],
    attacks: [
      {
        ask: 'The list says ₹3,000. Since a minute ago it costs ₹5,000. She presses “Pay”.',
        options: [
          {
            label:
              'The payment page reads the booking store. If the price has changed, it shows both and asks',
          },
          { label: 'She pays what the list said', breaks: 'The hotel gets ₹3,000 and wants ₹5,000. Who pays the rest?' }, // prettier-ignore
          { label: 'She pays the new price', breaks: 'She saw ₹3,000 and finds ₹5,000 on her card.' },
        ],
      },
      {
        ask: 'The last room, and two people press at the same time.',
        options: [
          {
            label:
              'One update: one room less, only if there is still one, for every night, in one transaction',
          },
          { label: 'The server looks if there is a room, then books it', breaks: 'Both looked, both saw one. Two families stand at the desk.' }, // prettier-ignore
          { label: 'The search store knows how many are left', breaks: 'It’s a minute old. In that minute both were told yes.' }, // prettier-ignore
        ],
      },
      {
        ask: 'The search store is an hour behind today.',
        options: [
          { label: 'Booking doesn’t trust it. A room that is gone gets a clear no, before any payment' },
          { label: 'Booking takes the room as the list shows it', breaks: 'She has paid for a room that was gone since nine.' }, // prettier-ignore
          { label: 'Then the site is closed for an hour', breaks: 'A thousand searches a minute see nothing. An old list would have been better.' }, // prettier-ignore
        ],
      },
    ],
    change: {
      ask: 'New wish: prices change every minute.',
      points: ['Changes go through a queue into the search store', 'So the list is a minute old', 'The true price is asked again before paying'], // prettier-ignore
      good: 'The change is saved in the booking store, and goes through a queue into the search store. So the list may be a minute old. When she opens the hotel, and again before she pays, I ask the booking store.',
    },
    push: {
      ask: 'An old price in the list, a new one at payment. What does she see?',
      points: ['Both prices, side by side', 'She decides, nobody charges more in silence', 'The check is in the booking store, right before paying'], // prettier-ignore
      good: 'She sees both: “It was ₹3,000, now it is ₹5,000.” And a question. Never charge more in silence. The check is made in the booking store, in the moment when the room is held for her.',
    },
    deeper: [
      ['Sort by price for these dates.', 'The price is a sum over nights, so no single index has it. Get a few hundred hotels by place, then add up and sort.'], // prettier-ignore
      [
        'Another company sells the same rooms.',
        'Ask it while booking, with a hold. Until it says yes, we say “being confirmed”.',
      ],
      ['One booking has a hotel and a flight.', 'Two companies, so no single transaction. Hold both, then confirm both. If one fails, release the other. That is a saga.'], // prettier-ignore
    ],
    parts: [
      ['A search store', 'made for place, dates and price, a little late'],
      ['The booking database', 'rooms left for each hotel, kind and night. It has the truth'],
      ['A queue', 'takes changes from the one to the other'],
      ['A hold', 'ten minutes, then the room is free again'],
    ],
    say: {
      Ask: 'How old may a price in the list be? A minute.',
      Follow: 'Search, open, hold, pay.',
      Place: 'Search and booking have different needs, so they have different stores.',
      Break: 'Two people take the last room, and the database lets one win.',
      Explain: 'A late copy for search, because it is a thousand times more common. The cost: a price can change before payment, and I tell the person.', // prettier-ignore
    },
    numbers: '5,000 searches a second, 5 bookings a second. A thousand to one.',
    requests: '`GET /search?city=…&from=…&to=…`. `GET /hotels/3/rooms?from=…&to=…`. `POST /bookings` with a key, as in 5.5.', // prettier-ignore
    tables: 'rooms_left (hotel, kind, night, left, price). bookings (id, user, hotel, kind, from, to, price, state).', // prettier-ignore
    senior: [
      '**Several nights, two bookings:** always change the nights in the order of their dates. Otherwise one takes Friday first and the other Saturday, and both wait for ever. It’s the deadlock of 3.7, inside a database.',
      '**Five years:** 4,32,000 bookings a day at 1 KB are 0.8 TB. No split is needed for that.',
    ],
    words: 'read model, CQRS, overselling, saga',
    map: { servers: 2, db: 'small', queue: true, side: true, names: { tdb: 'Rooms left' } },
  },
  {
    room: 'system',
    id: 'mail',
    title: 'Email service',
    ask: 'Design an email service.',
    facts: [
      [
        'How many users and mails?',
        '10 lakh users, 50 mails a day each.',
        'About 580 a second. Storage is the hard part.',
      ],
      ['How large are they?', 'Up to 25 MB with files.', 'So files go to a file store.'],
      ['Can one search in old mail?', 'In all of it.', 'So there is an index for each user.'],
      ['In which order are they shown?', 'Newest first.', 'So the table is sorted by day.'],
      ['What about spam?', 'Sort it out.'],
      ['Is a deleted mail gone?', 'Thirty days in the bin.'],
    ],
    attacks: [
      {
        ask: 'One user has a million mails and opens the list.',
        options: [
          { label: 'The table is split by user and sorted by day. It reads the newest fifty' },
          { label: 'All mails of all users are in one table, and it filters', breaks: 'Ten seconds, for each look into the inbox.' }, // prettier-ignore
          { label: 'The phone loads all and shows fifty', breaks: 'A million mails, over the net of a train.' }, // prettier-ignore
        ],
      },
      {
        ask: 'Somebody writes to 10,000 people, with a file of 10 MB.',
        options: [
          {
            label: 'The text and the file are saved once. A queue makes 10,000 small rows that point to them',
          },
          { label: 'Each of them gets a copy, one after the other', breaks: '100 GB, and the sender looks at a turning wheel for an hour.' }, // prettier-ignore
          { label: 'Not more than 100 people are allowed', breaks: 'The client has 10,000 employees.' },
        ],
      },
      {
        ask: 'The search index is an hour behind.',
        options: [
          {
            label:
              'The list comes from the table, so it’s right. Only the search says “the newest hour is missing”',
          },
          { label: 'List and search both read the index', breaks: 'A new mail came, and doesn’t exist for an hour.' }, // prettier-ignore
          { label: 'Receiving waits until the index is done', breaks: 'Now no mail arrives at all.' },
        ],
      },
    ],
    change: {
      ask: 'New wish: search in old mail.',
      points: ['A list for each word: in which mails is it?', 'One index for each user', 'A worker fills it, some seconds later'], // prettier-ignore
      good: 'For each user I keep an inverted index: each word with the mails that it is in. A worker fills it some seconds after a mail comes, because a mail with 200 words changes 200 lists. So a new mail can’t be found at once, but it’s in the list.',
    },
    push: {
      ask: 'One user has a million mails. What gets slow, and what doesn’t?',
      points: ['The list doesn’t: fifty at a time, by user and day', 'The search does, so split it by year', 'It looks through the newest year first'], // prettier-ignore
      good: 'The list stays quick, because it reads the newest fifty by an index on user and day. The search would get slow, so I split the index of such a user by year, and search the newest first.',
    },
    deeper: [
      [
        'The other side is down.',
        'Mails wait in a queue and are tried again, each time after a longer pause. After some days the sender is told.',
      ],
      [
        'Is this one spam?',
        'A quick check before it’s stored, a slower one after. The slower one may move it later.',
      ],
      ['She deletes it. Is it gone?', 'Her row goes. The text goes when no row points to it. Backups end after their own time, and I tell her that.'], // prettier-ignore
    ],
    parts: [
      ['A queue', 'takes what comes in. We say “received” only when it’s saved there'],
      ['A table split by user', 'from, subject, day, read or not'],
      ['A file store', 'texts and files, each saved once'],
      ['An index for search', 'filled by a worker, a little late'],
    ],
    say: {
      Ask: 'Do we send, receive, or both? Both.',
      Follow: 'One mail, from outside to Asha’s list.',
      Place:
        'Big texts in a file store, small facts in a table split by user, because every screen shows one user.',
      Break: 'We say “received” only after it’s saved, because the sender will then forget it.',
      Explain: 'The search index is filled in the background, because receiving must be quick. The cost: a new mail can’t be found for some seconds.', // prettier-ignore
    },
    numbers: '5 crore mails a day are about 580 a second, 1,740 at the peak. At 50 KB each: 2.5 TB a day.',
    requests: '`GET /mails?before=…&limit=50`. `GET /mails/9`. `POST /mails` with a key. `GET /search?q=…`.',
    tables: 'mails (user, day, id, from, subject, read, place of the text). attachments (mail, name, place). outgoing (mail, to, state, next try).', // prettier-ignore
    senior: [
      '**Five years:** 2.5 TB a day are about 4.6 PB for one copy, 13.7 PB for three. Old mails go to cheaper storage.',
      '**Which store:** a wide-column store for the list, because each read is “the newest of one user”. An object store for texts and files.',
    ],
    words: 'SMTP, inverted index, retry with backoff',
    map: {
      servers: 2,
      db: 'small',
      queue: true,
      worker: true,
      files: true,
      side: true,
      names: { tdb: 'Mails' },
    },
  },
  {
    room: 'system',
    id: 'quiz-show',
    title: 'Live quiz for ten lakh people',
    ask: 'Design a live quiz that ten lakh people play at once.',
    facts: [
      ['How long do they have for an answer?', 'Ten seconds.', 'So a lakh of answers come each second.'],
      [
        'Is there a prize?',
        'For the fastest right answer.',
        'So every answer counts, and so does the clock.',
      ],
      ['How often comes a question?', 'Once a minute.'],
      ['How hard do we fight cheating?', 'Do what you can.'],
      ['What if somebody’s net is slow?', 'They wait for the next question.', 'But distance shouldn’t decide who wins.'], // prettier-ignore
      ['When do they see the result?', 'Two seconds later.', 'So the sums must be made in parts.'],
    ],
    attacks: [
      {
        ask: 'Ten lakh answers in ten seconds, most of them in the first three.',
        options: [
          { label: 'Many servers hold the connections. They write into a log that is split in parts, and each part is added up alone' }, // prettier-ignore
          { label: 'Each answer is written into the database', breaks: 'Three lakh a second, and it can do 500.' }, // prettier-ignore
          { label: 'One strong server counts all of them', breaks: 'It holds 50,000 connections. 9,50,000 people see a black screen.' }, // prettier-ignore
        ],
      },
      {
        ask: 'One player’s answer comes twice, over two different servers.',
        options: [
          { label: 'The log is split by player, so both land in the same part, and the second is dropped' },
          { label: 'Each server drops what it has seen before', breaks: 'They are two servers, and each has seen it once.' }, // prettier-ignore
          { label: 'The app sends only once', breaks: 'The net was gone for a second, and it tried again. A winner with two votes.' }, // prettier-ignore
        ],
      },
      {
        ask: 'A server with 50,000 players dies between two questions.',
        options: [
          {
            label:
              'The answers are in the log on other machines. The players connect to another server and go on',
          },
          { label: 'Each server keeps the answers of its players until the end', breaks: '50,000 people have no points any more.' }, // prettier-ignore
          { label: 'They have to start again', breaks: 'At question nine of ten.' },
        ],
      },
    ],
    change: {
      ask: 'New wish: the fastest right answer wins a prize.',
      points: ['The phone measures from showing the question to the tap', 'The server checks it against its own two moments', 'Each part of the log gives its ten fastest'], // prettier-ignore
      good: 'The phone measures how long it took from the moment when the question was shown. The server knows when it sent it and when the answer came, and refuses times that can’t be true. Each part of the log gives its sum and its ten fastest to one place.',
    },
    push: {
      ask: 'Whose clock counts?',
      points: ['Not the time of day on the phone, it can be wrong or changed', 'Only the length between two moments on the same phone', 'Checked with the server’s clock'], // prettier-ignore
      good: 'Not the phone’s time of day, because anybody can change it. I use the length between two moments on the same phone. It must be shorter than the time between sending and receiving on the server. If not, it doesn’t count.',
    },
    deeper: [
      [
        'A lakh of people join in the last ten seconds.',
        'The load balancer spreads them over the servers, and the first page comes from a CDN.',
      ],
      ['The question must reach everybody at the same moment.', 'It can’t, to the millisecond. Send it some seconds early, locked, with a key at the start. It’s the exam of 6.14.'], // prettier-ignore
      [
        'Two players have the same time.',
        'Agree before the game: share the prize, or a coin toss that is written down.',
      ],
    ],
    parts: [
      ['Servers with open connections', 'the question goes out, the answers come in'],
      ['A log split by player', 'copied on three machines before we say “received”'],
      ['A reader for each part', 'drops repeats, adds up, finds its ten fastest'],
      ['One last step', 'adds the sums and compares some hundred names'],
    ],
    say: {
      Ask: 'Must every answer count, or is a small loss fine? With a prize, every one.',
      Follow: 'One question out, a crowd of answers back, one list of winners.',
      Place: 'The log is split by player, because nobody can add up ten lakh in one place.',
      Break: 'Slow nets: I measure on the phone, so distance doesn’t decide who wins.',
      Explain: 'A sum for each part, because then the last step is tiny. The cost is a second or two before the result.', // prettier-ignore
    },
    numbers: 'A lakh of answers a second on average, three lakh at the peak. 20 servers hold the connections, and 60 could take the peak if each saves 5,000 a second.', // prettier-ignore
    requests: 'One open connection: the question comes, the answer goes. `GET /quiz/4/result` at the end.',
    tables: 'questions (quiz, number, text, right answer). answers (quiz, question, player, answer, time taken). sums (quiz, question, part, right, wrong).', // prettier-ignore
    senior: [
      '**Size:** a question makes 10 lakh answers of 50 bytes, 50 MB. A quiz of 20 questions is 1 GB. Nothing here grows large.',
      '**A drill:** one part of the log is slow. Do I show the result without it? With a prize I wait.',
    ],
    words: 'broadcast, scatter-gather, write-ahead log',
    map: { servers: 2, queue: true, worker: true, db: 'small', cdn: true, names: { tdb: 'Results' } },
  },
  {
    room: 'system',
    id: 'photos',
    title: 'Photo album',
    ask: 'Design a photo app that keeps all your pictures.',
    facts: [
      ['How many people, how many photos?', '10 lakh people, five a day, 3 MB each.', '15 TB a day. So storage is the hard part.'], // prettier-ignore
      ['Do you keep the original?', 'For ever.', 'So losing one is the worst that can happen.'],
      ['Which sizes do you need?', 'Three: tiny, screen, original.', 'So a job makes the small ones.'],
      ['Can one search?', 'By day.', 'So the table is sorted by owner and day.'],
      ['Are albums shared?', 'Later.'],
      ['What does “delete” mean?', 'It must really be gone.'],
    ],
    attacks: [
      {
        ask: 'She uploads a film of 200 MB, and at 90% the net breaks.',
        options: [
          { label: 'It goes to the file store in pieces, and only the missing ones are sent again' },
          { label: 'It goes through our server in one go', breaks: 'From the start again. And again.' },
          { label: 'The phone makes it smaller first', breaks: 'She wanted the original, for ever.' },
        ],
      },
      {
        ask: 'The building with the originals burns down.',
        options: [
          { label: 'Each original is in more than one place, and the phone hears “safe” only after that' },
          { label: 'The file store never loses anything', breaks: 'Not the disks. But this one stood in one building. Ten years are gone.' }, // prettier-ignore
          { label: 'The phones still have them', breaks: 'We told them “safe”, so people deleted them there.' }, // prettier-ignore
        ],
      },
      {
        ask: 'Ravi is taken out of the shared album. He still has a link to a photo.',
        options: [
          { label: 'The member is checked at each request, and links end after a few minutes' },
          { label: 'The link is long and nobody can guess it', breaks: 'He doesn’t have to guess. He has it.' }, // prettier-ignore
          { label: 'The album isn’t shown to him any more', breaks: 'The album isn’t. The photo is.' },
        ],
      },
    ],
    change: {
      ask: 'New wish: shared albums.',
      points: ['Tables for albums, members, and which photo is in which album', 'The photo itself is saved once', 'The right to see is checked at each request'], // prettier-ignore
      good: 'Three small tables: albums, members with what each may do, and which photo is in which album. The photo stays once, however many albums show it. At each request the server checks if this person is a member.',
    },
    push: {
      ask: 'An original is lost. How do you make sure that this never happens?',
      points: ['Copies in more than one place', 'A fingerprint, and old files are checked against it', 'The phone hears “safe” only when all copies are written'], // prettier-ignore
      good: 'I keep copies in more than one place. When a photo comes, I save its fingerprint, and a job reads old files now and then and compares. The phone hears “safe” only when all copies are written, because then she may delete it there.',
    },
    deeper: [
      [
        'Find photos of my dog.',
        'A job looks at each photo once and saves words for it. The search reads the words.',
      ],
      ['Three copies of 27 PB?', 'About 82 PB. Erasure coding saves pieces and spare pieces instead of whole copies: about 41 PB, if it needs one and a half times the space.'], // prettier-ignore
      ['Delete everything of mine.', 'First the rows, so nothing shows. Then a job removes files, small sizes and CDN copies. Backups end by their date, and I say how long that takes.'], // prettier-ignore
    ],
    parts: [
      ['A pass for the upload', 'the phone sends straight to the file store'],
      ['The file store', 'originals in more than one place, and the small sizes'],
      ['A worker', 'makes the small sizes and checks fingerprints'],
      ['One table', 'owner, day, place, fingerprint, state, split by owner'],
      ['A CDN', 'serves the small pictures'],
    ],
    say: {
      Ask: 'Do we keep the original or a smaller one? The original.',
      Follow: 'Ask for a pass, upload, save, make small ones, show.',
      Place: 'Files in the store, facts in the table.',
      Break:
        'Somebody is taken out of an album: the check is at each request, and links live for some minutes only.',
      Explain: 'The phone sends straight to the store, because 15 TB a day would fill our servers for nothing. The cost is one more step to check that the file really came.', // prettier-ignore
    },
    numbers: '50 lakh photos a day are 58 a second, 174 at the peak. At 3 MB: 15 TB a day, about 27 PB in five years for one copy.', // prettier-ignore
    requests: '`POST /photos` gives a pass. `POST /photos/5/done`. `GET /albums/2/photos?before=…`. `POST /albums/2/members`.', // prettier-ignore
    tables: 'photos (id, owner, day, place, fingerprint, state). albums (id, owner). members (album, user, may add). album_photos (album, photo).', // prettier-ignore
    senior: [
      '**The table:** 50 lakh rows a day at 200 bytes are 1 GB a day, about 1.8 TB in five years. Split by owner.',
      '**Where the time goes:** small pictures come from the CDN in under 100 ms. The large one is loaded only on a tap.',
    ],
    words: 'pre-signed URL, checksum, erasure coding',
    map: {
      servers: 2,
      db: 'small',
      files: true,
      cdn: true,
      queue: true,
      worker: true,
      names: { tdb: 'Photos' },
    },
  },
];
