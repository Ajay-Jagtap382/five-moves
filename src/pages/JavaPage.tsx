import { useEffect } from 'react';
import { Text } from '../engine/ui';

const PAIRS: [string, string, string][] = [
  ['let token: number = 7', 'int token = 7;', 'The type stands in front.'],
  ['boolean, string', 'boolean, String', '`String` has a capital S. Text needs double quotes.'],
  ['functions can stand alone', 'every method lives in a class', 'A method is a function inside a class.'],
  ['constructor(…) { }', 'Order(…) { }', 'The constructor has the name of the class.'],
  ['new Order()', 'new Order()', 'The same.'],
  ['private is checked while you write', 'private is kept while it runs too', 'Nobody can walk around it.'],
  ['an object fits if its shape fits', 'class A implements B', 'In Java the class must say so.'],
  ['Line[], push, length', 'List<Line>, add, size()', '`new ArrayList<>()` makes an empty one.'],
  ['for (const line of lines)', 'for (Line line : lines)', 'Read `:` as “of”.'],
  ['7 / 2 is 3.5', '7 / 2 is 3', 'Two whole numbers give a whole number.'],
  ['a === b, for text', 'a.equals(b)', 'For text, `==` asks if it is the same object.'],
  [
    'Map<number, number>',
    'Map<Integer, Integer>',
    'In pointed brackets, Java writes `Integer` and not `int`.',
  ],
  ["type Step = 'a' | 'b'", 'enum Step { A, B }', 'A fixed list of names. You write `Step.A`.'],
  ['Ticket | undefined', 'Optional<Ticket>', 'A box with one ticket or nothing in it.'],
  ['x => x + 1', 'x -> x + 1', 'The arrow has one line, not two.'],
  ['undefined and null', 'null', 'Calling a method on `null` stops the program.'],
];
const WORDS: [string, string, string][] = [
  ['void', 'gives nothing back', '1.1'],
  ['return', 'hand back an answer, and leave the method', '1.2'],
  ['this.price', 'the price of this object', '1.4'],
  ['final', 'set once, never changed', '1.4'],
  ['interface', 'a promise: “I have these methods”', '1.5'],
  ['LocalDate', 'a day', '1.7'],
  ['next++', 'gives the number, then adds one', '1.8'],
  ['getOrDefault', 'look it up, or take this if it isn’t there', '2.1'],
  ['a % b', 'what is left after dividing', '2.1'],
  ['a ? b : c', 'if a, then b, else c', '2.2'],
  ['LocalDateTime', 'a day and a time', '2.3'],
  ['extends', 'is a kind of', '2.5'],
  ['super(…)', 'run the parent’s constructor first', '2.5'],
  ['try, catch', 'try this, and if it fails, do that', '2.6'],
  ['switch', 'one answer for each case', '2.7'],
  ['throw', 'stop here with an error', '2.7'],
  ['static', 'belongs to the class, not to one object', '2.7'],
  ['record', 'a small class, where equal values count as the same', '2.10'],
  ['continue', 'go on with the next one in the loop', '3.2'],
  ['long', 'a whole number with more room than int', '3.2'],
  ['thread', 'one worker that runs your code', '3.5'],
  ['synchronized', 'one worker at a time', '3.5'],
  ['Instant', 'a moment, with date and time', '3.6'],
  ['EnumSet', 'a small Set for the values of an enum', '3.7'],
  ['compute', 'change one entry of a Map in one step', '3.8'],
  ['PriorityQueue', 'a line where the most important comes out first', '3.10'],
];

function Sheet() {
  return (
    <>
      <p>Each line comes back in a level, and you write it there yourself. So don’t learn it by heart.</p>
      <div className="pairs">
        {PAIRS.map(([ts, java, note]) => (
          <div key={ts}>
            <code>
              <small>TypeScript</small>
              {ts}
            </code>
            <code>
              <small>Java</small>
              {java}
            </code>
            <p>
              <Text>{note}</Text>
            </p>
          </div>
        ))}
      </div>
      <h3>Words, and the level where you meet them</h3>
      <dl className="words">
        {WORDS.map(([word, means, level]) => (
          <div key={word}>
            <dt>
              <code>{word}</code>
            </dt>
            <dd>
              {means} <small>{level}</small>
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
}

export function JavaPage() {
  return (
    <main className="page">
      <header className="page-head">
        <a className="back" href="#/" aria-label="Back to the town">
          ✕
        </a>
        <h1>Java, if you know TypeScript</h1>
      </header>
      <Sheet />
    </main>
  );
}

/** The same page, over a level. */
export function JavaDrawer({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const close = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [onClose]);
  return (
    <div className="drawer" role="dialog" aria-modal="true" aria-label="Java help" onClick={onClose}>
      <div className="page" onClick={(e) => e.stopPropagation()}>
        <header className="page-head">
          <button type="button" className="back" onClick={onClose} aria-label="Close" autoFocus>
            ✕
          </button>
          <h2>Java, if you know TypeScript</h2>
        </header>
        <Sheet />
      </div>
    </div>
  );
}
