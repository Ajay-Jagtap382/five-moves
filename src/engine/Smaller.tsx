import { useState } from 'react';
import type { Smaller } from './types';
import { Foot, Result, Text } from './ui';

/** The third fail: the same decision, with everything else taken away. */
export function SmallerProblem({
  smaller,
  onDone,
  doneLabel = 'Back to the big one',
}: {
  smaller: Smaller;
  onDone: () => void;
  doneLabel?: string;
}) {
  const [chosen, setChosen] = useState<number | null>(null);
  const option = chosen === null ? null : smaller.options[chosen];
  return (
    <>
      <h2>A smaller one</h2>
      <p>{smaller.story}</p>
      <div className="cards two">
        {smaller.options.map((o, i) => (
          <button
            key={o.label}
            type="button"
            className={`card big ${chosen === i ? (o.right ? 'right' : 'wrong') : ''}`}
            onClick={() => !option?.right && setChosen(i)}
          >
            <b>
              <Text>{o.label}</Text>
            </b>
            <small>
              <Text>{o.note}</Text>
            </small>
          </button>
        ))}
      </div>
      {option && <Result ok={!!option.right}>{option.says}</Result>}
      <Foot label={doneLabel} disabled={!option?.right} onClick={onDone} />
    </>
  );
}
