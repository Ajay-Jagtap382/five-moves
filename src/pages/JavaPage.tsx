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
      <h3>Words you meet in this stage</h3>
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
